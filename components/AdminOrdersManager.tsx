'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { OrderRecord } from '@/lib/orders-store';

export default function AdminOrdersManager() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [tableReady, setTableReady] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [licenseCode, setLicenseCode] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [instructions, setInstructions] = useState(
    'Kurulum dosyası / teslimat adımları hazır. Destek için İletişim sayfamız üzerinden bize ulaşabilirsiniz.'
  );
  const [busy, setBusy] = useState(false);
  const [tgInfo, setTgInfo] = useState<{
    configured: boolean;
    botUsername: string;
    webhookSecretConfigured: boolean;
    webhookUrl: string | null;
    adminChatIdsCount: number;
    adminBindUrl: string | null;
    busy: boolean;
  } | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/orders', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const orderOnly = (data.orders || []).filter(
          (o: OrderRecord) => o.source !== 'support' && o.paymentProvider !== 'direct'
        );
        setOrders(orderOnly);
        setTableReady(Boolean(data.tableReady));
        if (!selectedRef && orderOnly.length > 0) {
          setSelectedRef(orderOnly[0].referenceCode);
        }
      }
    } catch {
      setStatusMsg('Sipariş listesi yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [selectedRef]);

  const loadOrderThread = useCallback(async (ref: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(ref)}`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedOrder(data.order);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadTelegramAdmin = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/telegram', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setTgInfo({
          configured: Boolean(data.configured),
          botUsername: data.botUsername || 'restrictedstudio_bot',
          webhookSecretConfigured: Boolean(data.webhookSecretConfigured),
          webhookUrl: data.webhookUrl || null,
          adminChatIdsCount: Number(data.adminChatIdsCount || 0),
          adminBindUrl: data.adminBindUrl || null,
          busy: false,
        });
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void loadOrders();
    void loadTelegramAdmin();
  }, [loadOrders, loadTelegramAdmin]);

  const handleTelegramAction = async (action: 'setup_webhook' | 'test_admin_message') => {
    setTgInfo((prev) => (prev ? { ...prev, busy: true } : prev));
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => null);
      setStatusMsg(data?.message || 'Telegram işlemi tamamlandı.');
      await loadTelegramAdmin();
    } catch {
      setStatusMsg('Telegram isteği sırasında bağlantı hatası.');
    } finally {
      setTgInfo((prev) => (prev ? { ...prev, busy: false } : prev));
    }
  };

  useEffect(() => {
    if (selectedRef) void loadOrderThread(selectedRef);
  }, [selectedRef, loadOrderThread]);

  const handleDeliverBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRef || !instructions.trim() || busy) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(selectedRef)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          mode: 'deliver',
          licenseCode: licenseCode.trim(),
          downloadUrl: downloadUrl.trim(),
          instructions: instructions.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Teslimat başarısız.');
      setLicenseCode('');
      setDownloadUrl('');
      setSelectedOrder(data.order);
      setOrders((prev) => prev.map((o) => (o.referenceCode === selectedRef ? data.order : o)));
      setStatusMsg(data.message);
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : 'Teslimat hatası.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rs-admin-store-card" aria-labelledby="admin-orders-heading">
      <div className="rs-admin-store-head">
        <div>
          <div className="rs-admin-store-kicker">İTEMSATIŞ &amp; DİJİTAL TESLİMAT</div>
          <h2 id="admin-orders-heading" className="rs-admin-store-title">
            Siparişler ve Dijital Teslimat ({orders.length})
          </h2>
          <p className="rs-admin-store-sub">
            Müşteri siparişlerini inceleyin ve kurulum / dosya paketlerini doğrudan müşteri kasasına teslim edin.
          </p>
        </div>

        <div className="rs-admin-store-head-actions">
          <a
            href="https://www.itemsatis.com/p/saintstudio"
            target="_blank"
            rel="noopener noreferrer"
            className="rs-admin-store-btn-ghost"
          >
            İtemsatış Mağazası ↗
          </a>
          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="rs-admin-store-btn-primary"
          >
            {loading ? 'Yenileniyor...' : 'Listeyi Yenile'}
          </button>
        </div>
      </div>

      {tgInfo && (
        <div className="rs-admin-tg-bar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <strong style={{ fontSize: '12.5px', color: '#e0f2fe' }}>
              Telegram Bot Bildirimleri (@{tgInfo.botUsername})
            </strong>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Bot: {tgInfo.configured ? 'Aktif' : 'Token Eksik (Redeploy Gerekebilir)'} · Secret:{' '}
              {tgInfo.webhookSecretConfigured ? 'Tanımlı' : 'Eksik'} · Webhook:{' '}
              {tgInfo.webhookUrl ? 'Bağlı' : 'Kurulmadı'} · Yönetici Sohbeti:{' '}
              {tgInfo.adminChatIdsCount} bağlı
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {tgInfo.adminBindUrl && (
              <a
                href={tgInfo.adminBindUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rs-admin-store-btn-ghost"
              >
                Admin Telegram Bağla ↗
              </a>
            )}
            <button
              type="button"
              onClick={() => void handleTelegramAction('setup_webhook')}
              disabled={tgInfo.busy}
              className="rs-admin-store-btn-ghost"
            >
              {tgInfo.busy ? 'İşleniyor...' : 'Webhook Kur'}
            </button>
            <button
              type="button"
              onClick={() => void handleTelegramAction('test_admin_message')}
              disabled={tgInfo.busy}
              className="rs-admin-store-btn-primary"
            >
              {tgInfo.busy ? 'Gönderiliyor...' : 'Test Gönder'}
            </button>
          </div>
        </div>
      )}

      {!tableReady && (
        <div
          style={{
            marginBottom: '12px',
            padding: '10px 14px',
            borderRadius: '12px',
            backgroundColor: 'rgba(255, 0, 0, 0.14)',
            border: '1px solid rgba(255, 0, 0, 0.42)',
            fontSize: '12.5px',
            color: '#f3f2f2',
          }}
        >
          Kalıcı sipariş ve destek sohbetleri için Supabase Dashboard’da <code>supabase/schema.sql</code> içindeki{' '}
          <code>orders</code>, <code>order_messages</code> ve <code>user_profiles</code> tablolarını çalıştırın.
        </div>
      )}

      {statusMsg && (
        <div
          style={{
            marginBottom: '12px',
            padding: '10px 14px',
            borderRadius: '12px',
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            fontSize: '12.5px',
            color: '#f3f2f2',
          }}
        >
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '24px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>
          Siparişler yükleniyor...
        </div>
      ) : orders.length === 0 ? (
        <div style={{ padding: '24px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>
          Henüz oluşturulmuş sipariş kaydı yok.
        </div>
      ) : (
        <div className="rs-admin-orders-grid">
          <div className="rs-admin-orders-list">
            {orders.map((ord) => (
              <button
                key={ord.referenceCode}
                type="button"
                onClick={() => setSelectedRef(ord.referenceCode)}
                className={`rs-order-list-btn ${selectedRef === ord.referenceCode ? 'is-selected' : ''}`}
              >
                <div className="rs-order-list-top">
                  <span className="rs-order-ref">{ord.referenceCode}</span>
                  <span
                    style={{
                      fontSize: '11px',
                      color: ord.status === 'delivered' ? '#4ade80' : '#FF3B3B',
                    }}
                  >
                    {ord.status}
                  </span>
                </div>
                <div className="rs-order-title">{ord.title}</div>
                <div className="rs-order-meta">
                  <span>{ord.buyerName || ord.buyerEmail || 'Üye'}</span>
                  <span>{ord.totalAmount} TL</span>
                </div>
              </button>
            ))}
          </div>

          {selectedOrder && (
            <div className="rs-admin-order-room">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                <div>
                  <strong style={{ fontSize: '15px', color: '#fff' }}>
                    {selectedOrder.referenceCode} · {selectedOrder.title}
                  </strong>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>
                    Gönderen: {selectedOrder.buyerName} ({selectedOrder.buyerEmail || selectedOrder.userId}) · {selectedOrder.totalAmount} TL
                  </div>
                </div>
              </div>

              {selectedOrder.deliveryPayload && (
                <div
                  style={{
                    marginBottom: '14px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: 'rgba(74, 222, 128, 0.08)',
                    border: '1px solid rgba(74, 222, 128, 0.28)',
                    fontSize: '12.5px',
                    color: '#e5e7eb',
                  }}
                >
                  <strong style={{ color: '#4ade80', display: 'block', marginBottom: '4px' }}>
                    Mevcut Teslimat Kaydı
                  </strong>
                  {selectedOrder.deliveryPayload.licenseCode && (
                    <div>Kod: <code>{selectedOrder.deliveryPayload.licenseCode}</code></div>
                  )}
                  {selectedOrder.deliveryPayload.downloadUrl && (
                    <div>Link: {selectedOrder.deliveryPayload.downloadUrl}</div>
                  )}
                  {selectedOrder.deliveryPayload.instructions && (
                    <div style={{ marginTop: '4px', opacity: 0.85 }}>{selectedOrder.deliveryPayload.instructions}</div>
                  )}
                </div>
              )}

              <form
                onSubmit={handleDeliverBundle}
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  background: 'rgba(255, 0, 0, 0.09)',
                  border: '1px solid rgba(255, 0, 0, 0.34)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <strong style={{ fontSize: '12.5px', color: '#FF3B3B' }}>
                  KURUMSAL DİJİTAL TESLİMAT YAP (MÜŞTERİ KASASINA SABİTLENİR)
                </strong>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                  <input
                    type="text"
                    value={licenseCode}
                    onChange={(e) => setLicenseCode(e.target.value)}
                    placeholder="Erişim / Teslimat Kodu (opsiyonel)"
                    className="st-input"
                  />
                  <input
                    type="url"
                    value={downloadUrl}
                    onChange={(e) => setDownloadUrl(e.target.value)}
                    placeholder="https:// indirme / dosya linki (opsiyonel)"
                    className="st-input"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Teslimat & kurulum açıklaması..."
                  className="st-input"
                />
                <div>
                  <button type="submit" disabled={busy} className="rs-admin-store-btn-primary">
                    {busy ? 'Gönderiliyor...' : 'Ürünü Teslim Et (Teslim Edildi İşaretle)'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
