import { FacebookIcon, InstagramIcon } from '../BrandIcons';
import { Language } from '../../types';
import { t, tx } from '../../utils/i18n';
import { track } from '../../utils/analytics';
import { BUSINESS_INFO } from '../../utils/businessInfo';
import BuilderSignature from '../BuilderSignature';

interface Props {
  lang: Language;
  onOpenLegal: (path: string) => void;
}

const WhatsAppGlyph = ({ className = 'w-6 h-6' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} fill-current group-hover:scale-110 transition-transform`}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

export default function Footer({ lang, onOpenLegal }: Props) {
  return (
    <footer className="site-footer border-t border-gray-800 bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid items-center justify-items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:justify-items-start md:gap-5">
          <div className="min-w-0 text-center md:text-start">
            <div className="mb-1 flex items-center justify-center gap-2 md:justify-start">
              <img
                src="/favicon.png"
                alt="Greek Souvlaki Logo"
                loading="lazy"
                decoding="async"
                className="h-9 w-9 rounded-full object-cover"
              />
              <span className="font-display text-lg font-semibold text-white">Greek Souvlaki</span>
            </div>
            <p className="opacity-70 text-sm">
              {tx(
                lang,
                'טעמים יווניים אותנטיים בלב כפר יאסיף.',
                'Authentic Greek flavors in the heart of Kafr Yasif.',
                'نكهات يونانية أصيلة في قلب كفر ياسيف.',
                'Аутентичные греческие вкусы в самом сердце Кафр-Ясифа.',
                'Αυθεντικές ελληνικές γεύσεις στην καρδιά του Καφρ Γιασίφ.'
              )}
            </p>
            <div className="mt-2 flex justify-center gap-2 md:justify-start">
              <a
                href={BUSINESS_INFO.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('click_whatsapp', { location: 'footer' })}
                className="group flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-green-600"
                aria-label={tx(
                  lang,
                  'דברו איתנו ב-WhatsApp',
                  'Chat with us on WhatsApp',
                  'تحدثوا معنا عبر واتساب',
                  'Напишите нам в WhatsApp',
                  'Μιλήστε μαζί μας στο WhatsApp'
                )}
              >
                <WhatsAppGlyph className="h-5 w-5" />
              </a>
              <a
                href={BUSINESS_INFO.social.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-blue-600"
                aria-label={tx(
                  lang,
                  'בקרו בעמוד ה-Facebook שלנו',
                  'Visit our Facebook page',
                  'زوروا صفحتنا على Facebook',
                  'Откройте нашу страницу в Facebook',
                  'Επισκεφθείτε τη σελίδα μας στο Facebook'
                )}
              >
                <FacebookIcon
                  className="h-5 w-5 transition-transform group-hover:scale-110"
                  aria-hidden="true"
                />
              </a>
              <a
                href={BUSINESS_INFO.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-pink-600"
                aria-label={tx(
                  lang,
                  'בקרו בעמוד ה-Instagram שלנו',
                  'Visit our Instagram page',
                  'زوروا صفحتنا على Instagram',
                  'Откройте нашу страницу в Instagram',
                  'Επισκεφθείτε τη σελίδα μας στο Instagram'
                )}
              >
                <InstagramIcon
                  className="h-5 w-5 transition-transform group-hover:scale-110"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
          <BuilderSignature lang={lang} />
        </div>

        <div className="mt-3 flex min-h-16 flex-col items-center justify-center gap-1 border-t border-gray-800 pt-2 text-center text-xs md:min-h-12 md:flex-row md:flex-wrap md:justify-between md:text-start">
          <p className="text-gray-400">{t(lang, 'footer_copyright')}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-1 md:justify-end">
            <button
              type="button"
              onClick={() => onOpenLegal('/legal/terms-of-use.md')}
              className="min-h-8 rounded px-2 font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white hover:underline"
            >
              {t(lang, 'footer_terms')}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('/legal/privacy-policy.md')}
              className="min-h-8 rounded px-2 font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white hover:underline"
            >
              {t(lang, 'footer_privacy')}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('/legal/accessibility-statement.md')}
              className="min-h-8 rounded px-2 font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white hover:underline"
            >
              {t(lang, 'footer_accessibility')}
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('openRatingWidget'))}
              className="min-h-8 rounded px-2 font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white hover:underline"
            >
              {tx(lang, 'דרגו אותנו', 'Rate us', 'قيّمنا', 'Оценить', 'Αξιολογήστε')}
            </button>
            {/* Admin is reached by a hidden gesture (tap the four ingredient
                cards left-to-right in the "Fresh, every day" section), not a
                visible link. */}
          </div>
        </div>
      </div>
    </footer>
  );
}
