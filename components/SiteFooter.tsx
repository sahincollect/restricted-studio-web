'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useI18n } from '@/components/I18nProvider';
import { getLegalNavItems } from '@/lib/legal-docs';
import type { Locale } from '@/lib/i18n';

const ITEMSATIS_URL = 'https://www.itemsatis.com/p/saintstudio';

interface FooterCopy {
  tagline: string;
  explore: string;
  channels: string;
  legalCol: string;
  legal: string;
  disclaimer: string;
  nav: {
    home: string;
    catalog: string;
    about: string;
    status: string;
    contact: string;
  };
  portal: string;
  itemsatis: string;
}

const FOOTER_COPY: Record<Locale, FooterCopy> = {
  tr: {
    tagline:
      'Açık kaynak FiveM altyapıları, 6.446+ doğrulanmış modüler paket ve İtemsatış güvenceli dijital teslimat platformu.',
    explore: 'SAYFALAR',
    channels: 'RESMİ KANALLAR',
    legalCol: 'YASAL & POLİTİKALAR',
    legal: '© 2026 Restricted Studio. Tüm hakları saklıdır.',
    disclaimer:
      'FiveM® ve Rockstar Games® ile resmi bir bağlantısı yoktur; tüm yazılım paketleri bağımsız geliştirici stüdyosu tarafından sunulmaktadır.',
    nav: {
      home: 'Ana Sayfa',
      catalog: 'Katalog Arşivi',
      about: 'GTA VI Özel Seri',
      status: 'Sistem Durumu',
      contact: 'İletişim',
    },
    portal: 'Müşteri Portalı',
    itemsatis: 'İtemsatış Resmi Mağaza',
  },
  en: {
    tagline:
      'Open-source FiveM architectures, 6,446+ verified modules, and digital delivery backed exclusively by İtemsatış escrow.',
    explore: 'PAGES',
    channels: 'OFFICIAL CHANNELS',
    legalCol: 'LEGAL & POLICIES',
    legal: '© 2026 Restricted Studio. All rights reserved.',
    disclaimer:
      'Not affiliated with FiveM® or Rockstar Games®; all software packages are independently distributed.',
    nav: {
      home: 'Home',
      catalog: 'Catalog Archive',
      about: 'GTA VI Special Series',
      status: 'System Status',
      contact: 'Contact',
    },
    portal: 'Client Portal',
    itemsatis: 'İtemsatış Official Store',
  },
  ru: {
    tagline:
      'Инфраструктуры FiveM с открытым исходным кодом, более 6 446 модулей и безопасные заказы через İtemsatış.',
    explore: 'РАЗДЕЛЫ',
    channels: 'КАНАЛЫ СВЯЗИ',
    legalCol: 'ПРАВОВЫЕ ДОКУМЕНТЫ',
    legal: '© 2026 Restricted Studio. Все права защищены.',
    disclaimer:
      'Не связано с FiveM® или Rockstar Games®; все модули распространяются независимо.',
    nav: {
      home: 'Главная',
      catalog: 'Каталог',
      about: 'GTA VI Серия',
      status: 'Статус систем',
      contact: 'Контакты',
    },
    portal: 'Портал клиентов',
    itemsatis: 'Магазин İtemsatış',
  },
  fr: {
    tagline:
      'Architectures FiveM open-source, plus de 6 446 modules vérifiés et livraison sécurisée exclusivement via İtemsatış.',
    explore: 'PAGES',
    channels: 'CANAUX OFFICIELS',
    legalCol: 'MENTIONS & POLITIQUES',
    legal: '© 2026 Restricted Studio. Tous droits réservés.',
    disclaimer:
      'Sans affiliation officielle avec FiveM® ou Rockstar Games®; tous les scripts sont distribués de manière indépendante.',
    nav: {
      home: 'Accueil',
      catalog: 'Catalogue',
      about: 'Série GTA VI',
      status: 'Statut système',
      contact: 'Contact',
    },
    portal: 'Portail client',
    itemsatis: 'Boutique İtemsatış',
  },
};

export default function SiteFooter({ mainOrigin = '' }: { mainOrigin?: string }) {
  const { locale } = useI18n();
  const copy = FOOTER_COPY[locale] || FOOTER_COPY.tr;
  const legalItems = getLegalNavItems(locale);
  const siteLink = (path: string) => (mainOrigin ? `${mainOrigin}${path}` : path);

  const linkOrA = (href: string, label: string, isStatusRoute?: boolean) =>
    mainOrigin && !isStatusRoute ? (
      <a key={href} href={siteLink(href)} className="st-footer-link">
        {label}
      </a>
    ) : (
      <Link
        key={href}
        href={href}
        prefetch={href === '/hesabim' ? false : undefined}
        className="st-footer-link"
      >
        {label}
      </Link>
    );

  return (
    <footer className="st-footer">
      <div className="st-container st-footer-inner">
        <div className="st-footer-brand-col">
          <div className="st-footer-logo-row">
            <Image
              src="/assets/restricted-mark.png"
              alt="Restricted Studio"
              width={36}
              height={36}
              sizes="36px"
              className="st-brand-mark"
            />
            <span className="st-footer-brand-title">RESTRICTED STUDIO</span>
            <span className="st-brand-collab-x" aria-hidden="true">
              ×
            </span>
            <a
              href={ITEMSATIS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="st-brand-partner"
              title={copy.itemsatis}
              aria-label={copy.itemsatis}
            >
              <Image
                src="/assets/itemsatis-icon.png"
                alt=""
                width={16}
                height={16}
                sizes="16px"
                className="st-brand-partner-icon"
              />
              <span className="st-brand-partner-name">İTEMSATIŞ</span>
            </a>
          </div>
          <p className="st-footer-tagline">{copy.tagline}</p>
          <a href="mailto:info@restrictedstudio.shop" className="st-footer-mail">
            info@restrictedstudio.shop
          </a>
          <div className="st-footer-stamp-row">
            <Image
              src="/assets/restricted-logo-stamp.png"
              alt="Restricted Studio — Exclusive FiveM Content"
              width={480}
              height={123}
              sizes="236px"
              className="st-footer-stamp-img"
            />
          </div>
        </div>

        <div className="st-footer-col">
          <div className="st-footer-col-title">{copy.explore}</div>
          <div className="st-footer-links">
            {linkOrA('/', copy.nav.home)}
            {linkOrA('/katalog', copy.nav.catalog)}
            {linkOrA('/GTAVI', copy.nav.about)}
            {linkOrA('/status', copy.nav.status, true)}
            {linkOrA('/iletisim', copy.nav.contact)}
          </div>
        </div>

        <div className="st-footer-col">
          <div className="st-footer-col-title">{copy.channels}</div>
          <div className="st-footer-links">
            <a
              href={ITEMSATIS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="st-footer-link"
            >
              {copy.itemsatis} ↗
            </a>
            {linkOrA('/hesabim', copy.portal)}
            {linkOrA('/hizmetler/web-kurulum', locale === 'tr' ? 'Web Kurulum Hizmeti' : locale === 'ru' ? 'Создание сайта' : locale === 'fr' ? 'Création Web' : 'Website Setup')}
            {linkOrA('/hizmetler/discord-bot', locale === 'tr' ? 'Discord Bot Hizmetleri' : locale === 'ru' ? 'Discord-боты' : locale === 'fr' ? 'Bots Discord' : 'Discord Bots')}
          </div>
        </div>

        <div className="st-footer-col">
          <div className="st-footer-col-title">{copy.legalCol}</div>
          <div className="st-footer-links">
            {legalItems.map((item) => linkOrA(item.href, item.label))}
          </div>
        </div>
      </div>

      <div className="st-container st-footer-bottom">
        <span>{copy.legal}</span>
        <span className="st-footer-disclaimer">{copy.disclaimer}</span>
      </div>
    </footer>
  );
}
