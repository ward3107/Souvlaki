import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight, Plus, RotateCcw, ZoomIn, type LucideIcon } from 'lucide-react';
import MenuImageLightbox from './MenuImageLightbox';
import { IMAGE_VIEW_LABEL } from './imageLightboxLabels';
import { motion, useReducedMotion } from 'framer-motion';
import {
  getLocalized,
  formatPrice,
  type Lang,
  type MenuItem,
  type MenuAddon,
} from '../../utils/menuData';
import AddOnsList from './AddOnsList';
import Badge from './Badge';
import {
  DETAILS_HINT,
  SOLD_OUT_LABEL,
  FROM_LABEL,
  BACK_LABEL,
  CHOOSE_HINT,
  ADD_LABEL,
} from './labels';

export default function MenuCard({
  item,
  categoryIcon: CategoryIcon,
  lang,
  onAdd,
  onView,
  soldOut,
  priceOverride,
  addons,
}: {
  item: MenuItem;
  categoryIcon: LucideIcon;
  lang: Lang;
  onAdd: (itemId: string, variantId?: string) => void;
  onView: (itemId: string) => void;
  soldOut: boolean;
  priceOverride?: number;
  addons?: MenuAddon[];
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const reducedMotion = useReducedMotion();
  const name = getLocalized(item.name, lang);
  const desc = getLocalized(item.description, lang);
  const hasVariants = !!item.variants?.length;
  const basePrice = priceOverride ?? item.price;
  const illustrative =
    item.imageIllustrative ?? item.image?.startsWith('https://upload.wikimedia.org/');
  const packshot = !!item.drinkForm;
  const [failedImage, setFailedImage] = useState<string>();
  const image = item.image !== failedImage ? item.image : undefined;
  const textOnly = packshot && !image;
  const illustrationLabel = {
    en: 'Illustrative photo',
    he: 'תמונה להמחשה',
    ar: 'صورة توضيحية',
    ru: 'Фото для иллюстрации',
    el: 'Ενδεικτική φωτογραφία',
  }[lang];

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!isFlipped || !card) return;
    const revealChoices = () =>
      card.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    revealChoices();
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      // Mobile browsers restore their scroll position as orientation changes settle.
      resizeTimer = window.setTimeout(() => {
        if (card.contains(document.activeElement)) revealChoices();
      }, 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [isFlipped]);

  useEffect(() => {
    if (!isFlipped && !moveFocus.current) return;
    moveFocus.current = false;
    (isFlipped ? backButton.current : frontButton.current)?.focus({ preventScroll: true });
  }, [isFlipped]);

  useEffect(() => {
    if (!isFlipped || imageOpen) return;
    const closeDetails = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      moveFocus.current = cardRef.current?.contains(document.activeElement) ?? false;
      setIsFlipped(false);
    };
    window.addEventListener('keydown', closeDetails);
    return () => window.removeEventListener('keydown', closeDetails);
  }, [isFlipped, imageOpen]);

  const flip = (showDetails: boolean, focusButton: boolean) => {
    moveFocus.current = focusButton;
    setIsFlipped(showDetails);
  };

  // Adding also flips the card back to its front — a clean "added" confirmation
  // and it returns the deck to a tidy state.
  const handleAdd = (focusButton: boolean, variantId?: string) => {
    if (soldOut) return;
    onAdd(item.id, variantId);
    flip(false, focusButton);
  };

  return (
    <div
      ref={cardRef}
      data-flipped={isFlipped}
      data-testid={`menu-item-${item.id}`}
      className={`menu-dish${textOnly ? ' menu-dish-text-only' : ''}`}
    >
      <div className="relative w-full h-full [perspective:1400px]">
        <motion.div
          className="relative w-full h-full"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* FRONT — tap to flip to details */}
          <div
            inert={isFlipped}
            className={`menu-dish-face menu-dish-front group${image ? '' : ' menu-dish-no-photo'}`}
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden' as const,
              pointerEvents: isFlipped ? 'none' : 'auto',
            }}
          >
            <button
              ref={frontButton}
              type="button"
              tabIndex={isFlipped ? -1 : 0}
              onClick={(event) => {
                onView(item.id);
                flip(true, event.detail === 0);
              }}
              aria-label={`${name} — ${getLocalized(DETAILS_HINT, lang)}`}
              className="menu-dish-open"
            />
            {!textOnly && (
              <div className={`menu-dish-media${packshot ? ' menu-dish-packshot' : ''}`}>
                {image ? (
                  <img
                    src={image}
                    onError={() => setFailedImage(image)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${
                      packshot ? 'menu-dish-product-image' : 'menu-dish-food-image object-cover'
                    } ${soldOut ? 'grayscale opacity-60' : ''}`}
                  />
                ) : (
                  <div className="menu-dish-icon">
                    <CategoryIcon aria-hidden="true" strokeWidth={1.5} />
                  </div>
                )}
                {soldOut && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                      {SOLD_OUT_LABEL[lang]}
                    </span>
                  </div>
                )}
                <div className="absolute top-2 end-2 flex flex-col items-end gap-1">
                  {item.badges?.slice(0, 2).map((b) => (
                    <Badge key={b} kind={b} lang={lang} />
                  ))}
                </div>
                {image && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setImageOpen(true);
                    }}
                    aria-label={`${IMAGE_VIEW_LABEL[lang]} — ${name}`}
                    className="menu-dish-zoom"
                  >
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                {illustrative && image && (
                  <span className="absolute bottom-2 start-2 rounded-md bg-slate-950/80 px-2 py-1 text-[10px] text-white">
                    {illustrationLabel}
                  </span>
                )}
              </div>
            )}
            <div className="menu-dish-caption">
              <h4 className="menu-dish-name font-display">{name}</h4>
              {textOnly && (soldOut || !!item.badges?.length) && (
                <div className="flex flex-wrap items-center gap-1">
                  {soldOut && <span className="text-sm font-semibold">{SOLD_OUT_LABEL[lang]}</span>}
                  {item.badges?.slice(0, 2).map((b) => (
                    <Badge key={b} kind={b} lang={lang} />
                  ))}
                </div>
              )}
              <div className="menu-dish-footer">
                <span className="menu-dish-price">
                  {hasVariants && `${getLocalized(FROM_LABEL, lang)} `}
                  <bdi dir="ltr">{formatPrice(basePrice)}</bdi>
                </span>
                <span className="menu-dish-details">
                  {getLocalized(DETAILS_HINT, lang)}
                  <ChevronRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <div
            inert={!isFlipped}
            className="menu-dish-face menu-dish-back"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden' as const,
              transform: 'rotateY(180deg)',
              pointerEvents: isFlipped ? 'auto' : 'none',
            }}
          >
            <button
              ref={backButton}
              type="button"
              tabIndex={isFlipped ? 0 : -1}
              onClick={(event) => flip(false, event.detail === 0)}
              className="menu-dish-return"
            >
              <span className="flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <span className="menu-dish-name font-display">{name}</span>
                <span className="menu-dish-price">
                  {hasVariants && `${getLocalized(FROM_LABEL, lang)} `}
                  <bdi dir="ltr">{formatPrice(basePrice)}</bdi>
                </span>
              </span>
              {desc && <span className="menu-dish-description">{desc}</span>}
              <span className="menu-dish-return-label">
                <RotateCcw size={13} aria-hidden="true" />
                {getLocalized(BACK_LABEL, lang)}
              </span>
            </button>
            <div className="menu-dish-actions">
              {soldOut ? (
                <div className="w-full rounded-full bg-gray-100 dark:bg-slate-700 px-3.5 py-2 text-center text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">
                  {SOLD_OUT_LABEL[lang]}
                </div>
              ) : hasVariants ? (
                <>
                  <div className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                    {getLocalized(CHOOSE_HINT, lang)}
                  </div>
                  <div className="menu-dish-options">
                    {item.variants!.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={(event) => handleAdd(event.detail === 0, v.id)}
                        className="menu-dish-variant"
                      >
                        <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{getLocalized(v.label, lang)}</span>
                        {v.extra ? (
                          <bdi dir="ltr" className="text-[10px]">
                            +{v.extra}
                          </bdi>
                        ) : null}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={(event) => handleAdd(event.detail === 0)}
                  className="menu-dish-add"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{getLocalized(ADD_LABEL, lang)}</span>
                </button>
              )}
              {!!addons?.length && <AddOnsList addons={addons} lang={lang} compact />}
            </div>
          </div>
        </motion.div>
      </div>
      <MenuImageLightbox
        open={imageOpen}
        src={image}
        packshot={packshot}
        credit={item.imageCredit}
        name={illustrative ? `${name} — ${illustrationLabel}` : name}
        lang={lang}
        onClose={() => setImageOpen(false)}
      />
    </div>
  );
}
