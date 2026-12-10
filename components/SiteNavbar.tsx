'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/components/I18nProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import MessagingCenterModal from '@/components/MessagingCenterModal';
import type { Locale } from '@/lib/i18n';

const ITEMSATIS_URL = 'https://www.itemsatis.com/p/saintstudio';

interface NavLabels {
  home: string;
  catalog: string;
  about: string;
  status: string;
  contact: string;
  portal: string;
  itemsatis: string;
  cart: string;
  openMenu: string;
  closeMenu: string;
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
    portal: 'Müşteri Portalı',
    itemsatis: 'İtemsatış Mağazası',
    cart: 'Sepet',
    openMenu: 'Menüyü aç',
    closeMenu: 'Menüyü kapat',
    installAppBtn: '📲 Uygulamayı İndir (Ana Ekrana Ekle)',
    installAppHintIos: 'iOS Safari: Paylaş butonuna basıp "Ana Ekrana Ekle" seçeneğini seçin.',
  },
  en: {
    home: 'Home',
    catalog: 'Catalog',
    about: 'GTA VI',
    status: 'Status',
    contact: 'Contact',
    portal: 'Client Portal',
    itemsatis: 'İtemsatış Store',
    cart: 'Cart',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    installAppBtn: '📲 Install App (Add to Home Screen)',
    installAppHintIos: 'iOS Safari: Tap Share and select "Add to Home Screen".',
  },
  ru: {
    home: 'Главная',
    catalog: 'Каталог',
    about: 'GTA VI',
    status: 'Статус',
    contact: 'Контакты',
    portal: 'Портал',
    itemsatis: 'Магазин İtemsatış',
    cart: 'Корзина',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    installAppBtn: '📲 Установить приложение',
    installAppHintIos: 'iOS Safari: Нажмите «Поделиться» и выберите «На экран Домой».',
  },
  fr: {
    home: 'Accueil',
    catalog: 'Catalogue',
    about: 'GTA VI',
    status: 'Statut',
    contact: 'Contact',
    portal: 'Portail Client',
    itemsatis: 'Boutique İtemsatış',
    cart: 'Panier',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    installAppBtn: '📲 Installer l’application',
    installAppHintIos: 'iOS Safari : Appuyez sur Partager puis « Sur l’écran d’accueil ».',
  },
};

const ACCOUNT_NAV_COPY: Record<
  Locale,
  {
    account: string;
    guest: string;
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
    loginBtn: 'Giriş Yap / Hesap',
    viewProfile: 'Profili Gör',
    logout: 'Çıkış',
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
  const { locale, t } = useI18n();
  const labels = NAV_COPY[locale] || NAV_COPY.tr;
  const accountCopy = ACCOUNT_NAV_COPY[locale] || ACCOUNT_NAV_COPY.tr;
  const [drawerOpen, setDrawerOpen] = useState(false);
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
    setAccountMenuOpen(false);
    setNotifMenuOpen(false);
    setMobileAccountOpen(false);
  }, [pathname, current]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setAccountMenuOpen(false);
        setNotifMenuOpen(false);
      }
    };
    const onOutsideClick = (e: MouseEvent) => {
      if (accountDropRef.current && !accountDropRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      if (notifDropRef.current && !notifDropRef.current.contains(e.target as Node)) {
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
    isStatusRoute?: boolean,
    noPrefetch = false
  ) => {
    if (mainOrigin && !isStatusRoute) {
      return (
        <a key={href} href={siteLink(href)} className={className} onClick={onClick}>
          {content}
        </a>
      );
    }
    return (
      <Link
        key={href}
        href={href}
        prefetch={noPrefetch ? false : undefined}
        className={className}
        onClick={onClick}
      >
        {content}
      </Link>
    );
  };

  const navItems: { href: string; label: string; isStatusRoute?: boolean; isGtaVi?: boolean }[] = [
    { href: '/', label: labels.home },
    { href: '/katalog', label: labels.catalog },
    { href: '/GTAVI', label: labels.about, isGtaVi: true },
    { href: '/status', label: labels.status, isStatusRoute: true },
    { href: '/iletisim', label: labels.contact },
  ];

  return (
    <>
      <header className="st-navbar-wrap" id="navbar">
        <div className="st-navbar">
          <div className="st-nav-left">
            <div className="st-brand-collab">
              {mainOrigin ? (
                <a href={siteLink('/')} className="st-brand-link" aria-label={`Restricted Studio ${labels.home}`}>
                  <Image
                    src="/assets/restricted-mark.png"
                    alt="Restricted Studio"
                    width={34}
                    height={34}
                    sizes="34px"
                    priority
                    className="st-brand-mark"
                  />
                  <span className="st-brand-name">RESTRICTED STUDIO</span>
                </a>
              ) : (
                <Link href="/" className="st-brand-link" aria-label={`Restricted Studio ${labels.home}`}>
                  <Image
                    src="/assets/restricted-mark.png"
                    alt="Restricted Studio"
                    width={34}
                    height={34}
                    sizes="34px"
                    priority
                    className="st-brand-mark"
                  />
                  <span className="st-brand-name">RESTRICTED STUDIO</span>
                </Link>
              )}
              <span className="st-brand-collab-x" aria-hidden="true">
                ×
              </span>
              <a
                href={ITEMSATIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="st-brand-partner"
                title={labels.itemsatis}
                aria-label={labels.itemsatis}
              >
                <Image
                  src="/assets/itemsatis-icon.png"
                  alt=""
                  width={17}
                  height={17}
                  sizes="17px"
                  className="st-brand-partner-icon"
                />
                <span className="st-brand-partner-name">İTEMSATIŞ</span>
              </a>
            </div>
          </div>

          <nav className="st-nav-center" aria-label={labels.home}>
            {navItems.map((item) => {
              const active = isActive(item.href);
              return renderLink(
                item.href,
                `st-nav-link ${active ? 'is-active' : ''}`,
                <>
                  <span>{item.label}</span>
                  {active && <span className="st-nav-dot" aria-hidden="true" />}
                </>,
                undefined,
                item.isStatusRoute
              );
            })}
          </nav>

          <div className="st-nav-right">
            {onCartOpen && (
              <button
                type="button"
                onClick={onCartOpen}
                className={`st-nav-cart-btn ${cartCount > 0 ? 'has-items' : ''}`}
                aria-label={labels.cart}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
                </svg>
                <span>{labels.cart}</span>
                {cartCount > 0 && <span className="st-nav-cart-count">{cartCount}</span>}
              </button>
            )}

            <div className="st-nav-lang-desktop">
              <LanguageSwitcher compact />
            </div>

            <div className="st-nav-circles">
              <a
                href={ITEMSATIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="st-circle-btn st-circle-itemsatis"
                title={labels.itemsatis}
                aria-label={labels.itemsatis}
              >
                <Image
                  src="/assets/itemsatis-icon.png"
                  alt="İtemsatış"
                  width={18}
                  height={18}
                  sizes="18px"
                  style={{ borderRadius: '4px', objectFit: 'contain' }}
                />
              </a>

              {mainOrigin ? (
                <a
                  href={siteLink('/?chat=open')}
                  className="st-circle-btn"
                  title={accountCopy.messagesBtn}
                  aria-label={accountCopy.messagesBtn}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openMessagingCenter(null)}
                  className="st-circle-btn st-circle-msg"
                  title={accountCopy.messagesBtn}
                  aria-label={accountCopy.messagesBtn}
                  style={{ position: 'relative' }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  {unreadMsgCount > 0 && (
                    <span className="st-notif-badge">{unreadMsgCount > 9 ? '9+' : unreadMsgCount}</span>
                  )}
                </button>
              )}

              {mainOrigin ? (
                <a
                  href={siteLink('/hesabim')}
                  className="st-circle-btn"
                  title={accountCopy.account}
                  aria-label={accountCopy.account}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                  </svg>
                </a>
              ) : accountSummary?.authenticated ? (
                <>
                  <div className="st-nav-account-wrap" ref={notifDropRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifMenuOpen((prev) => !prev);
                        setAccountMenuOpen(false);
                      }}
                      className="st-circle-btn"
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
                        strokeWidth="2.1"
                        aria-hidden="true"
                      >
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                      {unreadCount > 0 && (
                        <span className="st-notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                      )}
                    </button>

                    {notifMenuOpen && (
                      <div className="st-notif-dropdown" role="menu" aria-label={accountCopy.notificationsTitle}>
                        <div className="st-notif-head">
                          <strong style={{ fontSize: '12.5px', color: '#fff' }}>
                            {accountCopy.notificationsTitle} {unreadCount > 0 ? `(${unreadCount})` : ''}
                          </strong>
                          {notifications.length > 0 && (
                            <button
                              type="button"
                              onClick={() => void handleMarkNotificationsRead()}
                              className="st-notif-mark-btn"
                            >
                              {accountCopy.markAllRead}
                            </button>
                          )}
                        </div>

                        <div className="st-notif-list">
                          {notifications.length === 0 ? (
                            <div style={{ padding: '14px 8px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                              {accountCopy.notificationsEmpty}
                            </div>
                          ) : (
                            notifications.slice(0, 8).map((n) =>
                              n.kind === 'admin_message' && n.referenceCode ? (
                                <button
                                  key={n.id}
                                  type="button"
                                  className={`st-notif-item ${!n.readAt ? 'is-unread' : ''}`}
                                  onClick={() => {
                                    if (!n.readAt) void handleMarkNotificationsRead(n.id);
                                    openMessagingCenter(n.referenceCode || null);
                                  }}
                                >
                                  <span className="st-notif-item-title">{n.title}</span>
                                  <span className="st-notif-item-body">{n.body}</span>
                                </button>
                              ) : (
                                <Link
                                  key={n.id}
                                  href={n.href}
                                  prefetch={false}
                                  className={`st-notif-item ${!n.readAt ? 'is-unread' : ''}`}
                                  onClick={() => {
                                    if (!n.readAt) void handleMarkNotificationsRead(n.id);
                                    setNotifMenuOpen(false);
                                  }}
                                >
                                  <span className="st-notif-item-title">{n.title}</span>
                                  <span className="st-notif-item-body">{n.body}</span>
                                </Link>
                              )
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="st-nav-account-wrap" ref={accountDropRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen((prev) => !prev);
                        setNotifMenuOpen(false);
                      }}
                      className="st-circle-btn is-account-active"
                    title={`${accountSummary.displayName || accountCopy.account}${
                      accountSummary.pendingOrdersCount
                        ? ` · ${accountCopy.ordersBadge(accountSummary.pendingOrdersCount)}`
                        : ''
                    }`}
                    aria-label={accountCopy.account}
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                  >
                    {accountSummary.avatarUrl &&
                    (accountSummary.avatarUrl.startsWith('https://') ||
                      accountSummary.avatarUrl.startsWith('data:image/')) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={accountSummary.avatarUrl}
                        alt={accountSummary.displayName || accountCopy.account}
                        width={34}
                        height={34}
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '2px',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '12px',
                          color: '#fff',
                          background:
                            NAV_AVATAR_PRESETS[accountSummary.avatarUrl || 'preset:ember'] ||
                            NAV_AVATAR_PRESETS['preset:ember'],
                        }}
                      >
                        {(accountSummary.displayName || 'Ü').slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    {(accountSummary.pendingOrdersCount ?? 0) > 0 && (
                      <span className="st-account-order-dot" aria-hidden="true" />
                    )}
                  </button>

                  {accountMenuOpen && (
                    <div className="st-account-dropdown" role="menu" aria-label={accountCopy.account}>
                      <div className="st-account-drop-head">
                        <strong className="st-account-drop-name">
                          {accountSummary.displayName || accountCopy.account}
                        </strong>
                        {(accountSummary.pendingOrdersCount ?? 0) > 0 && (
                          <span className="st-account-drop-badge">
                            {accountCopy.ordersBadge(accountSummary.pendingOrdersCount || 0)}
                          </span>
                        )}
                      </div>

                      <Link
                        href="/hesabim"
                        prefetch={false}
                        role="menuitem"
                        className="st-account-drop-item"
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
                        className="st-account-drop-item is-danger"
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
                  className="st-circle-btn"
                  title={accountCopy.loginBtn}
                  aria-label={accountCopy.loginBtn}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                  </svg>
                </Link>
              )}
            </div>

            <button
              type="button"
              className={`st-mobile-toggle ${drawerOpen ? 'is-open' : ''}`}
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

      {drawerOpen && (
        <div
          className="st-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={labels.openMenu}
        >
          <div className="st-mobile-drawer-head">
            <span className="st-mobile-drawer-label">{t.common.langLabel}</span>
            <LanguageSwitcher compact />
          </div>

          <div className="st-mobile-drawer-links">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return renderLink(
                item.href,
                `st-mobile-link ${active ? 'is-active' : ''}`,
                <>
                  <span>{item.label}</span>
                  <span aria-hidden="true">→</span>
                </>,
                () => setDrawerOpen(false),
                item.isStatusRoute
              );
            })}
          </div>

          <div className="st-mobile-drawer-ctas">
            {!isStandalonePwa && (
              <div className="st-mobile-install-wrap">
                <button
                  type="button"
                  className="st-pill-btn is-outline is-full st-mobile-install-btn"
                  onClick={() => void handleInstallAppClick()}
                >
                  {labels.installAppBtn}
                </button>
                {iosInstallHintOpen && (
                  <p className="st-mobile-install-hint">{labels.installAppHintIos}</p>
                )}
              </div>
            )}

            {mainOrigin ? (
              <a
                href={siteLink('/?chat=open')}
                className="st-pill-btn is-light is-full"
                onClick={() => setDrawerOpen(false)}
              >
                {accountCopy.messagesBtn} 💬
              </a>
            ) : (
              <button
                type="button"
                className="st-pill-btn is-light is-full"
                onClick={() => openMessagingCenter(null)}
              >
                {accountCopy.messagesBtn}
                {unreadMsgCount > 0 ? ` (${unreadMsgCount})` : ''} 💬
              </button>
            )}

            {onCartOpen && (
              <button
                type="button"
                className="st-pill-btn is-light is-full"
                onClick={() => {
                  setDrawerOpen(false);
                  onCartOpen();
                }}
              >
                {labels.cart} ({cartCount})
              </button>
            )}

            {mainOrigin ? (
              <a
                href={siteLink('/hesabim')}
                className="st-pill-btn is-ember is-full"
                onClick={() => setDrawerOpen(false)}
              >
                {accountCopy.account} →
              </a>
            ) : accountSummary?.authenticated ? (
              <div className="st-mobile-account-box">
                <button
                  type="button"
                  className="st-pill-btn is-ember is-full st-mobile-account-trigger"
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

                {mobileAccountOpen && (
                  <div className="st-mobile-account-submenu">
                    <Link
                      href="/hesabim"
                      prefetch={false}
                      className="st-account-drop-item"
                      onClick={() => setDrawerOpen(false)}
                    >
                      <span>{accountCopy.viewProfile}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    {unreadCount > 0 && (
                      <Link
                        href="/hesabim?tab=orders"
                        prefetch={false}
                        className="st-account-drop-item"
                        onClick={() => {
                          void handleMarkNotificationsRead();
                          setDrawerOpen(false);
                        }}
                      >
                        <span>{accountCopy.notificationsTitle} ({unreadCount})</span>
                        <span aria-hidden="true">🔔</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleAccountLogout()}
                      disabled={loggingOut}
                      className="st-account-drop-item is-danger"
                    >
                      <span>{loggingOut ? accountCopy.loggingOut : accountCopy.logout}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                prefetch={false}
                className="st-pill-btn is-ember is-full"
                onClick={() => setDrawerOpen(false)}
              >
                {accountCopy.loginBtn} →
              </Link>
            )}

            <a
              href={ITEMSATIS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="st-pill-btn is-itemsatis is-full"
            >
              <Image
                src="/assets/itemsatis-icon.png"
                alt="İtemsatış"
                width={16}
                height={16}
                sizes="16px"
                style={{ borderRadius: '4px', objectFit: 'contain' }}
              />
              <span>{labels.itemsatis} ↗</span>
            </a>
          </div>
        </div>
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
