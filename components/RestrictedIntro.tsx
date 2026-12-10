'use client';

import React, { useEffect, useState } from 'react';

const INTRO_STORAGE_KEY = 'rs_restricted_intro_ts_v2';
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

type IntroPhase = 'idle' | 'enter' | 'exit';

export default function RestrictedIntro() {
  const [phase, setPhase] = useState<IntroPhase>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let forcePreview = false;
    try {
      const params = new URLSearchParams(window.location.search);
      forcePreview = params.get('intro') === '1';
    } catch {
      forcePreview = false;
    }

    if (!forcePreview && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let shouldPlay = forcePreview;
    if (!forcePreview) {
      try {
        const rawTs = window.localStorage.getItem(INTRO_STORAGE_KEY);
        const lastTs = rawTs ? Number(rawTs) : 0;
        const now = Date.now();
        if (!Number.isFinite(lastTs) || lastTs <= 0 || now - lastTs >= SIX_HOURS_MS) {
          shouldPlay = true;
        }
      } catch {
        shouldPlay = true;
      }
    }

    if (!shouldPlay) return;

    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, String(Date.now()));
    } catch {
      // Safe fallback under restricted browser storage
    }

    setPhase('enter');

    const exitTimer = window.setTimeout(() => {
      setPhase('exit');
    }, 950);

    const doneTimer = window.setTimeout(() => {
      setPhase('idle');
    }, 1400);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'idle') return null;

  return (
    <div
      className={`rs-classified-intro ${phase === 'exit' ? 'is-exit' : 'is-enter'}`}
      role="presentation"
      aria-hidden="true"
      onClick={() => setPhase('idle')}
    >
      <div className="rs-classified-grid" />
      <div className="rs-classified-aura" />

      <div className="rs-classified-frame">
        <span className="rs-classified-corner tl" />
        <span className="rs-classified-corner tr" />
        <span className="rs-classified-corner bl" />
        <span className="rs-classified-corner br" />

        <div className="rs-classified-topbar">
          <span>
            <span className="rs-classified-dot" />
            CLASSIFICATION // R
          </span>
          <span>SYS-2026</span>
        </div>

        <div className="rs-classified-stamp-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/restricted-logo-stamp.png"
            alt="Restricted Studio"
            width={1200}
            height={295}
            className="rs-classified-stamp-img"
            loading="eager"
            decoding="sync"
          />
          <div className="rs-classified-scanline" />
        </div>

        <div className="rs-classified-foot">
          <span>OPEN-SOURCE ARCHITECTURE</span>
          <strong>RESTRICTED STUDIO</strong>
        </div>
      </div>
    </div>
  );
}
