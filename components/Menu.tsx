import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { Language } from '../types';
import { track, type AnalyticsItem } from '../utils/analytics';
import {
  MENU_CATEGORIES,
  BADGE_LABELS,
  FILTERABLE_BADGES,
  getLocalized,
  type Lang,
  type BadgeKey,
  type MenuItem,
  type MenuCategory,
} from '../utils/menuData';
import { getOverrides, MENU_OVERRIDES_EVENT, type MenuOverrides } from '../utils/menuOverrides';
import { recordOrder } from '../utils/orders';
import { fetchMenuItems, buildMergedCategories, dbAvailabilityOverrides } from '../utils/menuStore';
import {
  SECTION_TITLES,
  SEARCH_PLACEHOLDER,
  NO_RESULTS,
  RESULTS_LABEL,
  CLEAR_FILTERS_LABEL,
  ADDED_TO_ORDER_LABEL,
} from './menu/labels';
import {
  CART_STORAGE_KEY,
  MAX_LINE_QUANTITY,
  lineKey,
  loadCart,
  resolveLine,
  buildCartUrl,
  type CartLine,
  type ResolvedLine,
} from './menu/cart';
import { buildMenuSchema } from './menu/schema';
import MenuCard from './menu/MenuCard';
import CartBar from './menu/CartBar';
import CartSheet from './menu/CartSheet';
import AddOnsList from './menu/AddOnsList';
import './menu/aegean-menu.css';

interface MenuProps {
  language: Language;
  id?: string;
}

export default function Menu({ language, id = 'menu' }: MenuProps) {
  const [activeId, setActiveId] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('category');
    return (
      MENU_CATEGORIES.find((category) => category.id === requested)?.id ?? MENU_CATEGORIES[0].id
    );
  });
  const [cart, setCart] = useState<CartLine[]>(() => loadCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [cartAnnouncement, setCartAnnouncement] = useState('');
  const [query, setQuery] = useState('');
  const [activeBadges, setActiveBadges] = useState<BadgeKey[]>([]);
  const [overrides, setOverrides] = useState<MenuOverrides>({});
  const [categories, setCategories] = useState<MenuCategory[]>(MENU_CATEGORIES);
  const announcementTimer = useRef<number | null>(null);
  const lastViewedList = useRef('');
  const lang = language as Lang;
  const isRtl = lang === 'he' || lang === 'ar';
  const titles = SECTION_TITLES[lang] ?? SECTION_TITLES.en;
  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  // Keep the menu in sync with the /admin editor: built-in dish
  // availability/prices (overrides) AND owner-added dishes (from Supabase),
  // merged together. With Supabase that means all visitors see changes; the
  // localStorage fallback syncs across tabs. Refresh on mount, on tab focus,
  // and on the local change events.
  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      Promise.all([getOverrides(), fetchMenuItems()]).then(([codeOverrides, dbItems]) => {
        if (cancelled) return;
        const mergedCategories = buildMergedCategories(dbItems);
        const mergedOverrides = { ...codeOverrides, ...dbAvailabilityOverrides(dbItems) };
        setCategories(mergedCategories);
        setOverrides(mergedOverrides);
        setCart((previous) => {
          const valid = previous.filter((line) =>
            resolveLine(line, 'en', mergedOverrides, mergedCategories)
          );
          return valid.length === previous.length ? previous : valid;
        });
      });
    };
    refresh();
    window.addEventListener(MENU_OVERRIDES_EVENT, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(MENU_OVERRIDES_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  // Persist the cart so a refresh (or accidental navigation) never loses an
  // order in progress.
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota / private-mode failures
    }
  }, [cart]);

  useEffect(
    () => () => {
      if (announcementTimer.current) window.clearTimeout(announcementTimer.current);
    },
    []
  );

  // Inject Menu/MenuItem JSON-LD for SEO while the menu page is mounted.
  useEffect(() => {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'menu-schema';
    el.textContent = JSON.stringify(buildMenuSchema(categories, overrides, lang));
    document.head.appendChild(el);
    return () => {
      el.remove();
    };
  }, [overrides, categories, lang]);

  const resolvedLines = useMemo(
    () =>
      cart
        .map((l) => resolveLine(l, lang, overrides, categories))
        .filter((l): l is ResolvedLine => l !== null),
    [cart, lang, overrides, categories]
  );
  const itemCount = resolvedLines.reduce((sum, l) => sum + l.qty, 0);
  const cartTotal = resolvedLines.reduce(
    (sum, line) => sum + (line.unavailable ? 0 : line.lineTotal),
    0
  );

  const isFiltering = query.trim().length > 0 || activeBadges.length > 0;

  // Flat, cross-category result set when the visitor is searching or filtering.
  const filteredItems = useMemo(() => {
    if (!isFiltering) return [];
    const q = query.trim().toLowerCase();
    const results: Array<{ item: MenuItem; category: MenuCategory }> = [];
    for (const cat of categories) {
      for (const item of cat.items) {
        if (activeBadges.length > 0 && !activeBadges.every((b) => item.badges?.includes(b))) {
          continue;
        }
        if (q) {
          const haystack = `${getLocalized(item.name, lang)} ${getLocalized(
            item.description,
            lang
          )} ${getLocalized(item.name, 'en')}`.toLowerCase();
          if (!haystack.includes(q)) continue;
        }
        results.push({ item, category: cat });
      }
    }
    return results;
  }, [isFiltering, query, activeBadges, lang, categories]);

  const toggleBadge = (b: BadgeKey) =>
    setActiveBadges((prev) => (prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]));

  const clearFilters = () => {
    setQuery('');
    setActiveBadges([]);
  };

  const getAnalyticsItem = useCallback(
    (itemId: string, variantId?: string, quantity = 1): AnalyticsItem | null => {
      for (const category of categories) {
        const item = category.items.find((candidate) => candidate.id === itemId);
        if (!item) continue;
        const variant = item.variants?.find((candidate) => candidate.id === variantId);
        return {
          item_id: item.id,
          item_name: getLocalized(item.name, lang),
          item_category: category.id,
          item_variant: variant?.id,
          price: (overrides[item.id]?.price ?? item.price) + (variant?.extra ?? 0),
          quantity,
        };
      }
      return null;
    },
    [categories, lang, overrides]
  );

  useEffect(() => {
    const listKey = `${lang}:${active.id}`;
    if (lastViewedList.current === listKey) return;
    lastViewedList.current = listKey;
    const items = active.items
      .map((item) => getAnalyticsItem(item.id))
      .filter((item): item is AnalyticsItem => item !== null);
    track('view_item_list', {
      item_list_id: active.id,
      item_list_name: getLocalized(active.name, lang),
      items,
    });
  }, [active, getAnalyticsItem, lang]);

  const handleView = (itemId: string) => {
    const item = getAnalyticsItem(itemId);
    if (!item) return;
    const listId = isFiltering ? 'search_results' : active.id;
    const listName = isFiltering ? 'Search results' : getLocalized(active.name, lang);
    track('select_item', {
      item_list_id: listId,
      item_list_name: listName,
      items: [item],
    });
    track('view_item', { currency: 'ILS', value: item.price, items: [item] });
  };

  const handleAdd = (itemId: string, variantId?: string) => {
    const analyticsItem = getAnalyticsItem(itemId, variantId);
    if (analyticsItem) {
      track('add_to_cart', {
        currency: 'ILS',
        value: analyticsItem.price,
        items: [analyticsItem],
      });
    }
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.itemId === itemId && l.variantId === variantId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          qty: Math.min(MAX_LINE_QUANTITY, next[idx].qty + 1),
        };
        return next;
      }
      return [...prev, { itemId, variantId, qty: 1 }];
    });

    const item = categories
      .flatMap((category) => category.items)
      .find((dish) => dish.id === itemId);
    if (item) {
      const itemName = getLocalized(item.name, lang);
      const variant = item.variants?.find((choice) => choice.id === variantId);
      const variantName = variant ? ` — ${getLocalized(variant.label, lang)}` : '';
      setCartAnnouncement(`${itemName}${variantName}: ${ADDED_TO_ORDER_LABEL[lang]}`);
      if (announcementTimer.current) window.clearTimeout(announcementTimer.current);
      announcementTimer.current = window.setTimeout(() => setCartAnnouncement(''), 2200);
    }
  };

  const adjustQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          lineKey(l.itemId, l.variantId) === key
            ? { ...l, qty: Math.min(MAX_LINE_QUANTITY, l.qty + delta) }
            : l
        )
        .filter((l) => l.qty > 0)
    );
  };

  const removeLine = (key: string) => {
    setCart((prev) => prev.filter((l) => lineKey(l.itemId, l.variantId) !== key));
  };

  const clearCart = () => {
    setCart([]);
    setCartOpen(false);
  };

  const sendOrder = () => {
    const availableLines = resolvedLines.filter((line) => !line.unavailable);
    if (availableLines.length === 0 || availableLines.length !== resolvedLines.length) return;
    if (!customerName.trim()) return;
    const name = customerName.trim();
    const analyticsItems = availableLines.map((line) => ({
      item_id: line.itemId,
      item_name: line.name,
      item_variant: line.variantId,
      price: line.unitPrice,
      quantity: line.qty,
    }));
    track('begin_checkout', {
      value: cartTotal,
      currency: 'ILS',
      items: analyticsItems,
    });
    track('order_whatsapp', {
      value: cartTotal,
      currency: 'ILS',
      items: itemCount,
    });
    track('generate_lead', {
      value: cartTotal,
      currency: 'ILS',
      lead_source: 'whatsapp',
      item_count: itemCount,
    });
    // Persist to order history (no-op unless Supabase is configured); never let
    // it block or delay the WhatsApp handoff.
    void recordOrder({
      customerName: name,
      customerNote,
      total: cartTotal,
      items: availableLines.map((l) => ({
        q: l.qty,
        n: l.name,
        v: l.variantLabel,
        p: l.lineTotal,
      })),
      lang,
    });
    const url = buildCartUrl(lang, availableLines, name, customerNote);
    window.open(url, '_blank', 'noopener,noreferrer');
    // Opening WhatsApp does not prove that the customer sent the message. Keep
    // the order intact so a blocked handoff or an accidental return never loses
    // their work; the customer can explicitly clear it after sending.
    setCartOpen(false);
  };

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [cartOpen]);

  // Signal to other floating widgets (share, rating) to step aside so the
  // checkout CTA owns the bottom of the screen while the cart has items.
  useEffect(() => {
    if (itemCount === 0) return;
    document.body.classList.add('cart-active');
    return () => document.body.classList.remove('cart-active');
  }, [itemCount]);

  const renderCard = (item: MenuItem, category: MenuCategory, key: string) => {
    const ov = overrides[item.id] ?? {};
    return (
      <MenuCard
        key={key}
        item={item}
        categoryIcon={category.Icon}
        addons={category.addons}
        lang={lang}
        onAdd={handleAdd}
        onView={handleView}
        soldOut={!!ov.soldOut}
        priceOverride={ov.price}
      />
    );
  };
  const CategoryIcon = active.Icon;
  const isDrinkCategory = !isFiltering && (active.id === 'alcohol' || active.id === 'drinks');
  const visibleItems = isFiltering
    ? filteredItems
    : active.items.map((item) => ({ item, category: active }));

  return (
    <section id={id} className="menu-page menu-page--aegean" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="menu-page-inner">
        <div className="menu-hero">
          <div className="menu-hero-heading">
            <h2 className="menu-hero-title font-display">{titles.title}</h2>
            <p>{titles.subtitle}</p>
          </div>
          <div className="menu-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={SEARCH_PLACEHOLDER[lang]}
              aria-label={SEARCH_PLACEHOLDER[lang]}
            />
          </div>
        </div>

        <div className="menu-workspace">
          {!isFiltering && (
            <nav className="menu-categories" aria-label={titles.title}>
              <div className="menu-category-list">
                {categories.map((cat) => {
                  const Icon = cat.Icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active.id === cat.id}
                      onClick={() => setActiveId(cat.id)}
                    >
                      <Icon size={19} aria-hidden="true" />
                      <span>{getLocalized(cat.name, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          )}

          <div className="menu-food-list">
            <div className="menu-filters">
              {FILTERABLE_BADGES.map((b) => {
                const on = activeBadges.includes(b);
                return (
                  <button key={b} type="button" onClick={() => toggleBadge(b)} aria-pressed={on}>
                    {BADGE_LABELS[b][lang]}
                  </button>
                );
              })}
              {isFiltering && (
                <button type="button" onClick={clearFilters} className="menu-filter-clear">
                  {CLEAR_FILTERS_LABEL[lang]}
                </button>
              )}
            </div>
            {isFiltering ? (
              <p className="menu-result-count" role="status">
                {visibleItems.length} {RESULTS_LABEL[lang]}
              </p>
            ) : (
              <h3 className="menu-category-title font-display">
                <CategoryIcon size={23} aria-hidden="true" />
                {getLocalized(active.name, lang)}
              </h3>
            )}
            {visibleItems.length === 0 && isFiltering ? (
              <p className="menu-empty-results">{NO_RESULTS[lang]}</p>
            ) : (
              <div className={`menu-dish-grid${isDrinkCategory ? ' menu-drink-grid' : ''}`}>
                {visibleItems.map(({ item, category }) =>
                  renderCard(item, category, `${isFiltering ? 'search' : category.id}-${item.id}`)
                )}
              </div>
            )}
            {!isFiltering && !!active.addons?.length && (
              <div className="menu-addons px-5 py-2">
                <AddOnsList addons={active.addons} lang={lang} />
              </div>
            )}
          </div>
        </div>
      </div>

      {itemCount > 0 && !cartOpen && (
        <CartBar
          count={itemCount}
          total={cartTotal}
          lang={lang}
          isRtl={isRtl}
          onOpen={() => {
            track('view_cart', {
              currency: 'ILS',
              value: cartTotal,
              items: resolvedLines.map((line) => ({
                item_id: line.itemId,
                item_name: line.name,
                item_variant: line.variantId,
                price: line.unitPrice,
                quantity: line.qty,
              })),
            });
            setCartOpen(true);
          }}
        />
      )}

      <div
        data-testid="cart-announcement"
        className={`menu-order-announcement pointer-events-none fixed left-1/2 z-[65] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full px-4 py-2 text-center text-sm font-semibold text-white shadow-lift transition-all duration-200 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] ${
          cartAnnouncement ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {cartAnnouncement}
      </div>

      {cartOpen && (
        <CartSheet
          lines={resolvedLines}
          total={cartTotal}
          lang={lang}
          isRtl={isRtl}
          onClose={() => setCartOpen(false)}
          onInc={(k) => adjustQty(k, 1)}
          onDec={(k) => adjustQty(k, -1)}
          onRemove={removeLine}
          onClear={clearCart}
          onSend={sendOrder}
          customerName={customerName}
          onNameChange={setCustomerName}
          customerNote={customerNote}
          onNoteChange={setCustomerNote}
        />
      )}
    </section>
  );
}
