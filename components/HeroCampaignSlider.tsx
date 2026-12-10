'use client';

import React, { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import catalogStats from '@/lib/catalog-stats.json';
import { useI18n } from '@/components/I18nProvider';
import type { Locale } from '@/lib/i18n';

const ITEMSATIS_URL = 'https://www.itemsatis.com/p/saintstudio';
const GTAVI_RENTAL_URL =
  'https://www.itemsatis.com/gta-6/gta-vi-ultimate-edition-playstation-48-saat-6103139.html';

const STORY_DURATION_MS = 6500;

interface WelcomeStoryCopy {
  eyebrow: string;
  h1Primary: string;
  h1Muted: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
  facts: { value: string; label: string; accent?: boolean }[];
  ariaLabel: string;
  prevAria: string;
  nextAria: string;
  pausedLabel: string;
  slide1: {
    storyLabel: string;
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
    storyLabel: string;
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

const WELCOME_COPY: Record<Locale, WelcomeStoryCopy> = {
  tr: {
    eyebrow: 'Restricted Studio · FiveM & GTA VI',
    h1Primary: 'FiveM Altyapısında',
    h1Muted: 'Sade, Açık Kaynak Standart',
    lead: '6.446+ doğrulanmış açık kaynak Script, MLO ve Araç Paketi. Sıfır şifreleme, şeffaf sabit fiyat ve İtemsatış 3D güvencesi.',
    primaryCta: 'Kataloğu Keşfet',
    secondaryCta: 'İtemsatış Mağazası',
    facts: [
      { value: TOTAL_TR, label: 'Açık Kaynak' },
      { value: '%0', label: 'Escrow Kilidi', accent: true },
      { value: '100₺ / 50₺', label: 'Sabit / 15+ Toplu' },
    ],
    ariaLabel: 'Öne çıkan kampanya hikayeleri',
    prevAria: 'Önceki hikaye',
    nextAria: 'Sonraki hikaye',
    pausedLabel: 'Duraklatıldı',
    slide1: {
      storyLabel: 'GTA VI · 499 TL',
      eyebrow: 'PlayStation 5 · 48 Saat',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Orijinal lisanslı hesapla 48 saat kesintisiz çevrimdışı konsol erişimi.',
      priceValue: '499 TL',
      priceNoteTop: '48 Saat Teknik Erişim Garantisi',
      priceNoteBottom: 'İtemsatış #6103139 · Anında Teslimat',
      primaryCta: 'Detayları İncele',
      secondaryCta: 'Satın Al',
    },
    slide2: {
      storyLabel: 'FiveM 6.400+ · 100₺ / 50₺',
      eyebrow: 'FiveM 6.400+ · %0 Escrow',
      title: 'FiveM 6.400+ Kampanya',
      subtitle: 'Script, MLO, Araç Paketleri ve EUP arşivinde şeffaf sabit fiyat politikası.',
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
    facts: [
      { value: TOTAL_EN, label: 'Open-Source' },
      { value: '0%', label: 'Escrow Locks', accent: true },
      { value: '100₺ / 50₺', label: 'Flat / 15+ Bulk' },
    ],
    ariaLabel: 'Featured campaign stories',
    prevAria: 'Previous story',
    nextAria: 'Next story',
    pausedLabel: 'Paused',
    slide1: {
      storyLabel: 'GTA VI · 499 TL',
      eyebrow: 'PlayStation 5 · 48 Hours',
      title: 'GTA VI Ultimate Edition',
      subtitle: '48-hour licensed PlayStation offline console access via İtemsatış.',
      priceValue: '499 TL',
      priceNoteTop: '48-Hour Technical Access Guarantee',
      priceNoteBottom: 'İtemsatış #6103139 · Instant Delivery',
      primaryCta: 'View Details',
      secondaryCta: 'Buy Now',
    },
    slide2: {
      storyLabel: 'FiveM 6,400+ · 100₺ / 50₺',
      eyebrow: 'FiveM 6,400+ · 0% Escrow',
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
    facts: [
      { value: TOTAL_RU, label: 'Открытый код' },
      { value: '0%', label: 'Escrow', accent: true },
      { value: '100₺ / 50₺', label: 'Шт. / от 15' },
    ],
    ariaLabel: 'Избранные истории акций',
    prevAria: 'Предыдущая история',
    nextAria: 'Следующая история',
    pausedLabel: 'Пауза',
    slide1: {
      storyLabel: 'GTA VI · 499 TL',
      eyebrow: 'PlayStation 5 · 48 часов',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Лицензионный офлайн-доступ PlayStation на 48 часов через İtemsatış.',
      priceValue: '499 TL',
      priceNoteTop: 'Гарантия доступа 48 часов',
      priceNoteBottom: 'İtemsatış #6103139 · Офлайн режим',
      primaryCta: 'Подробнее',
      secondaryCta: 'Купить',
    },
    slide2: {
      storyLabel: 'FiveM 6 400+ · 100₺ / 50₺',
      eyebrow: 'FiveM 6 400+ · 0% Escrow',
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
    facts: [
      { value: TOTAL_FR, label: 'Open-Source' },
      { value: '0%', label: 'Escrow', accent: true },
      { value: '100₺ / 50₺', label: 'Unité / 15+' },
    ],
    ariaLabel: 'Stories campagnes',
    prevAria: 'Story précédente',
    nextAria: 'Story suivante',
    pausedLabel: 'En pause',
    slide1: {
      storyLabel: 'GTA VI · 499 TL',
      eyebrow: 'PlayStation 5 · 48h',
      title: 'GTA VI Ultimate Edition',
      subtitle: 'Accès console hors-ligne PlayStation 48h sur compte officiel sous licence.',
      priceValue: '499 TL',
      priceNoteTop: 'Garantie d’accès technique 48h',
      priceNoteBottom: 'İtemsatış #6103139 · Livraison rapide',
      primaryCta: 'Voir les détails',
      secondaryCta: 'Acheter',
    },
    slide2: {
      storyLabel: 'FiveM 6 400+ · 100₺ / 50₺',
      eyebrow: 'FiveM 6 400+ · 0% Escrow',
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
  const [cycleTick, setCycleTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const slideCount = 2;

  const goTo = useCallback((idx: number) => {
    setActiveIndex(((idx % slideCount) + slideCount) % slideCount);
    setCycleTick((t) => t + 1);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
    setCycleTick((t) => t + 1);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
    setCycleTick((t) => t + 1);
  }, []);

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

  const storyLabels = [copy.slide1.storyLabel, copy.slide2.storyLabel];

  return (
    <div className="rs-welcome">
      {/* Left Column: Minimalist Editorial Hero */}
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

        <div className="rs-welcome-stats">
          {copy.facts.map((fact) => (
            <div key={fact.label} className="rs-welcome-stat">
              <strong className={fact.accent ? 'is-accent' : ''}>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Timed Story-Style Interactive Showcase Card */}
      <div
        className={`rs-story-card ${activeIndex === 0 ? 'is-vice' : 'is-crimson'} ${
          paused ? 'is-paused' : ''
        }`}
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.ariaLabel}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setPaused(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setPaused(false);
        }}
        onFocusCapture={(e) => {
          if ((e.target as HTMLElement)?.matches?.(':focus-visible')) {
            setPaused(true);
          }
        }}
        onBlurCapture={() => setPaused(false)}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Top Story Progress Bars (Instagram / Apple Story Rhythm) */}
        <div className="rs-story-chrome">
          <div className="rs-story-bars" role="tablist" aria-label={copy.ariaLabel}>
            {storyLabels.map((label, idx) => {
              const isCompleted = idx < activeIndex;
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => goTo(idx)}
                  className={`rs-story-seg ${isCurrent ? 'is-current' : ''} ${
                    idx === 0 ? 'is-vice' : 'is-crimson'
                  }`}
                >
                  <span className="rs-story-track-rail" aria-hidden="true">
                    <span
                      key={isCurrent ? `fill-${idx}-${cycleTick}` : `static-${idx}`}
                      className={`rs-story-fill ${
                        isCurrent ? 'is-running' : isCompleted ? 'is-done' : 'is-idle'
                      }`}
                      style={
                        isCurrent
                          ? { animationDuration: `${STORY_DURATION_MS}ms` }
                          : undefined
                      }
                      onAnimationEnd={isCurrent ? goNext : undefined}
                    />
                  </span>
                  <span className="rs-story-seg-label">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="rs-story-nav">
            {paused && <span className="rs-story-paused-pill">{copy.pausedLabel}</span>}
            <button
              type="button"
              onClick={goPrev}
              className="rs-story-arrow"
              aria-label={copy.prevAria}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goNext}
              className="rs-story-arrow"
              aria-label={copy.nextAria}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>

        {/* Story Slides Viewport */}
        <div className="rs-story-viewport">
          {/* STORY 1: GTA VI — 499 TL (Vice City Palette + Official Artwork) */}
          <article
            className={`rs-story-slide is-gtavi ${activeIndex === 0 ? 'is-active' : ''}`}
            aria-hidden={activeIndex !== 0}
          >
            <div className="rs-story-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/gtavi-rockstar-banner.jpg"
                alt="GTA VI Ultimate Edition PlayStation 48 Saat — 499 TL"
                className="rs-story-img is-gtavi-img"
                loading="eager"
                decoding="async"
              />
              <div className="rs-story-scrim is-vice-scrim" aria-hidden="true" />
            </div>

            <div className="rs-story-body">
              <span className="rs-story-pill is-vice">{copy.slide1.eyebrow}</span>
              <h2 className="rs-story-title is-vice-title">{copy.slide1.title}</h2>
              <p className="rs-story-sub">{copy.slide1.subtitle}</p>

              <div className="rs-story-price-row">
                <strong className="rs-story-price-vice">{copy.slide1.priceValue}</strong>
                <span className="rs-story-sep is-vice" aria-hidden="true" />
                <div className="rs-story-note">
                  <strong>{copy.slide1.priceNoteTop}</strong>
                  <span>{copy.slide1.priceNoteBottom}</span>
                </div>
              </div>

              <div className="rs-story-actions">
                <Link
                  href="/GTAVI"
                  tabIndex={activeIndex === 0 ? 0 : -1}
                  className="rs-btn-pill is-vice is-compact"
                >
                  <span>{copy.slide1.primaryCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <a
                  href={GTAVI_RENTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={activeIndex === 0 ? 0 : -1}
                  className="rs-btn-pill is-vice-ghost is-compact"
                >
                  <span>{copy.slide1.secondaryCta}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </article>

          {/* STORY 2: FiveM 6.400+ Kampanya — 100 TL / 50 TL */}
          <article
            className={`rs-story-slide is-fivem ${activeIndex === 1 ? 'is-active' : ''}`}
            aria-hidden={activeIndex !== 1}
          >
            <div className="rs-story-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/fivem-campaign-banner.jpg"
                alt="FiveM 6400+ Kampanya — Adet 100 TL, Toplu Alımda 50 TL"
                className="rs-story-img is-fivem-img"
                loading="eager"
                decoding="async"
              />
              <div className="rs-story-scrim is-crimson-scrim" aria-hidden="true" />
            </div>

            <div className="rs-story-body">
              <span className="rs-story-pill is-crimson">{copy.slide2.eyebrow}</span>
              <h2 className="rs-story-title">{copy.slide2.title}</h2>
              <p className="rs-story-sub">{copy.slide2.subtitle}</p>

              <div className="rs-story-price-row is-dual">
                <div className="rs-story-tier">
                  <span className="rs-story-tier-lbl">{copy.slide2.unitLabel}</span>
                  <strong className="rs-story-tier-val">{copy.slide2.unitPrice}</strong>
                </div>

                <span className="rs-story-sep" aria-hidden="true" />

                <div className="rs-story-tier">
                  <span className="rs-story-tier-lbl">
                    {copy.slide2.bulkLabel}
                    <em className="rs-story-off">{copy.slide2.bulkBadge}</em>
                  </span>
                  <strong className="rs-story-tier-val">{copy.slide2.bulkPrice}</strong>
                </div>
              </div>

              <div className="rs-story-actions">
                <Link
                  href="/katalog"
                  tabIndex={activeIndex === 1 ? 0 : -1}
                  className="rs-btn-pill is-white is-compact"
                >
                  <span>{copy.slide2.primaryCta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/katalog?view=featured"
                  tabIndex={activeIndex === 1 ? 0 : -1}
                  className="rs-btn-pill is-ghost is-compact"
                >
                  <span>{copy.slide2.secondaryCta}</span>
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
