'use client';

import { useEffect, useRef } from 'react';

function emitCorporateConsoleBanner() {
  if (typeof window === 'undefined' || typeof console === 'undefined') return;

  const badgeStyle = [
    'background: #FF0000',
    'color: #FAFAFA',
    'font-family: "JetBrains Mono", ui-monospace, monospace',
    'font-size: 28px',
    'font-weight: 900',
    'letter-spacing: 0.16em',
    'padding: 10px 18px',
    'border-radius: 4px 0 0 4px',
    'border: 2px solid #FF0000',
  ].join(';');

  const titleStyle = [
    'background: #060608',
    'color: #FAFAFA',
    'font-family: "JetBrains Mono", ui-monospace, monospace',
    'font-size: 28px',
    'font-weight: 800',
    'letter-spacing: 0.14em',
    'padding: 10px 22px',
    'border-radius: 0 4px 4px 0',
    'border: 2px solid #FF0000',
    'border-left: none',
  ].join(';');

  const warnHeadStyle = [
    'background: #0E0E11',
    'color: #FF0000',
    'font-family: "JetBrains Mono", ui-monospace, monospace',
    'font-size: 13px',
    'font-weight: 800',
    'letter-spacing: 0.08em',
    'padding: 6px 12px',
    'border-left: 3px solid #FF0000',
    'border-radius: 2px',
  ].join(';');

  const bodyStyle = [
    'color: #FAFAFA',
    'font-family: system-ui, -apple-system, sans-serif',
    'font-size: 12.5px',
    'line-height: 1.65',
  ].join(';');

  const metaStyle = [
    'color: #A1A1AA',
    'font-family: "JetBrains Mono", ui-monospace, monospace',
    'font-size: 11px',
    'line-height: 1.6',
  ].join(';');

  console.log('%c R %c RESTRICTED STUDIO ', badgeStyle, titleStyle);
  console.log(
    '%c DUR / STOP — KURUMSAL GÜVENLİK VE TELİF HAKKI UYARISI ',
    warnHeadStyle
  );
  console.log(
    '%cBu tarayıcı konsolu yalnızca yetkili geliştiriciler içindir. Birisi size buraya kod yapıştırmanızı söylediyse bu bir kimlik avı (Self-XSS) girişimidir; oturumunuz ve hesap güvenliğiniz tehlikeye girebilir.',
    bodyStyle
  );
  console.log(
    '%c© 2026 Restricted Studio · Tüm hakları saklıdır.\nBu platformun yazılım mimarisi, marka kimliği, veritabanı şemaları ve dijital içerikleri fikri mülkiyet koruması altındadır. Yetkisiz kopyalama, otomatik veri kazıma (scraping), tersine mühendislik veya güvenlik testleri yasal yaptırıma tabidir.\n\nResmi Web: https://www.restrictedstudio.shop\nResmi Mağaza: https://www.itemsatis.com/p/saintstudio\nKurumsal İletişim: info@restrictedstudio.shop',
    metaStyle
  );
}

export default function ConsoleBranding() {
  const lastEmitRef = useRef<number>(0);

  useEffect(() => {
    const emitDebounced = () => {
      const now = Date.now();
      if (now - lastEmitRef.current < 1500) return;
      lastEmitRef.current = now;
      emitCorporateConsoleBanner();
    };

    // Emit once on page load so opening DevTools from menu or F12 always shows the banner immediately
    emitDebounced();

    // Non-blocking passive listener: never prevents or blocks DevTools, only prints fresh banner on F12 / DevTools shortcuts
    const onKeyDown = (e: KeyboardEvent) => {
      const key = (e.key || '').toUpperCase();
      const isF12 = key === 'F12' || e.keyCode === 123;
      const isDevToolsShortcut =
        (e.ctrlKey && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
        (e.metaKey && e.altKey && (key === 'I' || key === 'J' || key === 'C'));

      if (isF12 || isDevToolsShortcut) {
        window.setTimeout(emitDebounced, 60);
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return null;
}
