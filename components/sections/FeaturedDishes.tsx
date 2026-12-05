import { useEffect, useState } from 'react';
import { FROM_LABEL, SOLD_OUT_LABEL } from '../menu/labels';
import { Language } from '../../types';
import { tx } from '../../utils/i18n';
import { flattenItems, formatPrice, getLocalized } from '../../utils/menuData';
import { getOverrides, loadOverrides, MENU_OVERRIDES_EVENT } from '../../utils/menuOverrides';
import { navigate } from '../../utils/router';
import { localizedPublicPath } from '../../utils/seo';

const featured = flattenItems().filter(({ item }) =>
  ['pita-souvlaki', 'plate-gyros'].includes(item.id)
);

export default function FeaturedDishes({ lang }: { lang: Language }) {
  const [overrides, setOverrides] = useState(loadOverrides);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void getOverrides().then((prices) => {
        if (active) setOverrides(prices);
      });
    };
    refresh();
    window.addEventListener(MENU_OVERRIDES_EVENT, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener(MENU_OVERRIDES_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return (
    <section className="home-featured home-shell" aria-labelledby="featured-dishes-title">
      <h2 id="featured-dishes-title">
        {tx(
          lang,
          'מנות מהתפריט',
          'From the menu',
          'أطباق من القائمة',
          'Блюда из меню',
          'Επιλογές από το μενού'
        )}
      </h2>
      <div className="home-featured-grid">
        {featured.map(({ categoryId, item }) => {
          const override = overrides[item.id];
          const name = getLocalized(item.name, lang);
          const price = formatPrice(override?.price ?? item.price);
          const to = `${localizedPublicPath(lang, '/menu')}?category=${categoryId}`;
          return (
            <a
              key={item.id}
              className="home-dish"
              href={to}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                navigate(to);
              }}
            >
              <img src={item.image} alt="" width={640} height={427} decoding="async" />
              <div className="home-dish-copy">
                <h3>{name}</h3>
                <span className="home-dish-price">
                  {override?.soldOut ? (
                    getLocalized(SOLD_OUT_LABEL, lang)
                  ) : (
                    <>
                      {item.variants?.length ? `${getLocalized(FROM_LABEL, lang)} ` : ''}
                      <bdi>{price}</bdi>
                    </>
                  )}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
