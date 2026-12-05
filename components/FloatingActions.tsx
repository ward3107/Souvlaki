import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Language } from '../types';
import { tx, isRtlLang } from '../utils/i18n';
import { track } from '../utils/analytics';
import WhatsAppModal from './WhatsAppModal';

const FloatingActions: React.FC<{ lang: Language; showOnDesktopAfterHomeIntro: boolean }> = ({
  lang,
  showOnDesktopAfterHomeIntro,
}) => {
  const [open, setOpen] = useState(false);
  const [introVisible, setIntroVisible] = useState(
    () => typeof IntersectionObserver !== 'undefined'
  );
  const isRtl = isRtlLang(lang);

  useEffect(() => {
    if (!showOnDesktopAfterHomeIntro) return;
    const intro = document.querySelector('.souvlaki-home-intro');
    if (!intro || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setIntroVisible(entry.isIntersecting));
    observer.observe(intro);
    return () => observer.disconnect();
  }, [showOnDesktopAfterHomeIntro]);

  return (
    <>
      <div
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 [body.cart-active_&]:hidden ${
          showOnDesktopAfterHomeIntro && introVisible ? 'md:hidden' : ''
        } ${isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6'}`}
      >
        <button
          type="button"
          onClick={() => {
            track('open_whatsapp');
            setOpen(true);
          }}
          aria-label={tx(
            lang,
            'פתיחת WhatsApp',
            'Open WhatsApp',
            'فتح واتساب',
            'Открыть WhatsApp',
            'Άνοιγμα WhatsApp'
          )}
          className="souvlaki-whatsapp inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-3 font-semibold text-white transition-colors"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm">
            {tx(
              lang,
              'הזמנה בוואטסאפ',
              'Order on WhatsApp',
              'اطلب عبر واتساب',
              'Заказ в WhatsApp',
              'Παραγγελία στο WhatsApp'
            )}
          </span>
        </button>
      </div>
      <WhatsAppModal lang={lang} open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default FloatingActions;
