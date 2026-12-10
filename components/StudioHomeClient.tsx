'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import catalogStats from '@/lib/catalog-stats.json';
import { useI18n } from '@/components/I18nProvider';
import SiteNavbar from '@/components/SiteNavbar';
import SiteFooter from '@/components/SiteFooter';
import HeroCampaignSlider from '@/components/HeroCampaignSlider';
import { StudioReveal } from '@/components/StudioReveal';
import type { Locale } from '@/lib/i18n';

const ITEMSATIS_URL = 'https://www.itemsatis.com/p/saintstudio';
const GTAVI_RENTAL_URL =
  'https://www.itemsatis.com/gta-6/gta-vi-ultimate-edition-playstation-48-saat-6103139.html';

type CodeTabKey = 'bridge' | 'security' | 'database';
type PricingMode = 'catalog' | 'services';

interface PricingCardData {
  id: string;
  badge?: string;
  title: string;
  desc: string;
  price: string;
  unit: string;
  featured?: boolean;
  bullets: string[];
  ctaLabel: string;
  href: string;
  external?: boolean;
}

interface HomeNoirCopy {
  trustCaption: string;
  whyBadge: string;
  whyTitle: string;
  whySub: string;
  pillars: { key: string; label: string; icon: 'code' | 'layers' | 'speed' | 'shield' | 'archive' }[];
  bentoBadge: string;
  bentoTitle: string;
  bentoSub: string;
  bentoCta: string;
  card1Title: string;
  card1Desc: string;
  card1Nodes: { label: string; count: string; href: string }[];
  card2Title: string;
  card2Desc: string;
  card3Title: string;
  card3Desc: string;
  wideTitle: string;
  wideDesc: string;
  wideChecks: string[];
  wideTags: { label: string; href: string }[];
  pricingBadge: string;
  pricingTitleLine1: string;
  pricingTitleLine2: string;
  pricingSub: string;
  pricingTabCatalog: string;
  pricingTabServices: string;
  pricingCatalog: PricingCardData[];
  pricingServices: PricingCardData[];
  faqBadge: string;
  faqTitle: string;
  faqSub: string;
  closingBadge: string;
  closingTitle: string;
  closingDesc: string;
  closingPrimary: string;
  closingSecondary: string;
}

const NOIR_COPY: Record<Locale, HomeNoirCopy> = {
  tr: {
    trustCaption: 'Desteklenen Altyapılar ve İş Ortakları',
    whyBadge: 'Neden Restricted Studio',
    whyTitle: 'FiveM Altyapısında Yeni Standart',
    whySub:
      '6.446+ açık kaynak Script, MLO ve Araç Paketi; sıfır şifreleme politikası, ölçülebilir düşük resmon ve İtemsatış 3D güvencesiyle.',
    pillars: [
      { key: 'open', label: '%0 Escrow\nAçık Kaynak', icon: 'code' },
      { key: 'fw', label: 'Qbox / QB / ESX\nTam Uyum', icon: 'layers' },
      { key: 'perf', label: 'Optimize\nDüşük Resmon', icon: 'speed' },
      { key: 'sec', label: 'İtemsatış\n3D Güvence', icon: 'shield' },
      { key: 'arch', label: '6.446+ Paket\nDoğrulanmış Arşiv', icon: 'archive' },
    ],
    bentoBadge: 'Güçlü Mimari',
    bentoTitle: 'Sunucunuz İçin Modüler Çözümler',
    bentoSub:
      'Şifreli paketlere bağımlı kalmadan tüm sunucu sistemlerinizi, MLO haritalarınızı ve araç filolarınızı tek merkezden yönetin.',
    bentoCta: 'Kataloğu Keşfet',
    card1Title: 'Kapsamlı FiveM Arşivi',
    card1Desc:
      'Tek çatı altında 6.446+ açık kaynak kodlu script, düşük VRAM MLO iç mekan, optimize araç filosu ve EUP paketi.',
    card1Nodes: [
      {
        label: 'Script & Sistemler',
        count: `${catalogStats.counts['Script & Sistemler'].toLocaleString('tr-TR')}`,
        href: '/katalog?category=Script%20%26%20Sistemler',
      },
      {
        label: 'MLO & Mekanlar',
        count: `${catalogStats.counts['MLO & Mekanlar'].toLocaleString('tr-TR')}`,
        href: '/katalog?category=MLO%20%26%20Mekanlar',
      },
      {
        label: 'Araç Paketleri',
        count: `${catalogStats.counts['Araç Paketleri'].toLocaleString('tr-TR')}`,
        href: '/katalog?category=Ara%C3%A7%20Paketleri',
      },
      {
        label: 'EUP & Modlar',
        count: `${(catalogStats.counts['Kıyafet & EUP'] + catalogStats.counts['Modlar & Eklentiler']).toLocaleString('tr-TR')}`,
        href: '/katalog?category=K%C4%B1yafet%20%26%20EUP',
      },
    ],
    card2Title: 'Temiz Lua & SQL Mimarisi',
    card2Desc:
      'Cfx.re escrow kilidi olmadan doğrudan okunabilir, düzenlenebilir ve sunucu tick yükünü koruyan temiz kaynak kodu.',
    card3Title: 'Kusursuz Framework Uyumu',
    card3Desc:
      'Qbox, QBCore, ESX Legacy, RedM ve özel sunucu altyapılarına çakışmasız, dakikalar içinde hazır entegrasyon.',
    wideTitle: 'Restricted Studio Ekosistemi',
    wideDesc:
      'Bireysel geliştiricilerden yüksek oyunculu roleplay topluluklarına kadar uçtan uca açık kaynak FiveM ve GTA VI çözümleri.',
    wideChecks: [
      'Tam Düzenlenebilir Kaynak Kodu',
      '15+ Alımda Otomatik %50 İndirim',
      'GTA VI PlayStation 48 Saat Erişimi',
      'Özel Web Sitesi & Discord Bot Kurulumu',
    ],
    wideTags: [
      { label: 'Script Arşivi', href: '/katalog?category=Script%20%26%20Sistemler' },
      { label: 'MLO Haritalar', href: '/katalog?category=MLO%20%26%20Mekanlar' },
      { label: 'Araç Paketleri', href: '/katalog?category=Ara%C3%A7%20Paketleri' },
      { label: 'GTA VI · 499₺', href: '/GTAVI' },
    ],
    pricingBadge: 'Fiyatlandırma',
    pricingTitleLine1: 'Sunucunuzun ihtiyacına göre',
    pricingTitleLine2: 'şeffaf ve sabit fiyatlar',
    pricingSub:
      'Gizli abonelik veya lisans yenileme ücreti yok. İster tekil paket seçin, ister 15+ toplu alımla otomatik yarı fiyat avantajından yararlanın.',
    pricingTabCatalog: 'FiveM & GTA VI',
    pricingTabServices: 'Özel Hizmetler',
    pricingCatalog: [
      {
        id: 'single',
        title: 'Tekil Paket',
        desc: '1–14 adet arası seçimlerde tüm kategorilerde geçerli sabit birim fiyat.',
        price: '100₺',
        unit: '/ paket',
        bullets: [
          '6.446+ açık kaynak arşivden serbest seçim',
          '%0 Escrow — tam kaynak kodu teslimi',
          'Qbox, QBCore ve ESX uyumlu yapı',
          'İtemsatış 3D Secure güvenceli işlem',
        ],
        ctaLabel: 'Kataloğa Git',
        href: '/katalog',
      },
      {
        id: 'bulk',
        badge: '%50 İNDİRİM',
        title: 'Toplu Sunucu Paketi',
        desc: '15 ve üzeri ürün seçiminde sepette otomatik yarı fiyat uygulanır.',
        price: '50₺',
        unit: '/ paket (15+)',
        featured: true,
        bullets: [
          'Sepette 15+ üründe otomatik %50 indirim',
          'Script, MLO, Araç ve EUP karma seçim',
          'Tek liste kopyalama ile hızlı İtemsatış siparişi',
          'Öncelikli kurulum ve teslimat akışı',
        ],
        ctaLabel: 'Sepetini Oluştur',
        href: '/katalog',
      },
      {
        id: 'gtavi',
        badge: 'İLAN #6103139',
        title: 'GTA VI · PlayStation',
        desc: 'Ultimate Edition orijinal lisanslı hesap ile 48 saat kesintisiz dijital erişim.',
        price: '499₺',
        unit: '/ 48 saat',
        bullets: [
          'Orijinal lisanslı GTA VI Ultimate Edition',
          '48 saat teknik erişim garantisi',
          'PlayStation konsola özel çevrimdışı kullanım',
          'İtemsatış üzerinden anında teslimat',
        ],
        ctaLabel: 'İlanı İncele',
        href: '/GTAVI',
      },
    ],
    pricingServices: [
      {
        id: 'web',
        badge: 'NEXT.JS',
        title: 'Web Sitesi Kurulumu',
        desc: 'FiveM sunucunuza veya markanıza özel kurumsal, hızlı ve SEO uyumlu web platformu.',
        price: 'Özel',
        unit: 'teklif',
        bullets: [
          'Next.js & TypeScript modern mimari',
          'Mobil & tablet tam duyarlı özel tasarım',
          'Katalog, başvuru veya topluluk modülleri',
          'Cloudflare / Vercel üretim kurulumu',
        ],
        ctaLabel: 'Talep Oluştur',
        href: '/hizmetler/web-kurulum',
      },
      {
        id: 'bot',
        badge: 'OTOMASYON',
        title: 'Discord Bot Hizmetleri',
        desc: 'txAdmin, SQL ve sunucu içi ekonomiyle entegre özel Discord yönetim botları.',
        price: 'Özel',
        unit: 'teklif',
        featured: true,
        bullets: [
          'Whitelist, ticket ve rol senkronizasyonu',
          'FiveM veritabanı & log köprüsü',
          'Yüksek erişilebilirlikli açık kaynak bot kodu',
          'Sunucunuza özel komut ve panel kurgusu',
        ],
        ctaLabel: 'Bot Başvurusu',
        href: '/hizmetler/discord-bot',
      },
      {
        id: 'store',
        badge: 'RESMİ MAĞAZA',
        title: 'İtemsatış Kurumsal Mağaza',
        desc: 'Tüm dijital siparişleriniz ve özel paket talepleriniz için doğrulanmış mağaza.',
        price: '7/24',
        unit: 'güvenceli',
        bullets: [
          'Resmi Restricted Studio × İtemsatış güvencesi',
          'Doğrulanmış satıcı profili ve işlem geçmişi',
          'Hızlı sipariş onayı ve destek hattı',
          'Doğrudan kurumsal iletişim kanalı',
        ],
        ctaLabel: 'Mağazayı Aç',
        href: ITEMSATIS_URL,
        external: true,
      },
    ],
    faqBadge: 'Sıkça Sorulan Sorular',
    faqTitle: 'Merak Edilenler',
    faqSub: 'Açık kaynak teslimat, İtemsatış sipariş süreci ve toplu indirim hakkında net yanıtlar.',
    closingBadge: 'RESTRICTED STUDIO · 2026',
    closingTitle: 'Sunucunuzun altyapısını bugünden yükseltin',
    closingDesc:
      '6.446+ açık kaynak FiveM & RedM paketini katalogdan inceleyin, tüm işlemlerinizi İtemsatış güvencesiyle güvenle tamamlayın.',
    closingPrimary: 'Kataloğu Aç',
    closingSecondary: 'İtemsatış Mağazası',
  },
  en: {
    trustCaption: 'Supported Frameworks & Ecosystem Partners',
    whyBadge: 'Why Restricted Studio',
    whyTitle: 'A New Standard for FiveM Infrastructure',
    whySub:
      '6,446+ open-source Scripts, MLOs, and Vehicle fleets built with zero escrow locks, audited low resmon, and İtemsatış escrow.',
    pillars: [
      { key: 'open', label: '0% Escrow\nOpen Source', icon: 'code' },
      { key: 'fw', label: 'Qbox / QB / ESX\nCompatible', icon: 'layers' },
      { key: 'perf', label: 'Audited\nLow Resmon', icon: 'speed' },
      { key: 'sec', label: 'İtemsatış\n3D Secure', icon: 'shield' },
      { key: 'arch', label: '6,446+ Assets\nVerified Archive', icon: 'archive' },
    ],
    bentoBadge: 'Modular Architecture',
    bentoTitle: 'Precision Solutions at Your Fingertips',
    bentoSub:
      'Operate your scripts, MLO interiors, and vehicle fleets with full source visibility and zero encrypted dependencies.',
    bentoCta: 'Explore Catalog',
    card1Title: 'Complete FiveM Archive',
    card1Desc:
      '6,446+ verified open-source scripts, low-VRAM MLO interiors, balanced vehicle fleets, and EUP collections.',
    card1Nodes: [
      {
        label: 'Scripts & Systems',
        count: `${catalogStats.counts['Script & Sistemler'].toLocaleString('en-US')}`,
        href: '/katalog?category=Script%20%26%20Sistemler',
      },
      {
        label: 'MLO & Interiors',
        count: `${catalogStats.counts['MLO & Mekanlar'].toLocaleString('en-US')}`,
        href: '/katalog?category=MLO%20%26%20Mekanlar',
      },
      {
        label: 'Vehicle Fleets',
        count: `${catalogStats.counts['Araç Paketleri'].toLocaleString('en-US')}`,
        href: '/katalog?category=Ara%C3%A7%20Paketleri',
      },
      {
        label: 'EUP & Mods',
        count: `${(catalogStats.counts['Kıyafet & EUP'] + catalogStats.counts['Modlar & Eklentiler']).toLocaleString('en-US')}`,
        href: '/katalog?category=K%C4%B1yafet%20%26%20EUP',
      },
    ],
    card2Title: 'Clean Lua & SQL Codebase',
    card2Desc:
      'Human-readable, editable source files with zero Cfx.re obfuscation so your engineering team stays in total control.',
    card3Title: 'Seamless Framework Integration',
    card3Desc:
      'Drop-in compatibility across Qbox, QBCore, ESX Legacy, RedM, and custom production server stacks.',
    wideTitle: 'Restricted Studio Ecosystem',
    wideDesc:
      'Built for independent server owners and high-population roleplay networks needing transparent source ownership.',
    wideChecks: [
      'Fully Editable Source Files',
      'Automatic 50% Bulk Discount (15+)',
      'GTA VI PlayStation 48-Hour Access',
      'Custom Web & Discord Bot Builds',
    ],
    wideTags: [
      { label: 'Scripts Archive', href: '/katalog?category=Script%20%26%20Sistemler' },
      { label: 'MLO Maps', href: '/katalog?category=MLO%20%26%20Mekanlar' },
      { label: 'Vehicle Packs', href: '/katalog?category=Ara%C3%A7%20Paketleri' },
      { label: 'GTA VI · 499₺', href: '/GTAVI' },
    ],
    pricingBadge: 'Pricing',
    pricingTitleLine1: 'Choose the right package for',
    pricingTitleLine2: 'your server goals and budget',
    pricingSub:
      'No recurring license locks or escrow fees. Pick single open-source modules or unlock 50% off automatically at 15+ items.',
    pricingTabCatalog: 'FiveM & GTA VI',
    pricingTabServices: 'Custom Services',
    pricingCatalog: [
      {
        id: 'single',
        title: 'Single Module',
        desc: 'Flat unit pricing across all categories for 1–14 items.',
        price: '100₺',
        unit: '/ item',
        bullets: [
          'Any asset from the 6,446+ catalog',
          '0% Escrow — full readable source',
          'Qbox, QBCore & ESX compatible',
          'Protected İtemsatış 3D Secure order',
        ],
        ctaLabel: 'Open Catalog',
        href: '/katalog',
      },
      {
        id: 'bulk',
        badge: '50% OFF',
        title: 'Bulk Server Bundle',
        desc: 'Automatic 50% discount applied in cart on 15+ selections.',
        price: '50₺',
        unit: '/ item (15+)',
        featured: true,
        bullets: [
          'Instant 50% off at 15+ items in cart',
          'Mix Scripts, MLOs, Vehicles & EUP',
          'One-click cart copy for İtemsatış',
          'Priority delivery & technical guidance',
        ],
        ctaLabel: 'Build Your Cart',
        href: '/katalog',
      },
      {
        id: 'gtavi',
        badge: 'LISTING #6103139',
        title: 'GTA VI · PlayStation',
        desc: 'Official licensed Ultimate Edition digital access for 48 hours.',
        price: '499₺',
        unit: '/ 48 hours',
        bullets: [
          'Official GTA VI Ultimate Edition',
          '48-hour technical access guarantee',
          'PlayStation offline console session',
          'Verified İtemsatış fulfillment',
        ],
        ctaLabel: 'View Details',
        href: '/GTAVI',
      },
    ],
    pricingServices: [
      {
        id: 'web',
        badge: 'NEXT.JS',
        title: 'Custom Website Setup',
        desc: 'Bespoke high-speed Next.js web portal engineered for your brand or server.',
        price: 'Custom',
        unit: 'quote',
        bullets: [
          'Next.js & TypeScript architecture',
          'Responsive desktop, tablet & mobile UI',
          'Catalog, intake, or community workflows',
          'Production deployment & SEO setup',
        ],
        ctaLabel: 'Request Setup',
        href: '/hizmetler/web-kurulum',
      },
      {
        id: 'bot',
        badge: 'AUTOMATION',
        title: 'Discord Bot Engineering',
        desc: 'Custom SQL and txAdmin integrated Discord bots for server operations.',
        price: 'Custom',
        unit: 'quote',
        featured: true,
        bullets: [
          'Whitelist, ticket & role sync flows',
          'Direct FiveM SQL & logging bridge',
          'Clean open-source bot deployment',
          'Tailored slash commands & panels',
        ],
        ctaLabel: 'Request Bot',
        href: '/hizmetler/discord-bot',
      },
      {
        id: 'store',
        badge: 'OFFICIAL STORE',
        title: 'İtemsatış Official Store',
        desc: 'Verified checkout channel for all digital assets and custom orders.',
        price: '24/7',
        unit: 'verified',
        bullets: [
          'Official Restricted Studio × İtemsatış',
          'Verified merchant track record',
          'Fast fulfillment & support messaging',
          'Direct corporate contact channel',
        ],
        ctaLabel: 'Visit Store',
        href: ITEMSATIS_URL,
        external: true,
      },
    ],
    faqBadge: 'FAQ',
    faqTitle: 'Frequently Asked Questions',
    faqSub: 'Clear answers on open-source delivery, İtemsatış checkout, and bulk discounts.',
    closingBadge: 'RESTRICTED STUDIO · 2026',
    closingTitle: 'Upgrade your FiveM stack today',
    closingDesc:
      'Browse 6,446+ open-source FiveM & RedM packages and complete every order safely via İtemsatış.',
    closingPrimary: 'Open Catalog',
    closingSecondary: 'İtemsatış Store',
  },
  ru: {
    trustCaption: 'Поддерживаемые платформы и экосистема',
    whyBadge: 'Почему Restricted Studio',
    whyTitle: 'Новый стандарт инфраструктуры FiveM',
    whySub:
      'Более 6 446 модулей с открытым исходным кодом без шифрования, с низким resmon и защитой сделки через İtemsatış.',
    pillars: [
      { key: 'open', label: '0% Escrow\nОткрытый код', icon: 'code' },
      { key: 'fw', label: 'Qbox / QB / ESX\nСовместимость', icon: 'layers' },
      { key: 'perf', label: 'Оптимизация\nНизкий Resmon', icon: 'speed' },
      { key: 'sec', label: 'İtemsatış\n3D Secure', icon: 'shield' },
      { key: 'arch', label: '6 446+ пакетов\nПроверенный архив', icon: 'archive' },
    ],
    bentoBadge: 'Модульная архитектура',
    bentoTitle: 'Решения под рукой для вашего сервера',
    bentoSub:
      'Управляйте скриптами, интерьерами MLO и автопарками без закрытых escrow-зависимостей.',
    bentoCta: 'Открыть каталог',
    card1Title: 'Полный архив FiveM',
    card1Desc:
      'Более 6 446 проверенных скриптов, MLO с низким VRAM, оптимизированных авто и наборов EUP.',
    card1Nodes: [
      {
        label: 'Скрипты и системы',
        count: `${catalogStats.counts['Script & Sistemler'].toLocaleString('ru-RU')}`,
        href: '/katalog?category=Script%20%26%20Sistemler',
      },
      {
        label: 'MLO и локации',
        count: `${catalogStats.counts['MLO & Mekanlar'].toLocaleString('ru-RU')}`,
        href: '/katalog?category=MLO%20%26%20Mekanlar',
      },
      {
        label: 'Автопаки',
        count: `${catalogStats.counts['Araç Paketleri'].toLocaleString('ru-RU')}`,
        href: '/katalog?category=Ara%C3%A7%20Paketleri',
      },
      {
        label: 'EUP и моды',
        count: `${(catalogStats.counts['Kıyafet & EUP'] + catalogStats.counts['Modlar & Eklentiler']).toLocaleString('ru-RU')}`,
        href: '/katalog?category=K%C4%B1yafet%20%26%20EUP',
      },
    ],
    card2Title: 'Чистый Lua и SQL код',
    card2Desc:
      'Читаемый исходный код без обфускации для полного контроля и быстрой кастомизации.',
    card3Title: 'Бесшовная интеграция',
    card3Desc:
      'Готовая совместимость с Qbox, QBCore, ESX Legacy, RedM и кастомными сборками.',
    wideTitle: 'Экосистема Restricted Studio',
    wideDesc:
      'Открытые решения для владельцев серверов и крупных RP-проектов на единой технологической базе.',
    wideChecks: [
      'Полный доступ к исходникам',
      'Автоматическая скидка 50% от 15 шт.',
      'GTA VI PlayStation доступ на 48 ч',
      'Разработка сайтов и Discord-ботов',
    ],
    wideTags: [
      { label: 'Скрипты', href: '/katalog?category=Script%20%26%20Sistemler' },
      { label: 'Карты MLO', href: '/katalog?category=MLO%20%26%20Mekanlar' },
      { label: 'Автопарки', href: '/katalog?category=Ara%C3%A7%20Paketleri' },
      { label: 'GTA VI · 499₺', href: '/GTAVI' },
    ],
    pricingBadge: 'Тарифы',
    pricingTitleLine1: 'Прозрачные цены под',
    pricingTitleLine2: 'задачи вашего проекта',
    pricingSub:
      'Без скрытых подписок и лицензионных ключей. Фиксированная цена 100₺ или 50₺ при оптовом заказе от 15 позиций.',
    pricingTabCatalog: 'FiveM и GTA VI',
    pricingTabServices: 'Услуги',
    pricingCatalog: [
      {
        id: 'single',
        title: 'Штучный заказ',
        desc: 'Фиксированная цена при выборе от 1 до 14 позиций.',
        price: '100₺',
        unit: '/ шт.',
        bullets: [
          'Любой пакет из 6 446+ архива',
          '0% Escrow — открытый исходный код',
          'Поддержка Qbox, QBCore и ESX',
          'Защита сделки через İtemsatış',
        ],
        ctaLabel: 'В каталог',
        href: '/katalog',
      },
      {
        id: 'bulk',
        badge: '-50%',
        title: 'Оптовый набор (15+)',
        desc: 'Скидка 50% автоматически применяется в корзине от 15 позиций.',
        price: '50₺',
        unit: '/ шт. (15+)',
        featured: true,
        bullets: [
          'Автоматическая скидка 50% от 15 шт.',
          'Любое сочетание скриптов, MLO и авто',
          'Мгновенное копирование списка заказа',
          'Приоритетная выдача и поддержка',
        ],
        ctaLabel: 'Собрать корзину',
        href: '/katalog',
      },
      {
        id: 'gtavi',
        badge: 'ЛОТ #6103139',
        title: 'GTA VI · PlayStation',
        desc: 'Лицензионный аккаунт Ultimate Edition на 48 часов.',
        price: '499₺',
        unit: '/ 48 часов',
        bullets: [
          'Оригинальная GTA VI Ultimate Edition',
          'Гарантия технического доступа 48 часов',
          'Офлайн-использование на PlayStation',
          'Оформление через İtemsatış',
        ],
        ctaLabel: 'Подробнее',
        href: '/GTAVI',
      },
    ],
    pricingServices: [
      {
        id: 'web',
        badge: 'NEXT.JS',
        title: 'Создание веб-сайта',
        desc: 'Быстрый корпоративный сайт или портал для вашего проекта.',
        price: 'Запрос',
        unit: 'индивид.',
        bullets: [
          'Архитектура Next.js и TypeScript',
          'Полная адаптация под мобильные и планшеты',
          'Каталог, формы заявок и личный кабинет',
          'Настройка SEO и продакшен-деплой',
        ],
        ctaLabel: 'Оставить заявку',
        href: '/hizmetler/web-kurulum',
      },
      {
        id: 'bot',
        badge: 'АВТОМАТИЗАЦИЯ',
        title: 'Discord-боты под ключ',
        desc: 'Интеграция с SQL, txAdmin и системами сервера FiveM.',
        price: 'Запрос',
        unit: 'индивид.',
        featured: true,
        bullets: [
          'Whitelist, тикеты и синхронизация ролей',
          'Прямой мост с базой данных FiveM',
          'Чистый открытый исходный код бота',
          'Индивидуальные команды и панели',
        ],
        ctaLabel: 'Заказать бота',
        href: '/hizmetler/discord-bot',
      },
      {
        id: 'store',
        badge: 'МАГАЗИН',
        title: 'Официальный İtemsatış',
        desc: 'Проверенный канал безопасных заказов и поддержки.',
        price: '24/7',
        unit: 'гарантия',
        bullets: [
          'Официальный магазин Restricted Studio',
          'Проверенная история сделок',
          'Быстрое подтверждение заказов',
          'Прямая связь с командой',
        ],
        ctaLabel: 'Открыть магазин',
        href: ITEMSATIS_URL,
        external: true,
      },
    ],
    faqBadge: 'FAQ',
    faqTitle: 'Частые вопросы',
    faqSub: 'Ответы по доставке, оплате через İtemsatış и оптовым скидкам.',
    closingBadge: 'RESTRICTED STUDIO · 2026',
    closingTitle: 'Обновите инфраструктуру сервера уже сегодня',
    closingDesc:
      'Изучите 6 446+ открытых модулей в каталоге и безопасно оформите заказ через İtemsatış.',
    closingPrimary: 'Открыть каталог',
    closingSecondary: 'Магазин İtemsatış',
  },
  fr: {
    trustCaption: 'Plateformes et partenaires pris en charge',
    whyBadge: 'Pourquoi Restricted Studio',
    whyTitle: 'Un nouveau standard pour FiveM',
    whySub:
      'Plus de 6 446 scripts, MLO et véhicules open-source sans chiffrement, faible resmon et garantie İtemsatış.',
    pillars: [
      { key: 'open', label: '0% Escrow\nOpen Source', icon: 'code' },
      { key: 'fw', label: 'Qbox / QB / ESX\nCompatible', icon: 'layers' },
      { key: 'perf', label: 'Optimisé\nFaible Resmon', icon: 'speed' },
      { key: 'sec', label: 'İtemsatış\n3D Secure', icon: 'shield' },
      { key: 'arch', label: '6 446+ Modules\nArchive Vérifiée', icon: 'archive' },
    ],
    bentoBadge: 'Architecture Modulaire',
    bentoTitle: 'Des solutions précises à portée de main',
    bentoSub:
      'Pilotez vos scripts, intérieurs MLO et flottes de véhicules avec un accès complet au code source.',
    bentoCta: 'Explorer le catalogue',
    card1Title: 'Archive FiveM Complète',
    card1Desc:
      'Plus de 6 446 scripts vérifiés, intérieurs MLO optimisés, véhicules équilibrés et packs EUP.',
    card1Nodes: [
      {
        label: 'Scripts & Systèmes',
        count: `${catalogStats.counts['Script & Sistemler'].toLocaleString('fr-FR')}`,
        href: '/katalog?category=Script%20%26%20Sistemler',
      },
      {
        label: 'MLO & Intérieurs',
        count: `${catalogStats.counts['MLO & Mekanlar'].toLocaleString('fr-FR')}`,
        href: '/katalog?category=MLO%20%26%20Mekanlar',
      },
      {
        label: 'Packs Véhicules',
        count: `${catalogStats.counts['Araç Paketleri'].toLocaleString('fr-FR')}`,
        href: '/katalog?category=Ara%C3%A7%20Paketleri',
      },
      {
        label: 'EUP & Mods',
        count: `${(catalogStats.counts['Kıyafet & EUP'] + catalogStats.counts['Modlar & Eklentiler']).toLocaleString('fr-FR')}`,
        href: '/katalog?category=K%C4%B1yafet%20%26%20EUP',
      },
    ],
    card2Title: 'Code Lua & SQL Propre',
    card2Desc:
      'Code lisible et modifiable sans obfuscation Cfx.re pour garder le contrôle total sur votre serveur.',
    card3Title: 'Intégration Sans Friction',
    card3Desc:
      'Compatibilité directe avec Qbox, QBCore, ESX Legacy, RedM et architectures sur mesure.',
    wideTitle: 'Écosystème Restricted Studio',
    wideDesc:
      'Conçu pour les fondateurs exigeants et les communautés RP recherchant une propriété complète du code.',
    wideChecks: [
      'Code Source Entièrement Modifiable',
      'Remise Automatique -50% (15+)',
      'Accès GTA VI PlayStation 48h',
      'Création Site Web & Bots Discord',
    ],
    wideTags: [
      { label: 'Scripts', href: '/katalog?category=Script%20%26%20Sistemler' },
      { label: 'Cartes MLO', href: '/katalog?category=MLO%20%26%20Mekanlar' },
      { label: 'Véhicules', href: '/katalog?category=Ara%C3%A7%20Paketleri' },
      { label: 'GTA VI · 499₺', href: '/GTAVI' },
    ],
    pricingBadge: 'Tarification',
    pricingTitleLine1: 'Choisissez la formule adaptée',
    pricingTitleLine2: 'à votre serveur et budget',
    pricingSub:
      'Aucun abonnement caché ni verrou escrow. Choisissez à l’unité ou bénéficiez automatiquement de -50% dès 15 articles.',
    pricingTabCatalog: 'FiveM & GTA VI',
    pricingTabServices: 'Services',
    pricingCatalog: [
      {
        id: 'single',
        title: 'Pack Unitaire',
        desc: 'Tarif fixe unitaire pour toute commande de 1 à 14 modules.',
        price: '100₺',
        unit: '/ unité',
        bullets: [
          'Libre choix parmi 6 446+ ressources',
          '0% Escrow — code source complet',
          'Compatible Qbox, QBCore et ESX',
          'Paiement sécurisé via İtemsatış',
        ],
        ctaLabel: 'Ouvrir le catalogue',
        href: '/katalog',
      },
      {
        id: 'bulk',
        badge: '-50%',
        title: 'Pack Serveur (15+)',
        desc: 'Remise automatique de 50 % dès 15 articles dans le panier.',
        price: '50₺',
        unit: '/ unité (15+)',
        featured: true,
        bullets: [
          'Réduction automatique -50 % dès 15 articles',
          'Combinaison Scripts, MLO, Véhicules & EUP',
          'Copie rapide du panier vers İtemsatış',
          'Traitement prioritaire de commande',
        ],
        ctaLabel: 'Composer le panier',
        href: '/katalog',
      },
      {
        id: 'gtavi',
        badge: 'ANNONCE #6103139',
        title: 'GTA VI · PlayStation',
        desc: 'Accès numérique 48 h sur compte officiel Ultimate Edition.',
        price: '499₺',
        unit: '/ 48 heures',
        bullets: [
          'GTA VI Ultimate Edition sous licence',
          'Garantie d’accès technique 48 heures',
          'Utilisation hors-ligne sur PlayStation',
          'Livraison vérifiée via İtemsatış',
        ],
        ctaLabel: 'Voir les détails',
        href: '/GTAVI',
      },
    ],
    pricingServices: [
      {
        id: 'web',
        badge: 'NEXT.JS',
        title: 'Création de Site Web',
        desc: 'Portail Next.js sur mesure, rapide et optimisé mobile/tablette.',
        price: 'Devis',
        unit: 'sur mesure',
        bullets: [
          'Architecture Next.js & TypeScript',
          'Design adaptatif desktop, tablette & mobile',
          'Catalogue, formulaires et espace client',
          'Mise en production et SEO technique',
        ],
        ctaLabel: 'Demander un site',
        href: '/hizmetler/web-kurulum',
      },
      {
        id: 'bot',
        badge: 'AUTOMATISATION',
        title: 'Bots Discord Sur Mesure',
        desc: 'Bots reliés à txAdmin, SQL et à la gestion de votre serveur.',
        price: 'Devis',
        unit: 'sur mesure',
        featured: true,
        bullets: [
          'Whitelist, tickets et synchronisation rôles',
          'Passerelle directe SQL FiveM & logs',
          'Code source propre et maintenable',
          'Commandes et panneaux dédiés',
        ],
        ctaLabel: 'Commander un bot',
        href: '/hizmetler/discord-bot',
      },
      {
        id: 'store',
        badge: 'BOUTIQUE',
        title: 'Boutique İtemsatış',
        desc: 'Canal vérifié pour toutes vos commandes numériques.',
        price: '24/7',
        unit: 'vérifié',
        bullets: [
          'Boutique officielle Restricted Studio',
          'Historique marchand certifié',
          'Validation rapide et messagerie support',
          'Contact direct avec notre équipe',
        ],
        ctaLabel: 'Ouvrir la boutique',
        href: ITEMSATIS_URL,
        external: true,
      },
    ],
    faqBadge: 'FAQ',
    faqTitle: 'Questions Fréquentes',
    faqSub: 'Tout savoir sur la livraison open-source, İtemsatış et la remise de 50 %.',
    closingBadge: 'RESTRICTED STUDIO · 2026',
    closingTitle: 'Faites évoluer votre infrastructure dès aujourd’hui',
    closingDesc:
      'Parcourez plus de 6 446 ressources FiveM & RedM et commandez en toute sécurité sur İtemsatış.',
    closingPrimary: 'Ouvrir le catalogue',
    closingSecondary: 'Boutique İtemsatış',
  },
};

function renderPillarIcon(kind: HomeNoirCopy['pillars'][number]['icon']) {
  switch (kind) {
    case 'code':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case 'layers':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case 'speed':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M12 14l4-4" />
          <path d="M3.34 19a10 10 0 1 1 17.32 0" />
        </svg>
      );
    case 'shield':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case 'archive':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <rect x="3" y="4" width="18" height="4" />
          <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" />
          <line x1="10" y1="12" x2="14" y2="12" />
        </svg>
      );
  }
}

function BadgeMark() {
  return (
    <span className="rs-noir-badge-grid" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export default function StudioHomeClient() {
  const { locale, t } = useI18n();
  const copy = NOIR_COPY[locale] || NOIR_COPY.tr;
  const [codeTab, setCodeTab] = useState<CodeTabKey>('bridge');
  const [pricingMode, setPricingMode] = useState<PricingMode>('catalog');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const codeSnippets: Record<CodeTabKey, { label: string; lines: string[] }> = {
    bridge: {
      label: 'bridge.lua',
      lines: [
        'local Bridge = {}',
        'function Bridge.GetCore()',
        '  if Started("qbx_core") then return "qbox" end',
        '  if Started("qb-core")  then return "qbcore" end',
        '  return "esx"',
        'end',
      ],
    },
    security: {
      label: 'security.lua',
      lines: [
        'local function VerifyAction(src, coords)',
        '  local ped = GetPlayerPed(src)',
        '  if not DoesEntityExist(ped) then return false end',
        '  return #(GetEntityCoords(ped) - coords) <= 3.5',
        'end',
      ],
    },
    database: {
      label: 'schema.sql',
      lines: [
        'CREATE TABLE IF NOT EXISTS restricted_assets (',
        '  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,',
        '  citizenid VARCHAR(50) NOT NULL,',
        '  payload LONGTEXT NOT NULL,',
        '  INDEX idx_citizen (citizenid)',
        ');',
      ],
    },
  };

  const activePlans = pricingMode === 'catalog' ? copy.pricingCatalog : copy.pricingServices;

  return (
    <div className="st-page-shell rs-noir-home">
      <SiteNavbar activePath="/" />

      <main className="st-main">
        {/* 1. Top Campaign Slider */}
        <section className="rs-noir-top-stage">
          <div className="st-container">
            <HeroCampaignSlider />
          </div>
        </section>

        {/* 2. Quiet Monochrome Partner & Platform Strip */}
        <section className="rs-noir-logos-band" aria-label={copy.trustCaption}>
          <div className="st-container">
            <p className="rs-noir-logos-caption">{copy.trustCaption}</p>
            <div className="rs-noir-logos-row">
              <span className="rs-noir-wordmark">FiveM <em>CFX.RE</em></span>
              <span className="rs-noir-wordmark">Qbox</span>
              <span className="rs-noir-wordmark">QBCore</span>
              <span className="rs-noir-wordmark">ESX Legacy</span>
              <span className="rs-noir-wordmark">RedM</span>
              <span className="rs-noir-wordmark">GTA V <em>RAGE</em></span>
              <Link href="/GTAVI" className="rs-noir-wordmark is-link">
                GTA VI
              </Link>
              <a
                href={ITEMSATIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rs-noir-wordmark is-link"
              >
                İtemsatış
              </a>
            </div>
          </div>
        </section>

        {/* 3. Eclipse Dome Header + 5 Concentric Pillar Cards */}
        <section className="rs-noir-section rs-noir-pillars-section">
          <div className="st-container">
            <StudioReveal>
              <div className="rs-noir-dome-header">
                <svg
                  className="rs-noir-dome-svg"
                  viewBox="0 0 960 150"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="rsDomeStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                      <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.14" />
                      <stop offset="50%" stopColor="#FF0000" stopOpacity="0.62" />
                      <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                    <radialGradient id="rsDomeGlow" cx="50%" cy="18%" r="46%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
                      <stop offset="45%" stopColor="#FF0000" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#060608" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <ellipse cx="480" cy="70" rx="420" ry="70" fill="url(#rsDomeGlow)" />
                  <path
                    d="M 40 142 Q 480 -28 920 142"
                    fill="none"
                    stroke="url(#rsDomeStroke)"
                    strokeWidth="1.25"
                  />
                </svg>

                <div className="rs-noir-badge">
                  <BadgeMark />
                  <span>{copy.whyBadge}</span>
                </div>

                <h2 className="rs-noir-h1">{copy.whyTitle}</h2>
                <p className="rs-noir-lead">{copy.whySub}</p>
              </div>
            </StudioReveal>

            <div className="rs-noir-pillars-grid">
              {copy.pillars.map((pillar, idx) => (
                <StudioReveal key={pillar.key} delay={idx % 3}>
                  <div className="rs-noir-pillar-card">
                    <div className="rs-noir-sonar" aria-hidden="true">
                      <span className="rs-noir-ring r3" />
                      <span className="rs-noir-ring r2" />
                      <span className="rs-noir-ring r1" />
                      <span className="rs-noir-icon-core">{renderPillarIcon(pillar.icon)}</span>
                    </div>
                    <div className="rs-noir-pillar-label">{pillar.label}</div>
                  </div>
                </StudioReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Monochrome Bento Showcase (3 Visual Cards + 1 Full-Width Ecosystem Card) */}
        <section className="rs-noir-section" id="calisma-alanlari">
          <div className="st-container">
            <StudioReveal>
              <div className="rs-noir-bento-head">
                <div className="rs-noir-badge">
                  <BadgeMark />
                  <span>{copy.bentoBadge}</span>
                </div>
                <h2 className="rs-noir-h2">{copy.bentoTitle}</h2>
                <p className="rs-noir-lead is-left">{copy.bentoSub}</p>
                <div className="rs-noir-bento-cta-row">
                  <Link href="/katalog" className="st-pill-btn is-light is-sm">
                    <span>{copy.bentoCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <a
                    href={ITEMSATIS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="st-pill-btn is-outline is-sm"
                  >
                    <span>İtemsatış</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </StudioReveal>

            {/* 3-Column Visual Bento Row */}
            <div className="rs-noir-bento-trio">
              {/* Card 1: Dotted Archive Topology (adapted from Global Reach map) */}
              <StudioReveal delay={0}>
                <article className="rs-noir-bento-card">
                  <div className="rs-noir-visual-box is-dotmap">
                    <div className="rs-noir-dot-matrix" aria-hidden="true" />
                    <Link href={copy.card1Nodes[0].href} className="rs-noir-map-pin p1">
                      <span className="rs-noir-pin-tag">
                        {copy.card1Nodes[0].label} <em>{copy.card1Nodes[0].count}</em>
                      </span>
                      <span className="rs-noir-pin-dot" />
                    </Link>
                    <Link href={copy.card1Nodes[1].href} className="rs-noir-map-pin p2">
                      <span className="rs-noir-pin-tag">
                        {copy.card1Nodes[1].label} <em>{copy.card1Nodes[1].count}</em>
                      </span>
                      <span className="rs-noir-pin-dot" />
                    </Link>
                    <Link href={copy.card1Nodes[2].href} className="rs-noir-map-pin p3">
                      <span className="rs-noir-pin-tag">
                        {copy.card1Nodes[2].label} <em>{copy.card1Nodes[2].count}</em>
                      </span>
                      <span className="rs-noir-pin-dot" />
                    </Link>
                    <Link href={copy.card1Nodes[3].href} className="rs-noir-map-pin p4">
                      <span className="rs-noir-pin-tag">
                        {copy.card1Nodes[3].label} <em>{copy.card1Nodes[3].count}</em>
                      </span>
                      <span className="rs-noir-pin-dot" />
                    </Link>
                  </div>
                  <div className="rs-noir-bento-foot">
                    <h3>{copy.card1Title}</h3>
                    <p>{copy.card1Desc}</p>
                  </div>
                </article>
              </StudioReveal>

              {/* Card 2: Layered Dark Code Window (adapted from Instant Response) */}
              <StudioReveal delay={1}>
                <article className="rs-noir-bento-card">
                  <div className="rs-noir-visual-box is-terminal">
                    <div className="rs-noir-mini-window">
                      <div className="rs-noir-mini-bar">
                        <div className="rs-noir-mini-tabs" role="tablist">
                          {(Object.keys(codeSnippets) as CodeTabKey[]).map((key) => (
                            <button
                              key={key}
                              type="button"
                              role="tab"
                              aria-selected={codeTab === key}
                              onClick={() => setCodeTab(key)}
                              className={`rs-noir-mini-tab ${codeTab === key ? 'is-active' : ''}`}
                            >
                              {codeSnippets[key].label}
                            </button>
                          ))}
                        </div>
                        <span className="rs-noir-mini-dot" aria-hidden="true" />
                      </div>
                      <pre className="rs-noir-mini-code">
                        <code>{codeSnippets[codeTab].lines.join('\n')}</code>
                      </pre>
                    </div>
                  </div>
                  <div className="rs-noir-bento-foot">
                    <h3>{copy.card2Title}</h3>
                    <p>{copy.card2Desc}</p>
                  </div>
                </article>
              </StudioReveal>

              {/* Card 3: Concentric Orbital Integration Hub (adapted from Seamless Integration) */}
              <StudioReveal delay={2}>
                <article className="rs-noir-bento-card">
                  <div className="rs-noir-visual-box is-orbit">
                    <div className="rs-noir-orbit-stage" aria-hidden="true">
                      <span className="rs-noir-orbit-ring o1" />
                      <span className="rs-noir-orbit-ring o2" />
                      <span className="rs-noir-orbit-ring o3" />

                      <span className="rs-noir-orbit-node n1">QBX</span>
                      <span className="rs-noir-orbit-node n2">QB</span>
                      <span className="rs-noir-orbit-node n3">ESX</span>
                      <span className="rs-noir-orbit-node n4">SQL</span>
                      <span className="rs-noir-orbit-node n5">CFX</span>

                      <div className="rs-noir-orbit-core">
                        <Image
                          src="/assets/restricted-mark.png"
                          alt="Restricted Studio"
                          width={40}
                          height={40}
                          sizes="40px"
                          className="rs-noir-orbit-logo"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="rs-noir-bento-foot">
                    <h3>{copy.card3Title}</h3>
                    <p>{copy.card3Desc}</p>
                  </div>
                </article>
              </StudioReveal>
            </div>

            {/* Full-Width Horizontal Ecosystem Card (adapted from Personalized Experience) */}
            <StudioReveal delay={1}>
              <article className="rs-noir-bento-wide">
                <div className="rs-noir-wide-left">
                  <h3>{copy.wideTitle}</h3>
                  <p className="rs-noir-wide-desc">{copy.wideDesc}</p>

                  <div className="rs-noir-wide-checks">
                    {copy.wideChecks.map((item) => (
                      <div key={item} className="rs-noir-check-item">
                        <span className="rs-noir-check-pip" aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="rs-noir-wide-tags">
                    {copy.wideTags.map((tag) => (
                      <Link key={tag.href} href={tag.href} className="rs-noir-wide-tag">
                        {tag.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="rs-noir-wide-right" aria-hidden="true">
                  <svg className="rs-noir-wide-arcs" viewBox="0 0 380 220" preserveAspectRatio="none">
                    <path d="M 10 20 Q 190 110 370 20" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <path d="M 10 200 Q 190 110 370 200" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <line x1="0" y1="110" x2="380" y2="110" stroke="rgba(255,0,0,0.22)" strokeWidth="1" />
                  </svg>
                  <div className="rs-noir-emblem-tile is-wide-stamp">
                    <Image
                      src="/assets/restricted-logo-stamp.png"
                      alt="Restricted Studio"
                      width={1200}
                      height={295}
                      sizes="260px"
                      className="rs-noir-emblem-stamp"
                    />
                  </div>
                </div>
              </article>
            </StudioReveal>
          </div>
        </section>

        {/* 5. Monochrome 3-Column Pricing Section */}
        <section className="rs-noir-section" id="fiyatlandirma">
          <div className="st-container">
            <StudioReveal>
              <div className="rs-noir-center-head">
                <div className="rs-noir-badge">
                  <BadgeMark />
                  <span>{copy.pricingBadge}</span>
                </div>
                <h2 className="rs-noir-h2 is-center">
                  <span>{copy.pricingTitleLine1}</span>
                  <span>{copy.pricingTitleLine2}</span>
                </h2>
                <p className="rs-noir-lead">{copy.pricingSub}</p>

                <div className="rs-noir-pricing-switch" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pricingMode === 'catalog'}
                    onClick={() => setPricingMode('catalog')}
                    className={`rs-noir-switch-btn ${pricingMode === 'catalog' ? 'is-active' : ''}`}
                  >
                    {copy.pricingTabCatalog}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pricingMode === 'services'}
                    onClick={() => setPricingMode('services')}
                    className={`rs-noir-switch-btn ${pricingMode === 'services' ? 'is-active' : ''}`}
                  >
                    {copy.pricingTabServices}
                  </button>
                </div>
              </div>
            </StudioReveal>

            <StudioReveal delay={1}>
              <div className="rs-noir-pricing-grid">
                {activePlans.map((plan) => (
                  <article key={plan.id} className={`rs-noir-price-card ${plan.featured ? 'is-featured' : ''}`}>
                    <div className="rs-noir-price-top">
                      <span className="rs-noir-price-icon" aria-hidden="true">
                        <span className="rs-noir-price-sq" />
                      </span>
                      {plan.badge && <span className="rs-noir-price-badge">{plan.badge}</span>}
                    </div>

                    <h3 className="rs-noir-price-title">{plan.title}</h3>
                    <p className="rs-noir-price-desc">{plan.desc}</p>

                    <div className="rs-noir-price-value-row">
                      <strong className="rs-noir-price-val">{plan.price}</strong>
                      <span className="rs-noir-price-unit">{plan.unit}</span>
                    </div>

                    <ul className="rs-noir-price-list">
                      {plan.bullets.map((b) => (
                        <li key={b}>
                          <span className="rs-noir-bullet-tick" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="rs-noir-price-cta">
                      {plan.external ? (
                        <a
                          href={plan.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`st-pill-btn is-full is-sm ${plan.featured ? 'is-light' : 'is-outline'}`}
                        >
                          <span>{plan.ctaLabel}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <Link
                          href={plan.href}
                          className={`st-pill-btn is-full is-sm ${plan.featured ? 'is-light' : 'is-outline'}`}
                        >
                          <span>{plan.ctaLabel}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </StudioReveal>
          </div>
        </section>

        {/* 6. Minimalist FAQ Accordion */}
        <section className="rs-noir-section" id="sss">
          <div className="st-container">
            <StudioReveal>
              <div className="rs-noir-center-head">
                <div className="rs-noir-badge">
                  <BadgeMark />
                  <span>{copy.faqBadge}</span>
                </div>
                <h2 className="rs-noir-h2 is-center">{copy.faqTitle}</h2>
                <p className="rs-noir-lead">{copy.faqSub}</p>
              </div>
            </StudioReveal>

            <div className="st-faq-list">
              {t.home.modals.faqItems.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className={`st-faq-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="st-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    >
                      <span>{faq.q}</span>
                      <span className="st-faq-plus" aria-hidden="true">
                        +
                      </span>
                    </button>
                    {isOpen && <div className="st-faq-body">{faq.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Noir Editorial Closing Band */}
        <section className="rs-noir-section rs-noir-closing-section">
          <div className="st-container">
            <StudioReveal>
              <div className="rs-noir-closing-card">
                <div className="rs-noir-closing-copy">
                  <span className="rs-noir-closing-kicker">{copy.closingBadge}</span>
                  <h2>{copy.closingTitle}</h2>
                  <p>{copy.closingDesc}</p>
                </div>
                <div className="rs-noir-closing-actions">
                  <Link href="/katalog" className="st-pill-btn is-light is-sm">
                    <span>{copy.closingPrimary}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <a
                    href={ITEMSATIS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="st-pill-btn is-outline is-sm"
                  >
                    <span>{copy.closingSecondary}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={GTAVI_RENTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="st-pill-btn is-ember is-sm"
                  >
                    <span>GTA VI · 499₺</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </StudioReveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
