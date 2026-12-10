'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/components/I18nProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import MessagingCenterModal from '@/components/MessagingCenterModal';
import { LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from '@/lib/i18n';

const ITEMSATIS_URL = 'https://www.itemsatis.com/p/saintstudio';

interface NavLabels {
  home: string;
  catalog: string;
  about: string;
  status: string;
  contact: string;
  itemsatis: string;
  cart: string;
  openMenu: string;
  closeMenu: string;
  navHeading: string;
  installAppBtn: string;
  installAppHintIos: string;
}

const NAV_COPY: Record<Locale, NavLabels> = {
  tr: {
    home: 'Ana Sayfa',
    catalog: 'Katalog',
    about: 'GTA VI',
    status: 'Durum',
    contact: 'İletişim',
    itemsatis: 'İtemsatış Resmi Mağaza',
    cart: 'Sepet',
    openMenu: 'Menüyü aç',
    closeMenu: 'Menüyü kapat',
    navHeading: 'NAVİGASYON',
    installAppBtn: 'Uygulamayı İndir (Ana Ekrana Ekle)',
    installAppHintIos: 'iOS Safari: Paylaş butonuna basıp "Ana Ekrana Ekle" seçeneğini seçin.',
  },
  en: {
    home: 'Home',
    catalog: 'Catalog',
    about: 'GTA VI',
    status: 'Status',
    contact: 'Contact',
    itemsatis: 'İtemsatış Official Store',
    cart: 'Cart',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    navHeading: 'NAVIGATION',
    installAppBtn: 'Install App (Add to Home Screen)',
    installAppHintIos: 'iOS Safari: Tap Share and select "Add to Home Screen".',
  },
  ru: {
    home: 'Главная',
    catalog: 'Каталог',
    about: 'GTA VI',
    status: 'Статус',
    contact: 'Контакты',
    itemsatis: 'Магазин İtemsatış',
    cart: 'Корзина',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    navHeading: 'НАВИГАЦИЯ',
    installAppBtn: 'Установить приложение',
    installAppHintIos: 'iOS Safari: Нажмите «Поделиться» и выберите «На экран Домой».',
  },
  fr: {
    home: 'Accueil',
    catalog: 'Catalogue',
    about: 'GTA VI',
    status: 'Statut',
    contact: 'Contact',
    itemsatis: 'Boutique İtemsatış',
    cart: 'Panier',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    navHeading: 'NAVIGATION',
    installAppBtn: 'Installer l’application',
    installAppHintIos: 'iOS Safari : Appuyez sur Partager puis « Sur l’écran d’accueil ».',
  },
};

const ACCOUNT_NAV_COPY: Record<
  Locale,
  {
    account: string;
    guest: string;
    loginShort: string;
    loginBtn: string;
    viewProfile: string;
    logout: string;
    loggingOut: string;
    ordersBadge: (n: number) => string;
    notificationsTitle: string;
    notificationsEmpty: string;
    markAllRead: string;
    messagesBtn: string;
  }
> = {
  tr: {
    account: 'Hesabım',
    guest: 'Misafir Hesap',
    loginShort: 'Giriş Yap',
    loginBtn: 'Giriş Yap / Hesap',
    viewProfile: 'Profili Gör',
    logout: 'Çıkış Yap',
    loggingOut: 'Çıkış yapılıyor...',
    ordersBadge: (n) => `${n} aktif sipariş`,
    notificationsTitle: 'Bildirimler',
    notificationsEmpty: 'Yeni bildiriminiz bulunmuyor.',
    markAllRead: 'Tümünü Oku',
    messagesBtn: 'Canlı Mesajlaşma',
  },
  en: {
    account: 'My Account',
    guest: 'Guest Account',
    loginShort: 'Sign In',
    loginBtn: 'Sign In / Account',
    viewProfile: 'View Profile',
    logout: 'Sign Out',
    loggingOut: 'Signing out...',
    ordersBadge: (n) => `${n} active orders`,
    notificationsTitle: 'Notifications',
    notificationsEmpty: 'No new notifications yet.',
    markAllRead: 'Mark All Read',
    messagesBtn: 'Messages',
  },
  ru: {
    account: 'Аккаунт',
    guest: 'Гость',
    loginShort: 'Войти',
    loginBtn: 'Войти / Аккаунт',
    viewProfile: 'Открыть профиль',
    logout: 'Выйти',
    loggingOut: 'Выход...',
    ordersBadge: (n) => `Активных заказов: ${n}`,
    notificationsTitle: 'Уведомления',
    notificationsEmpty: 'Новых уведомлений пока нет.',
    markAllRead: 'Прочитать все',
    messagesBtn: 'Сообщения',
  },
  fr: {
    account: 'Mon compte',
    guest: 'Compte invité',
    loginShort: 'Connexion',
    loginBtn: 'Connexion / Compte',
    viewProfile: 'Voir le profil',
    logout: 'Déconnexion',
    loggingOut: 'Déconnexion...',
    ordersBadge: (n) => `${n} commande(s) active(s)`,
    notificationsTitle: 'Notifications',
    notificationsEmpty: 'Aucune nouvelle notification.',
    markAllRead: 'Tout marquer lu',
    messagesBtn: 'Messagerie',
  },
};

const NAV_AVATAR_PRESETS: Record<string, string> = {
  'preset:ember': 'linear-gradient(135deg,#FF5252,#FF0000,#B91C1C)',
  'preset:crimson': 'linear-gradient(135deg,#FF0000,#990000,#1F0507)',
  'preset:obsidian': 'linear-gradient(135deg,#27272a,#060608)',
  'preset:minimal': 'linear-gradient(135deg,#1f2937,#0e0e11)',
};

export interface SiteNavbarProps {
  activePath?:
    | '/'
    | '/katalog'
    | '/GTAVI'
    | '/gtavi'
    | '/hakkimizda'
    | '/status'
    | '/iletisim'
    | '/dashboard'
    | '/hesabim'
    | '/siparisler'
    | '/login'
    | '/hizmetler/web-kurulum'
    | '/hizmetler/discord-bot'
    | `/yasal/${string}`;
  mainOrigin?: string;
  cartCount?: number;
  onCartOpen?: () => void;
}

interface AccountNavSummary {
  authenticated: boolean;
  displayName?: string;
  avatarUrl?: string;
  isGuest?: boolean;
  pendingOrdersCount?: number;
}

interface NavNotificationItem {
  id: string;
  referenceCode?: string | null;
  kind?: string;
  title: string;
  body: string;
  href: string;
  readAt: string | null;
  createdAt: string;
}

function SiteNavbar({
  activePath,
  mainOrigin = '',
  cartCount = 0,
  onCartOpen,
}: SiteNavbarProps) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const labels = NAV_COPY[locale] || NAV_COPY.tr;
  const accountCopy = ACCOUNT_NAV_COPY[locale] || ACCOUNT_NAV_COPY.tr;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [msgModalOpen, setMsgModalOpen] = useState(false);
  const [msgModalInitialRef, setMsgModalInitialRef] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NavNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [accountSummary, setAccountSummary] = useState<AccountNavSummary | null>(null);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [isStandalonePwa, setIsStandalonePwa] = useState(false);
  const [iosInstallHintOpen, setIosInstallHintOpen] = useState(false);

  const langDropRef = useRef<HTMLDivElement | null>(null);
  const accountDropRef = useRef<HTMLDivElement | null>(null);
  const notifDropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as any).standalone);
    setIsStandalonePwa(checkStandalone);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    };
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
      } catch {
        // ignore
      }
      setDeferredInstallPrompt(null);
      setDrawerOpen(false);
      return;
    }
    setIosInstallHintOpen((prev) => !prev);
  };

  const unreadMsgCount = notifications.filter((n) => !n.readAt && n.kind === 'admin_message').length;

  const openMessagingCenter = (refCode: string | null = null) => {
    setLangMenuOpen(false);
    setAccountMenuOpen(false);
    setNotifMenuOpen(false);
    setDrawerOpen(false);
    setMsgModalInitialRef(refCode);
    setMsgModalOpen(true);
  };

  useEffect(() => {
    if (mainOrigin || typeof window === 'undefined') return;
    const chatParam = new URLSearchParams(window.location.search).get('chat');
    if (chatParam) {
      setMsgModalInitialRef(chatParam === 'open' ? null : chatParam);
      setMsgModalOpen(true);
    }
  }, [mainOrigin, pathname]);

  const current = activePath || pathname || '/';
  const siteLink = (path: string) => (mainOrigin ? `${mainOrigin}${path}` : path);

  useEffect(() => {
    setDrawerOpen(false);
    setLangMenuOpen(false);
    setAccountMenuOpen(false);
    setNotifMenuOpen(false);
    setMobileAccountOpen(false);
  }, [pathname, current]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setLangMenuOpen(false);
        setAccountMenuOpen(false);
        setNotifMenuOpen(false);
      }
    };
    const onOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langDropRef.current && !langDropRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (accountDropRef.current && !accountDropRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
      if (notifDropRef.current && !notifDropRef.current.contains(target)) {
        setNotifMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutsideClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutsideClick);
    };
  }, []);

  const handleAccountLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ scope: 'current' }),
      });
    } catch {
      // ignore network error; proceed to clear UI state
    }
    setAccountSummary({ authenticated: false });
    setAccountMenuOpen(false);
    setMobileAccountOpen(false);
    setDrawerOpen(false);
    setLoggingOut(false);
    if (
      current.startsWith('/hesabim') ||
      current.startsWith('/dashboard') ||
      current.startsWith('/siparisler')
    ) {
      window.location.replace('/login?clear_session=1');
    } else {
      window.location.reload();
    }
  };

  useEffect(() => {
    if (mainOrigin) return;
    let cancelled = false;
    const pullSummary = () => {
      fetch('/api/account?summary=1', { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data && data.authenticated) {
            setAccountSummary({
              authenticated: true,
              displayName: data.profile?.displayName || 'Üye',
              avatarUrl: data.profile?.avatarUrl || 'preset:ember',
              isGuest: Boolean(data.profile?.isGuest),
              pendingOrdersCount: Number(data.pendingOrdersCount || 0),
            });
          }
        })
        .catch(() => undefined);
    };
    pullSummary();
    const onAccountUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ displayName?: string; avatarUrl?: string | null; isGuest?: boolean }>).detail;
      if (detail?.displayName) {
        setAccountSummary((prev) => ({
          authenticated: true,
          displayName: detail.displayName,
          avatarUrl: detail.avatarUrl || prev?.avatarUrl || 'preset:ember',
          isGuest: detail.isGuest ?? prev?.isGuest,
          pendingOrdersCount: prev?.pendingOrdersCount ?? 0,
        }));
      } else {
        pullSummary();
      }
    };
    window.addEventListener('rs-account-updated', onAccountUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener('rs-account-updated', onAccountUpdated);
    };
  }, [mainOrigin, pathname]);

  useEffect(() => {
    if (mainOrigin || !accountSummary?.authenticated) return;
    let cancelled = false;
    const pullNotifications = () => {
      fetch('/api/notifications', { cache: 'no-store', credentials: 'same-origin' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data?.success) {
            setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
            setUnreadCount(Number(data.unreadCount || 0));
          }
        })
        .catch(() => undefined);
    };
    pullNotifications();
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') pullNotifications();
    }, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [mainOrigin, accountSummary?.authenticated]);

  const handleMarkNotificationsRead = async (notificationId?: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'mark_read', notificationId }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
        setUnreadCount(Number(data.unreadCount || 0));
      }
    } catch {
      // ignore
    }
  };

  const isActive = (href: string) => {
    if (href === '/') return current === '/';
    if (href === '/GTAVI') {
      return current.toLowerCase() === '/gtavi' || current.toLowerCase().startsWith('/gtavi/');
    }
    if (href === '/katalog') {
      return current === '/katalog' || current.startsWith('/katalog/');
    }
    return current === href || current.startsWith(`${href}/`);
  };

  const renderLink = (
    href: string,
    className: string,
    content: React.ReactNode,
    onClick?: () => void,
    isStatusRoute?: boolean
  ) => {
    if (mainOrigin && !isStatusRoute) {
      return (
        <a key={href} href={siteLink(href)} className={className} onClick={onClick}>
          {content}
        </a>
      );
    }
    return (
      <Link key={href} href={href} className={className} onClick={onClick}>
        {content}
      </Link>
    );
  };

  const navItems: { href: string; label: string; isStatusRoute?: boolean }[] = [
    { href: '/', label: labels.home },
    { href: '/katalog', label: labels.catalog },
    { href: '/GTAVI', label: labels.about },
    { href: '/status', label: labels.status, isStatusRoute: true },
    { href: '/iletisim', label: labels.contact },
  ];

  const renderAvatarInner = () => {
    if (
      accountSummary?.avatarUrl &&
      (accountSummary.avatarUrl.startsWith('https://') ||
        accountSummary.avatarUrl.startsWith('data:image/'))
    ) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={accountSummary.avatarUrl}
          alt={accountSummary.displayName || accountCopy.account}
          width={26}
          height={26}
          className="rs-hdr-avatar-img"
        />
      );
    }
    return (
      <span
        className="rs-hdr-avatar-fallback"
        style={{
          background:
            NAV_AVATAR_PRESETS[accountSummary?.avatarUrl || 'preset:ember'] ||
            NAV_AVATAR_PRESETS['preset:ember'],
        }}
      >
        {(accountSummary?.displayName || 'Ü').slice(0, 1).toUpperCase()}
      </span>
    );
  };

  return (
    <>
      <header className="rs-header" id="navbar">
        <div className="rs-header-inner">
          {/* Left Zone: Brand + Official Partner Lockup */}
          <div className="rs-hdr-left">
            <div className="rs-hdr-brand-group">
              {mainOrigin ? (
                <a href={siteLink('/')} className="rs-hdr-brand" aria-label={`Restricted Studio ${labels.home}`}>
                  <span className="rs-hdr-mark-box">
                    <Image
                      src="/assets/restricted-mark.png"
                      alt="Restricted Studio"
                      width={30}
                      height={30}
                      sizes="30px"
                      priority
                      className="rs-hdr-mark"
                    />
                  </span>
                  <span className="rs-hdr-wordmark">RESTRICTED STUDIO</span>
                </a>
              ) : (
                <Link href="/" className="rs-hdr-brand" aria-label={`Restricted Studio ${labels.home}`}>
                  <span className="rs-hdr-mark-box">
                    <Image
                      src="/assets/restricted-mark.png"
                      alt="Restricted Studio"
                      width={30}
                      height={30}
                      sizes="30px"
                      priority
                      className="rs-hdr-mark"
                    />
                  </span>
                  <span className="rs-hdr-wordmark">RESTRICTED STUDIO</span>
                </Link>
              )}

              <span className="rs-hdr-collab-sep" aria-hidden="true">
                ×
              </span>

              <a
                href={ITEMSATIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rs-hdr-partner"
                title={labels.itemsatis}
                aria-label={labels.itemsatis}
              >
                <Image
                  src="/assets/itemsatis-icon.png"
                  alt=""
                  width={15}
                  height={15}
                  sizes="15px"
                  className="rs-hdr-partner-icon"
                />
                <span className="rs-hdr-partner-label">İTEMSATIŞ</span>
              </a>
            </div>
          </div>

          {/* Center Zone: Framed Monochrome Navigation Dock */}
          <nav className="rs-hdr-dock" aria-label={labels.home}>
            {navItems.map((item) => {
              const active = isActive(item.href);
              return renderLink(
                item.href,
                `rs-hdr-link ${active ? 'is-active' : ''}`,
                <>
                  <span>{item.label}</span>
                  {active && <span className="rs-hdr-active-bar" aria-hidden="true" />}
                </>,
                undefined,
                item.isStatusRoute
              );
            })}
          </nav>

          {/* Right Zone: Restrained Utility Controls + Single High-Contrast CTA */}
          <div className="rs-hdr-right">
            {onCartOpen && (
              <button
                type="button"
                onClick={onCartOpen}
                className={`rs-hdr-cart-btn ${cartCount > 0 ? 'has-items' : ''}`}
                aria-label={labels.cart}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
                </svg>
                <span className="rs-hdr-cart-label">{labels.cart}</span>
                {cartCount > 0 && <span className="rs-hdr-cart-count">{cartCount}</span>}
              </button>
            )}

            {/* Compact Desktop Language Dropdown */}
            <div className="rs-hdr-popover-wrap rs-hdr-lang-wrap" ref={langDropRef}>
              <button
                type="button"
                className={`rs-hdr-lang-trigger ${langMenuOpen ? 'is-open' : ''}`}
                onClick={() => {
                  setLangMenuOpen((prev) => !prev);
                  setNotifMenuOpen(false);
                  setAccountMenuOpen(false);
                }}
                aria-label={t.common.langLabel}
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                title={t.common.langLabel}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="M2.5 12h19" />
                  <path d="M12 2.5a14.5 14.5 0 0 1 0 19a14.5 14.5 0 0 1 0-19" />
                </svg>
                <span>{LOCALE_LABELS[locale].code}</span>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  className={`rs-hdr-chev ${langMenuOpen ? 'is-open' : ''}`}
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {langMenuOpen && (
                <div className="rs-hdr-popover is-lang" role="menu" aria-label={t.common.langLabel}>
                  {SUPPORTED_LOCALES.map((loc: Locale) => {
                    const active = locale === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        className={`rs-hdr-lang-option ${active ? 'is-active' : ''}`}
                        onClick={() => {
                          setLocale(loc);
                          setLangMenuOpen(false);
                        }}
                      >
                        <span className="rs-hdr-lang-code">{LOCALE_LABELS[loc].code}</span>
                        <span className="rs-hdr-lang-native">{LOCALE_LABELS[loc].native}</span>
                        <span className="rs-hdr-lang-pip" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <span className="rs-hdr-divider" aria-hidden="true" />

            {/* Desktop Utility Icons + Auth CTA */}
            <div className="rs-hdr-utility-cluster">
              {mainOrigin ? (
                <a
                  href={siteLink('/?chat=open')}
                  className="rs-hdr-icon-btn"
                  title={accountCopy.messagesBtn}
                  aria-label={accountCopy.messagesBtn}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openMessagingCenter(null)}
                  className="rs-hdr-icon-btn"
                  title={accountCopy.messagesBtn}
                  aria-label={accountCopy.messagesBtn}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  {unreadMsgCount > 0 && (
                    <span className="rs-hdr-badge">{unreadMsgCount > 9 ? '9+' : unreadMsgCount}</span>
                  )}
                </button>
              )}

              {mainOrigin ? (
                <a
                  href={siteLink('/hesabim')}
                  className="rs-hdr-auth-cta"
                  title={accountCopy.account}
                  aria-label={accountCopy.account}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                  </svg>
                  <span>{accountCopy.account}</span>
                </a>
              ) : accountSummary?.authenticated ? (
                <>
                  <div className="rs-hdr-popover-wrap" ref={notifDropRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifMenuOpen((prev) => !prev);
                        setAccountMenuOpen(false);
                        setLangMenuOpen(false);
                      }}
                      className={`rs-hdr-icon-btn ${notifMenuOpen ? 'is-open' : ''}`}
                      title={accountCopy.notificationsTitle}
                      aria-label={accountCopy.notificationsTitle}
                      aria-expanded={notifMenuOpen}
                      aria-haspopup="menu"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        aria-hidden="true"
                      >
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                      {unreadCount > 0 && (
                        <span className="rs-hdr-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                      )}
                    </button>

                    {notifMenuOpen && (
                      <div className="rs-hdr-popover is-notif" role="menu" aria-label={accountCopy.notificationsTitle}>
                        <div className="rs-hdr-pop-head">
                          <strong>
                            {accountCopy.notificationsTitle} {unreadCount > 0 ? `(${unreadCount})` : ''}
                          </strong>
                          {notifications.length > 0 && (
                            <button
                              type="button"
                              onClick={() => void handleMarkNotificationsRead()}
                              className="rs-hdr-pop-action"
                            >
                              {accountCopy.markAllRead}
                            </button>
                          )}
                        </div>

                        <div className="rs-hdr-notif-list">
                          {notifications.length === 0 ? (
                            <div className="rs-hdr-notif-empty">{accountCopy.notificationsEmpty}</div>
                          ) : (
                            notifications.slice(0, 8).map((n) =>
                              n.kind === 'admin_message' && n.referenceCode ? (
                                <button
                                  key={n.id}
                                  type="button"
                                  className={`rs-hdr-notif-item ${!n.readAt ? 'is-unread' : ''}`}
                                  onClick={() => {
                                    if (!n.readAt) void handleMarkNotificationsRead(n.id);
                                    openMessagingCenter(n.referenceCode || null);
                                  }}
                                >
                                  <span className="rs-hdr-notif-title">{n.title}</span>
                                  <span className="rs-hdr-notif-body">{n.body}</span>
                                </button>
                              ) : (
                                <Link
                                  key={n.id}
                                  href={n.href}
                                  prefetch={false}
                                  className={`rs-hdr-notif-item ${!n.readAt ? 'is-unread' : ''}`}
                                  onClick={() => {
                                    if (!n.readAt) void handleMarkNotificationsRead(n.id);
                                    setNotifMenuOpen(false);
                                  }}
                                >
                                  <span className="rs-hdr-notif-title">{n.title}</span>
                                  <span className="rs-hdr-notif-body">{n.body}</span>
                                </Link>
                              )
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rs-hdr-popover-wrap" ref={accountDropRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen((prev) => !prev);
                        setNotifMenuOpen(false);
                        setLangMenuOpen(false);
                      }}
                      className={`rs-hdr-account-btn ${accountMenuOpen ? 'is-open' : ''}`}
                      title={`${accountSummary.displayName || accountCopy.account}${
                        accountSummary.pendingOrdersCount
                          ? ` · ${accountCopy.ordersBadge(accountSummary.pendingOrdersCount)}`
                          : ''
                      }`}
                      aria-label={accountCopy.account}
                      aria-expanded={accountMenuOpen}
                      aria-haspopup="menu"
                    >
                      <span className="rs-hdr-avatar-box">
                        {renderAvatarInner()}
                        {(accountSummary.pendingOrdersCount ?? 0) > 0 && (
                          <span className="rs-hdr-order-dot" aria-hidden="true" />
                        )}
                      </span>
                      <span className="rs-hdr-account-name">
                        {accountSummary.displayName || accountCopy.account}
                      </span>
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        className={`rs-hdr-chev ${accountMenuOpen ? 'is-open' : ''}`}
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {accountMenuOpen && (
                      <div className="rs-hdr-popover is-account" role="menu" aria-label={accountCopy.account}>
                        <div className="rs-hdr-pop-head is-stack">
                          <strong>{accountSummary.displayName || accountCopy.account}</strong>
                          {(accountSummary.pendingOrdersCount ?? 0) > 0 && (
                            <span className="rs-hdr-pop-sub">
                              {accountCopy.ordersBadge(accountSummary.pendingOrdersCount || 0)}
                            </span>
                          )}
                        </div>

                        <Link
                          href="/hesabim"
                          prefetch={false}
                          role="menuitem"
                          className="rs-hdr-menu-item"
                          onClick={() => setAccountMenuOpen(false)}
                        >
                          <span>{accountCopy.viewProfile}</span>
                          <span aria-hidden="true">→</span>
                        </Link>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleAccountLogout()}
                          disabled={loggingOut}
                          className="rs-hdr-menu-item is-danger"
                        >
                          <span>{loggingOut ? accountCopy.loggingOut : accountCopy.logout}</span>
                          <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  href="/login"
                  prefetch={false}
                  className="rs-hdr-auth-cta"
                  title={accountCopy.loginBtn}
                  aria-label={accountCopy.loginBtn}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                  </svg>
                  <span>{accountCopy.loginShort}</span>
                </Link>
              )}
            </div>

            {/* Mobile & Tablet Drawer Toggle */}
            <button
              type="button"
              className={`rs-hdr-menu-toggle ${drawerOpen ? 'is-open' : ''}`}
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label={drawerOpen ? labels.closeMenu : labels.openMenu}
              aria-expanded={drawerOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Architectural Mobile & Tablet Drawer */}
      {drawerOpen && (
        <>
          <div
            className="rs-drawer-scrim"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            className="rs-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={labels.openMenu}
          >
            <div className="rs-drawer-top">
              <span className="rs-drawer-kicker">{labels.navHeading}</span>
              <LanguageSwitcher compact />
            </div>

            <nav className="rs-drawer-links" aria-label={labels.home}>
              {navItems.map((item, idx) => {
                const active = isActive(item.href);
                const indexLabel = String(idx + 1).padStart(2, '0');
                return renderLink(
                  item.href,
                  `rs-drawer-link ${active ? 'is-active' : ''}`,
                  <>
                    <span className="rs-drawer-link-left">
                      <span className="rs-drawer-index">{indexLabel}</span>
                      <span>{item.label}</span>
                    </span>
                    <span className="rs-drawer-arrow" aria-hidden="true">
                      →
                    </span>
                  </>,
                  () => setDrawerOpen(false),
                  item.isStatusRoute
                );
              })}
            </nav>

            <div className="rs-drawer-actions">
              <div className="rs-drawer-action-row">
                {mainOrigin ? (
                  <a
                    href={siteLink('/?chat=open')}
                    className="st-pill-btn is-outline is-full is-sm"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <span>{accountCopy.messagesBtn}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="st-pill-btn is-outline is-full is-sm"
                    onClick={() => openMessagingCenter(null)}
                  >
                    <span>
                      {accountCopy.messagesBtn}
                      {unreadMsgCount > 0 ? ` (${unreadMsgCount})` : ''}
                    </span>
                  </button>
                )}

                {mainOrigin ? (
                  <a
                    href={siteLink('/hesabim')}
                    className="st-pill-btn is-light is-full is-sm"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <span>{accountCopy.account} →</span>
                  </a>
                ) : accountSummary?.authenticated ? (
                  <button
                    type="button"
                    className="st-pill-btn is-light is-full is-sm"
                    onClick={() => setMobileAccountOpen((p) => !p)}
                    aria-expanded={mobileAccountOpen}
                  >
                    <span>
                      {accountSummary.displayName || accountCopy.account}
                      {(accountSummary.pendingOrdersCount ?? 0) > 0
                        ? ` (${accountSummary.pendingOrdersCount})`
                        : ''}
                    </span>
                    <span aria-hidden="true">{mobileAccountOpen ? '−' : '▾'}</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    prefetch={false}
                    className="st-pill-btn is-light is-full is-sm"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <span>{accountCopy.loginShort} →</span>
                  </Link>
                )}
              </div>

              {accountSummary?.authenticated && mobileAccountOpen && !mainOrigin && (
                <div className="rs-drawer-subaccount">
                  <Link
                    href="/hesabim"
                    prefetch={false}
                    className="rs-hdr-menu-item"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <span>{accountCopy.viewProfile}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  {unreadCount > 0 && (
                    <Link
                      href="/hesabim?tab=orders"
                      prefetch={false}
                      className="rs-hdr-menu-item"
                      onClick={() => {
                        void handleMarkNotificationsRead();
                        setDrawerOpen(false);
                      }}
                    >
                      <span>
                        {accountCopy.notificationsTitle} ({unreadCount})
                      </span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleAccountLogout()}
                    disabled={loggingOut}
                    className="rs-hdr-menu-item is-danger"
                  >
                    <span>{loggingOut ? accountCopy.loggingOut : accountCopy.logout}</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              )}

              {onCartOpen && (
                <button
                  type="button"
                  className="st-pill-btn is-ember is-full is-sm"
                  onClick={() => {
                    setDrawerOpen(false);
                    onCartOpen();
                  }}
                >
                  <span>
                    {labels.cart} ({cartCount})
                  </span>
                </button>
              )}

              <a
                href={ITEMSATIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rs-drawer-store-btn"
              >
                <Image
                  src="/assets/itemsatis-icon.png"
                  alt=""
                  width={15}
                  height={15}
                  sizes="15px"
                  className="rs-hdr-partner-icon"
                />
                <span>{labels.itemsatis}</span>
                <span className="rs-drawer-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>

              {!isStandalonePwa && (
                <div className="rs-drawer-install-wrap">
                  <button
                    type="button"
                    className="rs-drawer-install-btn"
                    onClick={() => void handleInstallAppClick()}
                  >
                    {labels.installAppBtn}
                  </button>
                  {iosInstallHintOpen && (
                    <p className="rs-drawer-install-hint">{labels.installAppHintIos}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {!mainOrigin && (
        <MessagingCenterModal
          open={msgModalOpen}
          initialRef={msgModalInitialRef}
          onClose={() => setMsgModalOpen(false)}
        />
      )}
    </>
  );
}

export default React.memo(SiteNavbar);
