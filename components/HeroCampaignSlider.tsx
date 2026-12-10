'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import catalogStats from '@/lib/catalog-stats.json';
import { useI18n } from '@/components/I18nProvider';
import type { Locale } from '@/lib/i18n';

const ITEMSATIS_URL = 'https://www.itemsatis.com/p/saintstudio';
const GTAVI_RENTAL_URL =
  'https://www.itemsatis.com/gta-6/gta-vi-ultimate-edition-playstation-48-saat-6103139.html';

const AUTO_ADVANCE_MS = 6500;

interface WelcomeStageCopy {
  kicker: string;
  h1Primary: string;
  h1Muted: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
  metrics: { value: string; label: string; accent?: boolean }[];
  ariaLabel: string;
  prevAria: string;
  nextAria: string;
  slide1: {
    tabLabel: string;
    badgePrimary: string;
    badgeSecondary: string;
    title: string;
    subtitle: string;
    priceValue: string;
    priceNoteTop: string;
    priceNoteBottom: string;
    primaryCta: string;
    secondaryCta: string;
  };
  slide2: {
    tabLabel: string;
    badgePrimary: string;
    badgeSecondary: string;
    title: string;
    subtitle: string;
    unitLabel: string;
    unitPrice: string;
    bulkLabel: string;
    bulkPrice: string;
    bulkBadge: string;
    primaryCta: string;
    secondaryCta: string;
  };
}

const TOTAL_FORMATTED_TR = `${catalogStats.total.toLocaleString('tr-TR')}+`;
const TOTAL_FORMATTED_EN = `${catalogStats.total.toLocaleString('en-US')}+`;
const TOTAL_FORMATTED_RU = `${catalogStats.total.toLocaleString('ru-RU')}+`;
const TOTAL_FORMATTED_FR = `${catalogStats.total.toLocaleString('fr-FR')}+`;

const WELCOME_COPY: Record<Locale, WelcomeStageCopy> = {
  tr: {
    kicker: 'RESTRICTED STUDIO // KURUMSAL FİVEM & GTA VI ALTYAPISI',
    h1Primary: 'Kurumsal FiveM Altyapısı',
    h1Muted: 've Açık Kaynak Ekosistemi',
    lead: '6.446+ doğrulanmış açık kaynak Script, MLO ve Araç Paketi; sıfır şifreleme politikası, sabit fiyatlandırma ve İtemsatış 3D güvencesiyle.',
    primaryCta: 'Kataloğu İncele',
    secondaryCta: 'İtemsatış Mağazası',
    metrics: [
      { value: TOTAL_FORMATTED_TR, label: 'Açık Kaynak Paket' },
      { value: '%0', label: 'Escrow Kilidi', accent: true },
      { value: '100₺ / 50₺', label: 'Tekil / 15+ Toplu' },
    ],
    ariaLabel: 'Öne çıkan kampanyalar',
    prevAria: 'Önceki slayt',
    nextAria: 'Sonraki slayt',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      badgePrimary: 'GTA VI · PLAYSTATION 5',
      badgeSecondary: '48 SAAT KİRALAMA',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'PlayStation 48 Saat Dijital Erişim · Orijinal Lisanslı Hesap',
      priceValue: '499 TL',
      priceNoteTop: '48 Saat Teknik Erişim Garantisi',
      priceNoteBottom: 'İtemsatış #6103139 · Çevrimdışı Kullanım',
      primaryCta: 'Detayları İncele',
      secondaryCta: 'Satın Al',
    },
    slide2: {
      tabLabel: 'FiveM 6.400+ · 100₺ / 50₺',
      badgePrimary: 'FİVEM 6.400+ KAMPANYA',
      badgeSecondary: '%0 ESCROW · AÇIK KAYNAK',
      title: 'FiveM 6.400+ Kampanya!',
      subtitle: 'Script, MLO, Araç Paketleri ve EUP arşivinde şeffaf sabit fiyat',
      unitLabel: 'ADET FİYATI',
      unitPrice: '100 TL',
      bulkLabel: 'TOPLU ALIMDA (15+)',
      bulkPrice: '50 TL',
      bulkBadge: '%50 İNDİRİM',
      primaryCta: 'Kataloğu Keşfet',
      secondaryCta: 'Öne Çıkanlar',
    },
  },
  en: {
    kicker: 'RESTRICTED STUDIO // ENTERPRISE FIVEM & GTA VI STACK',
    h1Primary: 'Enterprise FiveM Architecture',
    h1Muted: '& Open-Source Ecosystem',
    lead: '6,446+ verified open-source Scripts, MLO interiors, and Vehicle fleets backed by zero escrow locks, flat pricing, and İtemsatış 3D Secure.',
    primaryCta: 'Explore Catalog',
    secondaryCta: 'İtemsatış Store',
    metrics: [
      { value: TOTAL_FORMATTED_EN, label: 'Open-Source Assets' },
      { value: '0%', label: 'Escrow Locks', accent: true },
      { value: '100₺ / 50₺', label: 'Single / 15+ Bulk' },
    ],
    ariaLabel: 'Featured campaigns',
    prevAria: 'Previous slide',
    nextAria: 'Next slide',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      badgePrimary: 'GTA VI · PLAYSTATION 5',
      badgeSecondary: '48-HOUR RENTAL',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'PlayStation 48-Hour Digital Access · Official Licensed Account',
      priceValue: '499 TL',
      priceNoteTop: '48-Hour Technical Access Guarantee',
      priceNoteBottom: 'İtemsatış #6103139 · Offline Play',
      primaryCta: 'View Details',
      secondaryCta: 'Buy Now',
    },
    slide2: {
      tabLabel: 'FiveM 6,400+ · 100₺ / 50₺',
      badgePrimary: 'FIVEM 6,400+ CAMPAIGN',
      badgeSecondary: '0% ESCROW · OPEN SOURCE',
      title: 'FiveM 6,400+ Campaign!',
      subtitle: 'Flat pricing across Scripts, MLOs, Vehicle Fleets & EUP packs',
      unitLabel: 'SINGLE ITEM',
      unitPrice: '100 TL',
      bulkLabel: 'BULK ORDER (15+)',
      bulkPrice: '50 TL',
      bulkBadge: '50% OFF',
      primaryCta: 'Explore Catalog',
      secondaryCta: 'Featured Picks',
    },
  },
  ru: {
    kicker: 'RESTRICTED STUDIO // КОРПОРАТИВНАЯ ИНФРАСТРУКТУРА FIVEM',
    h1Primary: 'Инфраструктура FiveM',
    h1Muted: 'и открытая экосистема',
    lead: 'Более 6 446 проверенных модулей с открытым исходным кодом без escrow-блокировок, с единой ценой и защитой сделки через İtemsatış.',
    primaryCta: 'Открыть каталог',
    secondaryCta: 'Магазин İtemsatış',
    metrics: [
      { value: TOTAL_FORMATTED_RU, label: 'Открытых пакетов' },
      { value: '0%', label: 'Escrow-защит', accent: true },
      { value: '100₺ / 50₺', label: 'Штучно / от 15' },
    ],
    ariaLabel: 'Избранные акции',
    prevAria: 'Предыдущий слайд',
    nextAria: 'Следующий слайд',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      badgePrimary: 'GTA VI · PLAYSTATION 5',
      badgeSecondary: 'АРЕНДА 48 ЧАСОВ',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Цифровой доступ PlayStation на 48 часов · Лицензионный аккаунт',
      priceValue: '499 TL',
      priceNoteTop: 'Гарантия доступа 48 часов',
      priceNoteBottom: 'İtemsatış #6103139 · Офлайн режим',
      primaryCta: 'Подробнее',
      secondaryCta: 'Купить',
    },
    slide2: {
      tabLabel: 'FiveM 6 400+ · 100₺ / 50₺',
      badgePrimary: 'АКЦИЯ FIVEM 6 400+',
      badgeSecondary: 'БЕЗ ESCROW · OPEN SOURCE',
      title: 'FiveM 6 400+ Акция!',
      subtitle: 'Скрипты, MLO, автопарки и EUP по единой фиксированной цене',
      unitLabel: 'ЗА ШТУКУ',
      unitPrice: '100 TL',
      bulkLabel: 'ОПТОМ (ОТ 15 ШТ.)',
      bulkPrice: '50 TL',
      bulkBadge: '-50%',
      primaryCta: 'Открыть каталог',
      secondaryCta: 'Избранное',
    },
  },
  fr: {
    kicker: 'RESTRICTED STUDIO // INFRASTRUCTURE FIVEM & GTA VI',
    h1Primary: 'Infrastructure FiveM',
    h1Muted: '& Écosystème Open-Source',
    lead: 'Plus de 6 446 scripts, MLO et véhicules open-source vérifiés sans verrou escrow, à tarif fixe et sous garantie İtemsatış.',
    primaryCta: 'Explorer le catalogue',
    secondaryCta: 'Boutique İtemsatış',
    metrics: [
      { value: TOTAL_FORMATTED_FR, label: 'Ressources Open' },
      { value: '0%', label: 'Verrou Escrow', accent: true },
      { value: '100₺ / 50₺', label: 'Unité / Lot 15+' },
    ],
    ariaLabel: 'Campagnes mises en avant',
    prevAria: 'Diapositive précédente',
    nextAria: 'Diapositive suivante',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      badgePrimary: 'GTA VI · PLAYSTATION 5',
      badgeSecondary: 'LOCATION 48H',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Accès numérique PlayStation 48h · Compte officiel sous licence',
      priceValue: '499 TL',
      priceNoteTop: 'Garantie d’accès technique 48h',
      priceNoteBottom: 'İtemsatış #6103139 · Mode hors-ligne',
      primaryCta: 'Voir les détails',
      secondaryCta: 'Acheter',
    },
    slide2: {
      tabLabel: 'FiveM 6 400+ · 100₺ / 50₺',
      badgePrimary: 'CAMPAGNE FIVEM 6 400+',
      badgeSecondary: '0% ESCROW · OPEN SOURCE',
      title: 'FiveM 6 400+ Campagne !',
      subtitle: 'Tarif fixe transparent sur les Scripts, MLO, Véhicules et EUP',
      unitLabel: 'À L’UNITÉ',
      unitPrice: '100 TL',
      bulkLabel: 'EN LOT (15+)',
      bulkPrice: '50 TL',
      bulkBadge: '-50%',
      primaryCta: 'Explorer le catalogue',
      secondaryCta: 'En vedette',
    },
  },
};

export default function HeroCampaignSlider() {
  const { locale } = useI18n();
  const copy = WELCOME_COPY[locale] || WELCOME_COPY.tr;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const slideCount = 2;

  const goTo = useCallback((idx: number) => {
    setActiveIndex(((idx % slideCount) + slideCount) % slideCount);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, []);

  useEffect(() => {
    if (paused || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveIndex((prev) => (prev + 1) % slideCount);
      }
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(id);
  }, [paused, activeIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartX.current = t.clientX;
    touchStartY.current = t.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartX.current;
    const dy = t.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <div className="rs-welcome">
      {/* Corporate Editorial Masthead */}
      <div className="rs-welcome-head">
        <div className="rs-welcome-copy">
          <div className="rs-welcome-kicker">
            <span className="rs-welcome-pip" aria-hidden="true" />
            <span>{copy.kicker}</span>
          </div>

          <h1 className="rs-welcome-h1">
            <span>{copy.h1Primary}</span>
            <span className="rs-welcome-h1-muted">{copy.h1Muted}</span>
          </h1>

          <p className="rs-welcome-lead">{copy.lead}</p>
        </div>

        <div className="rs-welcome-side">
          <div className="rs-welcome-actions">
            <Link href="/katalog" className="st-pill-btn is-light is-sm">
              <span>{copy.primaryCta}</span>
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href={ITEMSATIS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="st-pill-btn is-outline is-sm"
            >
              <span>{copy.secondaryCta}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="rs-welcome-metrics">
            {copy.metrics.map((metric) => (
              <div key={metric.label} className="rs-welcome-metric">
                <strong className={metric.accent ? 'is-accent' : ''}>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Architectural Framed Widescreen Showcase Carousel */}
      <div
        className={`rs-stage ${activeIndex === 0 ? 'is-vice' : 'is-crimson'}`}
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.ariaLabel}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onKeyDown={handleKeyDown}
      >
        {/* Integrated Top Control Rail */}
        <div className="rs-stage-bar">
          <div className="rs-stage-tabs" role="tablist" aria-label={copy.ariaLabel}>
            <button
              type="button"
              role="tab"
              aria-selected={activeIndex === 0}
              onClick={() => goTo(0)}
              className={`rs-stage-tab is-vice ${activeIndex === 0 ? 'is-active' : ''}`}
            >
              <span className="rs-stage-tab-num">01</span>
              <span className="rs-stage-tab-label">{copy.slide1.tabLabel}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeIndex === 1}
              onClick={() => goTo(1)}
              className={`rs-stage-tab is-crimson ${activeIndex === 1 ? 'is-active' : ''}`}
            >
              <span className="rs-stage-tab-num">02</span>
              <span className="rs-stage-tab-label">{copy.slide2.tabLabel}</span>
            </button>
          </div>

          <div className="rs-stage-controls">
            <span className="rs-stage-counter" aria-live="polite">
              {String(activeIndex + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={goPrev}
              className="rs-stage-nav-btn"
              aria-label={copy.prevAria}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goNext}
              className="rs-stage-nav-btn"
              aria-label={copy.nextAria}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>

        {/* Slides Viewport */}
        <div
          className="rs-stage-viewport"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="rs-stage-track"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {/* SLIDE 1: GTA VI — 499 TL (Vice City Palette + Official Rockstar Artwork) */}
            <article className="rs-stage-slide is-gtavi" aria-hidden={activeIndex !== 0}>
              <div className="rs-stage-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/gtavi-rockstar-banner.jpg"
                  alt="GTA VI Ultimate Edition PlayStation 48 Saat — 499 TL"
                  className="rs-stage-img is-gtavi-img"
                  loading="eager"
                  decoding="async"
                />
                <div className="rs-stage-scrim is-vice-scrim" aria-hidden="true" />
                <span className="rs-stage-stamp is-vice-stamp" aria-hidden="true">
                  VI
                </span>
              </div>

              <div className="rs-stage-content">
                <div className="rs-stage-tags">
                  <span className="rs-stage-tag is-vice">{copy.slide1.badgePrimary}</span>
                  <span className="rs-stage-tag is-vice-muted">{copy.slide1.badgeSecondary}</span>
                </div>

                <h2 className="rs-stage-title is-vice-title">{copy.slide1.title}</h2>
                <p className="rs-stage-sub">{copy.slide1.subtitle}</p>

                <div className="rs-stage-ledger is-vice-ledger">
                  <strong className="rs-stage-price-vice">{copy.slide1.priceValue}</strong>
                  <span className="rs-stage-ledger-sep" aria-hidden="true" />
                  <div className="rs-stage-ledger-meta">
                    <strong>{copy.slide1.priceNoteTop}</strong>
                    <span>{copy.slide1.priceNoteBottom}</span>
                  </div>
                </div>

                <div className="rs-stage-actions">
                  <Link
                    href="/GTAVI"
                    tabIndex={activeIndex === 0 ? 0 : -1}
                    className="rs-stage-cta is-vice-primary"
                  >
                    <span>{copy.slide1.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <a
                    href={GTAVI_RENTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={activeIndex === 0 ? 0 : -1}
                    className="rs-stage-cta is-vice-outline"
                  >
                    <span>{copy.slide1.secondaryCta}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>

            {/* SLIDE 2: FiveM 6.400+ Kampanya (Obsidian & Restricted Red Corporate Palette) */}
            <article className="rs-stage-slide is-fivem" aria-hidden={activeIndex !== 1}>
              <div className="rs-stage-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/fivem-campaign-banner.jpg"
                  alt="FiveM 6400+ Kampanya — Adet 100 TL, Toplu Alımda 50 TL"
                  className="rs-stage-img is-fivem-img"
                  loading="eager"
                  decoding="async"
                />
                <div className="rs-stage-scrim is-crimson-scrim" aria-hidden="true" />
                <span className="rs-stage-stamp is-crimson-stamp" aria-hidden="true">
                  6.400+
                </span>
              </div>

              <div className="rs-stage-content">
                <div className="rs-stage-tags">
                  <span className="rs-stage-tag is-crimson">{copy.slide2.badgePrimary}</span>
                  <span className="rs-stage-tag is-neutral">{copy.slide2.badgeSecondary}</span>
                </div>

                <h2 className="rs-stage-title">{copy.slide2.title}</h2>
                <p className="rs-stage-sub">{copy.slide2.subtitle}</p>

                <div className="rs-stage-dual-ledger">
                  <div className="rs-stage-tier">
                    <span className="rs-stage-tier-lbl">{copy.slide2.unitLabel}</span>
                    <strong className="rs-stage-tier-val">{copy.slide2.unitPrice}</strong>
                  </div>

                  <div className="rs-stage-tier is-highlight">
                    <div className="rs-stage-tier-head">
                      <span className="rs-stage-tier-lbl">{copy.slide2.bulkLabel}</span>
                      <span className="rs-stage-tier-off">{copy.slide2.bulkBadge}</span>
                    </div>
                    <strong className="rs-stage-tier-val">{copy.slide2.bulkPrice}</strong>
                  </div>
                </div>

                <div className="rs-stage-actions">
                  <Link
                    href="/katalog"
                    tabIndex={activeIndex === 1 ? 0 : -1}
                    className="st-pill-btn is-light is-sm"
                  >
                    <span>{copy.slide2.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/katalog?view=featured"
                    tabIndex={activeIndex === 1 ? 0 : -1}
                    className="st-pill-btn is-outline is-sm"
                  >
                    <span>{copy.slide2.secondaryCta}</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Bottom Progress Rail */}
        <div className="rs-stage-progress" aria-hidden="true">
          <span
            className={`rs-stage-progress-fill ${activeIndex === 0 ? 'is-vice' : 'is-crimson'}`}
            style={{ transform: `scaleX(${(activeIndex + 1) / slideCount})` }}
          />
        </div>
      </div>
    </div>
  );
}
