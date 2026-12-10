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

interface WelcomeMinimalCopy {
  eyebrow: string;
  h1Primary: string;
  h1Muted: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
  facts: string[];
  ariaLabel: string;
  prevAria: string;
  nextAria: string;
  slide1: {
    tabLabel: string;
    eyebrow: string;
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
    eyebrow: string;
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

const TOTAL_TR = `${catalogStats.total.toLocaleString('tr-TR')}+`;
const TOTAL_EN = `${catalogStats.total.toLocaleString('en-US')}+`;
const TOTAL_RU = `${catalogStats.total.toLocaleString('ru-RU')}+`;
const TOTAL_FR = `${catalogStats.total.toLocaleString('fr-FR')}+`;

const WELCOME_COPY: Record<Locale, WelcomeMinimalCopy> = {
  tr: {
    eyebrow: 'Restricted Studio · FiveM & GTA VI',
    h1Primary: 'FiveM Altyapısında',
    h1Muted: 'Sade, Açık Kaynak Standart',
    lead: '6.446+ açık kaynak Script, MLO ve Araç Paketi. Sıfır şifreleme, şeffaf sabit fiyat ve İtemsatış 3D güvencesi.',
    primaryCta: 'Kataloğu Keşfet',
    secondaryCta: 'İtemsatış Mağazası',
    facts: [`${TOTAL_TR} Açık Kaynak Paket`, '%0 Escrow', '100₺ Sabit · 15+ Alımda 50₺'],
    ariaLabel: 'Öne çıkan kampanyalar',
    prevAria: 'Önceki slayt',
    nextAria: 'Sonraki slayt',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      eyebrow: 'GTA VI · PlayStation 5 · 48 Saat',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Orijinal lisanslı hesapla 48 saat kesintisiz çevrimdışı konsol erişimi.',
      priceValue: '499 TL',
      priceNoteTop: '48 Saat Teknik Erişim Garantisi',
      priceNoteBottom: 'İtemsatış #6103139 · Anında Teslimat',
      primaryCta: 'Detayları İncele',
      secondaryCta: 'Satın Al',
    },
    slide2: {
      tabLabel: 'FiveM 6.400+ · 100₺ / 50₺',
      eyebrow: 'FiveM 6.400+ Kampanya · %0 Escrow',
      title: 'FiveM 6.400+ Kampanya',
      subtitle: 'Script, MLO, Araç Paketleri ve EUP arşivinde şeffaf tek fiyat politikası.',
      unitLabel: 'Adet Fiyatı',
      unitPrice: '100 TL',
      bulkLabel: '15+ Toplu Alım',
      bulkPrice: '50 TL',
      bulkBadge: '%50',
      primaryCta: 'Kataloğu Aç',
      secondaryCta: 'Öne Çıkanlar',
    },
  },
  en: {
    eyebrow: 'Restricted Studio · FiveM & GTA VI',
    h1Primary: 'Open-Source FiveM',
    h1Muted: 'Engineered for Clarity',
    lead: '6,446+ verified open-source Scripts, MLO interiors, and Vehicle fleets. Zero escrow locks, flat pricing, and İtemsatış 3D Secure.',
    primaryCta: 'Explore Catalog',
    secondaryCta: 'İtemsatış Store',
    facts: [`${TOTAL_EN} Open-Source Assets`, '0% Escrow', '100₺ Flat · 50₺ at 15+'],
    ariaLabel: 'Featured campaigns',
    prevAria: 'Previous slide',
    nextAria: 'Next slide',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      eyebrow: 'GTA VI · PlayStation 5 · 48 Hours',
      title: 'GTA VI Ultimate Edition',
      subtitle: '48-hour licensed PlayStation offline console access via İtemsatış.',
      priceValue: '499 TL',
      priceNoteTop: '48-Hour Technical Access Guarantee',
      priceNoteBottom: 'İtemsatış #6103139 · Instant Delivery',
      primaryCta: 'View Details',
      secondaryCta: 'Buy Now',
    },
    slide2: {
      tabLabel: 'FiveM 6,400+ · 100₺ / 50₺',
      eyebrow: 'FiveM 6,400+ Campaign · 0% Escrow',
      title: 'FiveM 6,400+ Campaign',
      subtitle: 'Transparent flat pricing across Scripts, MLOs, Vehicle Packs & EUP.',
      unitLabel: 'Single Item',
      unitPrice: '100 TL',
      bulkLabel: '15+ Bulk Order',
      bulkPrice: '50 TL',
      bulkBadge: '-50%',
      primaryCta: 'Open Catalog',
      secondaryCta: 'Featured Picks',
    },
  },
  ru: {
    eyebrow: 'Restricted Studio · FiveM & GTA VI',
    h1Primary: 'Инфраструктура FiveM',
    h1Muted: 'Открытый стандарт',
    lead: 'Более 6 446 модулей с открытым исходным кодом. Без escrow-блокировок, с единой ценой и защитой сделки İtemsatış.',
    primaryCta: 'Открыть каталог',
    secondaryCta: 'Магазин İtemsatış',
    facts: [`${TOTAL_RU} Открытых пакетов`, '0% Escrow', '100₺ · 50₺ от 15 шт.'],
    ariaLabel: 'Избранные акции',
    prevAria: 'Предыдущий слайд',
    nextAria: 'Следующий слайд',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      eyebrow: 'GTA VI · PlayStation 5 · 48 часов',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Лицензионный офлайн-доступ PlayStation на 48 часов через İtemsatış.',
      priceValue: '499 TL',
      priceNoteTop: 'Гарантия доступа 48 часов',
      priceNoteBottom: 'İtemsatış #6103139 · Офлайн режим',
      primaryCta: 'Подробнее',
      secondaryCta: 'Купить',
    },
    slide2: {
      tabLabel: 'FiveM 6 400+ · 100₺ / 50₺',
      eyebrow: 'Акция FiveM 6 400+ · 0% Escrow',
      title: 'FiveM 6 400+ Акция',
      subtitle: 'Скрипты, MLO, автопарки и EUP по единой фиксированной цене.',
      unitLabel: 'За штуку',
      unitPrice: '100 TL',
      bulkLabel: 'Оптом (15+)',
      bulkPrice: '50 TL',
      bulkBadge: '-50%',
      primaryCta: 'Открыть каталог',
      secondaryCta: 'Избранное',
    },
  },
  fr: {
    eyebrow: 'Restricted Studio · FiveM & GTA VI',
    h1Primary: 'Infrastructure FiveM',
    h1Muted: 'Standard Open-Source',
    lead: 'Plus de 6 446 scripts, MLO et véhicules open-source vérifiés. Zéro verrou escrow, tarif fixe et garantie İtemsatış.',
    primaryCta: 'Explorer le catalogue',
    secondaryCta: 'Boutique İtemsatış',
    facts: [`${TOTAL_FR} Ressources Open`, '0% Escrow', '100₺ · 50₺ dès 15'],
    ariaLabel: 'Campagnes mises en avant',
    prevAria: 'Diapositive précédente',
    nextAria: 'Diapositive suivante',
    slide1: {
      tabLabel: 'GTA VI · 499 TL',
      eyebrow: 'GTA VI · PlayStation 5 · 48h',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Accès console hors-ligne PlayStation 48h sur compte officiel sous licence.',
      priceValue: '499 TL',
      priceNoteTop: 'Garantie d’accès technique 48h',
      priceNoteBottom: 'İtemsatış #6103139 · Livraison rapide',
      primaryCta: 'Voir les détails',
      secondaryCta: 'Acheter',
    },
    slide2: {
      tabLabel: 'FiveM 6 400+ · 100₺ / 50₺',
      eyebrow: 'Campagne FiveM 6 400+ · 0% Escrow',
      title: 'Campagne FiveM 6 400+',
      subtitle: 'Tarif fixe transparent sur les Scripts, MLO, Véhicules et EUP.',
      unitLabel: 'À l’unité',
      unitPrice: '100 TL',
      bulkLabel: 'En lot (15+)',
      bulkPrice: '50 TL',
      bulkBadge: '-50%',
      primaryCta: 'Ouvrir le catalogue',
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
      {/* Centered Minimalist Editorial Hero */}
      <div className="rs-welcome-hero">
        <div className="rs-welcome-eyebrow">
          <span className="rs-welcome-dot" aria-hidden="true" />
          <span>{copy.eyebrow}</span>
        </div>

        <h1 className="rs-welcome-h1">
          <span>{copy.h1Primary}</span>
          <span className="rs-welcome-h1-muted">{copy.h1Muted}</span>
        </h1>

        <p className="rs-welcome-lead">{copy.lead}</p>

        <div className="rs-welcome-actions">
          <Link href="/katalog" className="rs-btn-pill is-white">
            <span>{copy.primaryCta}</span>
            <span aria-hidden="true">→</span>
          </Link>
          <a
            href={ITEMSATIS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rs-btn-pill is-ghost"
          >
            <span>{copy.secondaryCta}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="rs-welcome-facts" aria-label={copy.eyebrow}>
          {copy.facts.map((fact, idx) => (
            <React.Fragment key={fact}>
              {idx > 0 && <span className="rs-welcome-fact-sep" aria-hidden="true">·</span>}
              <span>{fact}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Seamless Soft-Rounded Cinematic Showcase */}
      <div
        className="rs-showcase-wrap"
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.ariaLabel}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onKeyDown={handleKeyDown}
      >
        <div
          className={`rs-stage ${activeIndex === 0 ? 'is-vice' : 'is-crimson'}`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="rs-stage-track"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {/* SLIDE 1: GTA VI — 499 TL (Vice City Editorial Palette + Official Artwork) */}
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
              </div>

              <div className="rs-stage-content">
                <span className="rs-stage-eyebrow is-vice">{copy.slide1.eyebrow}</span>
                <h2 className="rs-stage-title is-vice-title">{copy.slide1.title}</h2>
                <p className="rs-stage-sub">{copy.slide1.subtitle}</p>

                <div className="rs-stage-price-row">
                  <strong className="rs-stage-price-vice">{copy.slide1.priceValue}</strong>
                  <span className="rs-stage-price-sep is-vice" aria-hidden="true" />
                  <div className="rs-stage-price-note">
                    <strong>{copy.slide1.priceNoteTop}</strong>
                    <span>{copy.slide1.priceNoteBottom}</span>
                  </div>
                </div>

                <div className="rs-stage-actions">
                  <Link
                    href="/GTAVI"
                    tabIndex={activeIndex === 0 ? 0 : -1}
                    className="rs-btn-pill is-vice"
                  >
                    <span>{copy.slide1.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <a
                    href={GTAVI_RENTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={activeIndex === 0 ? 0 : -1}
                    className="rs-btn-pill is-vice-ghost"
                  >
                    <span>{copy.slide1.secondaryCta}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>

            {/* SLIDE 2: FiveM 6.400+ Kampanya — 100 TL / 50 TL (Obsidian & Restricted Red) */}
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
              </div>

              <div className="rs-stage-content">
                <span className="rs-stage-eyebrow is-crimson">{copy.slide2.eyebrow}</span>
                <h2 className="rs-stage-title">{copy.slide2.title}</h2>
                <p className="rs-stage-sub">{copy.slide2.subtitle}</p>

                <div className="rs-stage-price-row is-dual">
                  <div className="rs-stage-tier">
                    <span className="rs-stage-tier-lbl">{copy.slide2.unitLabel}</span>
                    <strong className="rs-stage-tier-val">{copy.slide2.unitPrice}</strong>
                  </div>

                  <span className="rs-stage-price-sep" aria-hidden="true" />

                  <div className="rs-stage-tier">
                    <span className="rs-stage-tier-lbl">
                      {copy.slide2.bulkLabel}
                      <em className="rs-stage-tier-off">{copy.slide2.bulkBadge}</em>
                    </span>
                    <strong className="rs-stage-tier-val is-accent">{copy.slide2.bulkPrice}</strong>
                  </div>
                </div>

                <div className="rs-stage-actions">
                  <Link
                    href="/katalog"
                    tabIndex={activeIndex === 1 ? 0 : -1}
                    className="rs-btn-pill is-white"
                  >
                    <span>{copy.slide2.primaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/katalog?view=featured"
                    tabIndex={activeIndex === 1 ? 0 : -1}
                    className="rs-btn-pill is-ghost"
                  >
                    <span>{copy.slide2.secondaryCta}</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Minimalist Floating Bottom Switcher */}
        <div className="rs-stage-dock">
          <button
            type="button"
            onClick={goPrev}
            className="rs-stage-circle-btn"
            aria-label={copy.prevAria}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="rs-stage-pill-tabs" role="tablist" aria-label={copy.ariaLabel}>
            <button
              type="button"
              role="tab"
              aria-selected={activeIndex === 0}
              onClick={() => goTo(0)}
              className={`rs-stage-pill-tab is-vice ${activeIndex === 0 ? 'is-active' : ''}`}
            >
              <span className="rs-stage-pill-dot" aria-hidden="true" />
              <span>{copy.slide1.tabLabel}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeIndex === 1}
              onClick={() => goTo(1)}
              className={`rs-stage-pill-tab is-crimson ${activeIndex === 1 ? 'is-active' : ''}`}
            >
              <span className="rs-stage-pill-dot" aria-hidden="true" />
              <span>{copy.slide2.tabLabel}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={goNext}
            className="rs-stage-circle-btn"
            aria-label={copy.nextAria}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
