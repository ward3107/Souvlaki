import { useEffect, useRef, useState } from 'react';
import { Globe, Menu as MenuIcon, Moon, Sun, X } from 'lucide-react';
import { Language, type TranslationKey } from '../../types';
import { track } from '../../utils/analytics';
import { BUSINESS_INFO, getOrderWhatsAppHref } from '../../utils/businessInfo';
import { t, tx } from '../../utils/i18n';
import { scrollToSection, scrollToSectionWhenReady } from '../../utils/scroll';
import { navigate } from '../../utils/router';
import { localizedPublicPath } from '../../utils/seo';
import { useBackClose } from '../hooks/useBackClose';
import OpenStatusPill from '../OpenStatusPill';
import WhatsAppGlyph from '../menu/WhatsAppGlyph';
import './Header.css';

interface HeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  isMenuPage: boolean;
}

const PRIMARY_LINKS: { id: string; labelKey: TranslationKey }[] = [
  { id: 'home', labelKey: 'nav_home' },
  { id: 'menu', labelKey: 'nav_menu' },
];

const SECTION_LINKS: { id: string; labelKey: TranslationKey }[] = [
  { id: 'about', labelKey: 'nav_about' },
  { id: 'reviews', labelKey: 'nav_reviews' },
  { id: 'faq', labelKey: 'nav_faq' },
  { id: 'contact', labelKey: 'nav_contact' },
];

export default function Header({ lang, setLang, theme, setTheme, isMenuPage }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const langButtonRef = useRef<HTMLButtonElement>(null);
  const activePage = isMenuPage ? 'menu' : 'home';
  const whatsAppLabel = tx(
    lang,
    'הזמנה בוואטסאפ',
    'Order via WhatsApp',
    'اطلب عبر واتساب',
    'Заказать в WhatsApp',
    'Παραγγελία στο WhatsApp'
  );

  // Mobile Back button closes the open nav menu instead of navigating away.
  useBackClose(isMenuOpen, () => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  });

  useEffect(() => {
    if (!isLangDropdownOpen && !isMenuOpen) return;
    const handleClickOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!langDropdownRef.current?.contains(event.target)) {
        setIsLangDropdownOpen(false);
      }
      if (!headerRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    // Keyboard users need Escape to dismiss the dropdown and get focus back.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (isLangDropdownOpen) {
        setIsLangDropdownOpen(false);
        langButtonRef.current?.focus();
      } else {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLangDropdownOpen, isMenuOpen]);

  const handleNav = (id: string) => {
    setIsMenuOpen(false);
    setIsLangDropdownOpen(false);
    const isSection = id !== 'home' && id !== 'menu';
    const nextPath = localizedPublicPath(lang, id === 'menu' ? '/menu' : '/');
    if (isSection && window.location.pathname === nextPath) {
      scrollToSection(id);
      return;
    }
    // Replace the temporary drawer entry when opening a different page.
    if (isMenuOpen && window.history.state?.overlay && window.location.pathname !== nextPath) {
      window.history.replaceState({}, '', nextPath);
    }
    navigate(nextPath);
    if (isSection) {
      scrollToSectionWhenReady(id);
    }
  };

  return (
    <header className="site-header restaurant-header" ref={headerRef}>
      <div className="restaurant-header-surface">
        <button
          className="restaurant-header-brand"
          onClick={() => handleNav('home')}
          aria-label="Go to home"
        >
          <img src="/favicon.png" alt="" width="48" height="48" />
          <span dir="ltr">Greek Souvlaki</span>
        </button>

        <nav className="restaurant-header-primary">
          {PRIMARY_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              aria-current={activePage === link.id ? 'page' : undefined}
            >
              {t(lang, link.labelKey)}
            </button>
          ))}
        </nav>

        <div className="restaurant-header-actions">
          <OpenStatusPill lang={lang} className="restaurant-header-inline-hours" />

          <div className="relative" ref={langDropdownRef}>
            <button
              type="button"
              ref={langButtonRef}
              onClick={() => {
                setIsMenuOpen(false);
                setIsLangDropdownOpen(!isLangDropdownOpen);
              }}
              className="restaurant-header-icon"
              aria-label="Select language"
              aria-expanded={isLangDropdownOpen}
            >
              <Globe aria-hidden="true" />
            </button>
            {isLangDropdownOpen && (
              <div className="restaurant-header-panel restaurant-header-language">
                {Object.values(Language).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => {
                      setLang(l);
                      setIsLangDropdownOpen(false);
                      langButtonRef.current?.focus();
                    }}
                    aria-current={lang === l ? 'true' : undefined}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="restaurant-header-icon"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Sun className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            ref={menuButtonRef}
            className="restaurant-header-icon"
            onClick={() => {
              setIsLangDropdownOpen(false);
              setIsMenuOpen(!isMenuOpen);
            }}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <MenuIcon aria-hidden="true" />}
          </button>

          <a
            className="restaurant-header-order"
            href={getOrderWhatsAppHref()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={whatsAppLabel}
            onClick={() => track('click_whatsapp', { location: 'header' })}
          >
            <span>{whatsAppLabel}</span>
            <WhatsAppGlyph />
          </a>
        </div>

        {isMenuOpen && (
          <nav
            className="restaurant-header-panel restaurant-header-drawer"
            aria-label={t(lang, 'nav_menu')}
          >
            <div className="restaurant-header-drawer-hours">
              <OpenStatusPill lang={lang} />
            </div>
            <div className="restaurant-header-drawer-primary">
              {PRIMARY_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  aria-current={activePage === link.id ? 'page' : undefined}
                >
                  {t(lang, link.labelKey)}
                </button>
              ))}
            </div>
            {SECTION_LINKS.map((link) => (
              <button key={link.id} type="button" onClick={() => handleNav(link.id)}>
                {t(lang, link.labelKey)}
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
