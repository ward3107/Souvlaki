import { Language } from '../../types';
import { t, tx } from '../../utils/i18n';
import { navigate } from '../../utils/router';
import { localizedPublicPath } from '../../utils/seo';
import './HomeDesign.css';

export default function Hero({ lang }: { lang: Language }) {
  return (
    <section id="home" className="home-hero home-shell" aria-labelledby="home-title">
      <div className="home-hero-copy">
        <h1 id="home-title">
          {tx(
            lang,
            'סובלאקי יווני',
            'Greek Souvlaki',
            'سوفلاكي يوناني',
            'Греческий сувлаки',
            'Ελληνικό σουβλάκι'
          )}
        </h1>
        <p>{tx(lang, 'כפר יאסיף', 'Kafr Yasif', 'كفر ياسيف', 'Кафр-Ясиф', 'Καφρ Γιασίφ')}</p>
        <button
          type="button"
          className="home-menu-button"
          onClick={() => navigate(localizedPublicPath(lang, '/menu'))}
        >
          {tx(lang, 'לתפריט', t(lang, 'hero_cta_menu'), 'شاهد القائمة', 'Меню', 'Δείτε το μενού')}
        </button>
      </div>

      <img
        className="home-hero-photo"
        src="/gallery/souvlaki-pita.webp"
        srcSet="/gallery/souvlaki-pita.webp 640w, /gallery/souvlaki-pita-large.webp 1280w"
        sizes="(max-width: 767px) calc(100vw - 28px), (max-width: 1308px) 55vw, 700px"
        width={1280}
        height={854}
        fetchPriority="high"
        alt={tx(
          lang,
          'פיתות סובלאקי עם צזיקי, ירקות וצ׳יפס',
          'Souvlaki pitas with tzatziki, vegetables and fries',
          'خبز بيتا بالسوفلاكي مع التزاتزيكي والخضار والبطاطس',
          'Питы с сувлаки, дзадзики, овощами и картофелем фри',
          'Πίτες με σουβλάκι, τζατζίκι, λαχανικά και πατάτες'
        )}
      />
    </section>
  );
}
