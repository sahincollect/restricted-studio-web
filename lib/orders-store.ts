import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createAdminSupabase } from '@/lib/supabase';
import { isGenericOrPollutedCustomerName, resolveCustomerDisplayName } from '@/lib/account-pure';
import {
  DELIVERY_SLA_NOTICE_TR,
  generateOrderReferenceCode,
  generateSupportReferenceCode,
  isSupportThread,
  type DeliveryPayload,
  type OrderLineItem,
  type OrderMessageRecord,
  type OrderRecord,
  type OrderStatus,
} from '@/lib/orders-pure';

export {
  DELIVERY_SLA_NOTICE_TR,
  generateOrderReferenceCode,
  generateSupportReferenceCode,
  isSupportThread,
  type DeliveryPayload,
  type OrderLineItem,
  type OrderMessageRecord,
  type OrderRecord,
  type OrderStatus,
};

const LOCAL_ORDERS_FILE = path.join(process.cwd(), '.data', 'orders-store.json');

interface LocalOrdersDiskState {
  orders: OrderRecord[];
  messages: OrderMessageRecord[];
}

const globalOrders = globalThis as unknown as {
  __rsOrdersDisk?: LocalOrdersDiskState;
};

async function readLocalOrdersState(): Promise<LocalOrdersDiskState> {
  if (globalOrders.__rsOrdersDisk) return globalOrders.__rsOrdersDisk;
  if (process.env.VERCEL !== '1') {
    try {
      const raw = await fs.readFile(LOCAL_ORDERS_FILE, 'utf8');
      const parsed = JSON.parse(raw) as LocalOrdersDiskState;
      if (parsed && Array.isArray(parsed.orders) && Array.isArray(parsed.messages)) {
        globalOrders.__rsOrdersDisk = parsed;
        return parsed;
      }
    } catch {
      // missing file
    }
  }
  globalOrders.__rsOrdersDisk = { orders: [], messages: [] };
  return globalOrders.__rsOrdersDisk;
}

async function writeLocalOrdersState(state: LocalOrdersDiskState): Promise<void> {
  globalOrders.__rsOrdersDisk = state;
  if (process.env.VERCEL === '1') return;
  try {
    await fs.mkdir(path.dirname(LOCAL_ORDERS_FILE), { recursive: true });
    await fs.writeFile(LOCAL_ORDERS_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // ignore fs error
  }
}

function mapDbOrder(row: Record<string, any>): OrderRecord {
  const createdAt = String(row.created_at);
  const rawSource = String(row.source || 'catalog');
  const source: OrderRecord['source'] =
    rawSource === 'support' ? 'support' : rawSource === 'service' ? 'service' : 'catalog';
  const paymentProvider: OrderRecord['paymentProvider'] =
    row.payment_provider === 'direct' || source === 'support' ? 'direct' : 'itemsatis';

  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    userId: String(row.user_id),
    buyerEmail: String(row.buyer_email || ''),
    buyerName: String(row.buyer_name || ''),
    source,
    paymentProvider,
    title: String(row.title),
    items: Array.isArray(row.items) ? row.items : [],
    currency: 'TRY',
    totalAmount: Number(row.total_amount || 0),
    status: (row.status as OrderStatus) || 'pending_payment',
    deliverySlaNote: String(row.delivery_sla_note || DELIVERY_SLA_NOTICE_TR),
    deliveryPayload: (row.delivery_payload as DeliveryPayload | null) ?? null,
    paidAt: row.paid_at ? String(row.paid_at) : null,
    deliveredAt: row.delivered_at ? String(row.delivered_at) : null,
    createdAt,
    updatedAt: String(row.updated_at || createdAt),
  };
}

function mapDbMessage(row: Record<string, any>): OrderMessageRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    referenceCode: String(row.reference_code),
    senderUserId: row.sender_user_id ? String(row.sender_user_id) : null,
    senderRole: (row.sender_role as OrderMessageRecord['senderRole']) || 'system',
    senderName: String(row.sender_name || 'Sistem'),
    senderAvatar: row.sender_avatar ? String(row.sender_avatar) : null,
    messageType: (row.message_type as OrderMessageRecord['messageType']) || 'text',
    body: String(row.body || ''),
    attachmentMeta: (row.attachment_meta as DeliveryPayload | null) ?? null,
    createdAt: String(row.created_at),
  };
}

export async function createOrderWithWelcomeMessage(params: {
  referenceCode: string;
  userId: string;
  buyerEmail: string;
  buyerName: string;
  source: 'catalog' | 'service' | 'support';
  paymentProvider: 'itemsatis' | 'direct';
  title: string;
  items: OrderLineItem[];
  totalAmount: number;
  initialStatus?: OrderStatus;
  welcomeBody?: string;
}): Promise<{ order: OrderRecord; persistent: boolean; backend: 'supabase' | 'local-file' | 'memory-only' }> {
  const nowIso = new Date().toISOString();
  const orderId = crypto.randomUUID();
  const isDirectSupport = params.source === 'support' || params.paymentProvider === 'direct';
  const record: OrderRecord = {
    id: orderId,
    referenceCode: params.referenceCode,
    userId: params.userId,
    buyerEmail: params.buyerEmail,
    buyerName: params.buyerName,
    source: params.source,
    paymentProvider: params.paymentProvider,
    title: params.title,
    items: params.items,
    currency: 'TRY',
    totalAmount: params.totalAmount,
    status: params.initialStatus || (isDirectSupport ? 'preparing' : 'pending_payment'),
    deliverySlaNote: isDirectSupport
      ? 'Canlı destek ve doğrudan müşteri mesajlaşma görüşmesi.'
      : DELIVERY_SLA_NOTICE_TR,
    deliveryPayload: null,
    paidAt: null,
    deliveredAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const welcomeMsg: OrderMessageRecord = {
    id: crypto.randomUUID(),
    orderId,
    referenceCode: params.referenceCode,
    senderUserId: null,
    senderRole: 'system',
    senderName: isDirectSupport ? 'Restricted Studio Canlı Destek' : 'Restricted Studio Teslimat Masası',
    senderAvatar: '/assets/restricted-mark.png',
    messageType: 'status_update',
    body:
      params.welcomeBody ||
      (isDirectSupport
        ? `Canlı destek sohbeti başlatıldı (${params.referenceCode}). Ekibimiz mesajınızı aldığında en kısa sürede buradan yanıt verecektir.`
        : `Sipariş kaydınız (${params.referenceCode}) oluşturuldu. İtemsatış üzerinden işleminiz onaylandığında teslimat süreci başlatılacaktır. ${DELIVERY_SLA_NOTICE_TR}`),
    attachmentMeta: null,
    createdAt: nowIso,
  };

  let persistedDb = false;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminSupabase = createAdminSupabase();
      const { data: insertedOrder, error: orderErr } = await adminSupabase
        .from('orders')
        .insert({
          id: record.id,
          reference_code: record.referenceCode,
          user_id: record.userId,
          buyer_email: record.buyerEmail,
          buyer_name: record.buyerName,
          source: record.source,
          payment_provider: record.paymentProvider,
          title: record.title,
          items: record.items,
          currency: record.currency,
          total_amount: record.totalAmount,
          status: record.status,
          delivery_sla_note: record.deliverySlaNote,
          created_at: nowIso,
          updated_at: nowIso,
        })
        .select('*')
        .single();

      if (!orderErr && insertedOrder) {
        persistedDb = true;
        await adminSupabase.from('order_messages').insert({
          id: welcomeMsg.id,
          order_id: record.id,
          reference_code: record.referenceCode,
          sender_user_id: null,
          sender_role: welcomeMsg.senderRole,
          sender_name: welcomeMsg.senderName,
          sender_avatar: welcomeMsg.senderAvatar,
          message_type: welcomeMsg.messageType,
          body: welcomeMsg.body,
          created_at: nowIso,
        });
      }
    } catch {
      // Fallback gracefully when orders table is not migrated yet
    }
  }

  const localState = await readLocalOrdersState();
  localState.orders.unshift(record);
  localState.messages.push(welcomeMsg);
  await writeLocalOrdersState(localState);

  if (persistedDb) {
    return { order: record, persistent: true, backend: 'supabase' };
  }
  return {
    order: record,
    persistent: process.env.VERCEL !== '1',
    backend: process.env.VERCEL === '1' ? 'memory-only' : 'local-file',
  };
}

export async function listOrdersForUser(userId: string): Promise<OrderRecord[]> {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminSupabase = createAdminSupabase();
      const { data, error } = await adminSupabase
        .from('orders')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
        .limit(100);
      if (!error && Array.isArray(data)) {
        return data.map(mapDbOrder);
      }
    } catch {
      // fall through
    }
  }
  const localState = await readLocalOrdersState();
  return localState.orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt));
}

async function enrichOrdersWithLiveProfiles(orders: OrderRecord[]): Promise<OrderRecord[]> {
  if (orders.length === 0 || !process.env.SUPABASE_SERVICE_ROLE_KEY) return orders;
  try {
    const userIds = Array.from(new Set(orders.map((o) => o.userId).filter(Boolean)));
    if (userIds.length === 0) return orders;
    const adminSupabase = createAdminSupabase();
    const { data: profiles } = await adminSupabase
      .from('user_profiles')
      .select('user_id, display_name')
      .in('user_id', userIds);

    const nameMap = new Map<string, string>();
    if (Array.isArray(profiles)) {
      for (const p of profiles) {
        const uid = typeof p.user_id === 'string' ? p.user_id : '';
        const dn = typeof p.display_name === 'string' ? p.display_name.trim() : '';
        if (uid && dn) nameMap.set(uid, dn);
      }
    }

    const unresolvedIds = orders
      .filter((ord) => {
        const mapped = nameMap.get(ord.userId);
        return mapped
          ? isGenericOrPollutedCustomerName(mapped, ord.buyerEmail)
          : isGenericOrPollutedCustomerName(ord.buyerName, ord.buyerEmail);
      })
      .map((ord) => ord.userId);

    const uniqueUnresolved = Array.from(new Set(unresolvedIds)).slice(0, 20);
    await Promise.all(
      uniqueUnresolved.map(async (uid) => {
        try {
          const { data: authRes } = await adminSupabase.auth.admin.getUserById(uid);
          if (authRes?.user) {
            const resolved = resolveCustomerDisplayName({
              profileDisplayName: nameMap.get(uid) || null,
              userMetadata: (authRes.user.user_metadata || {}) as Record<string, unknown>,
              email: authRes.user.email,
            });
            nameMap.set(uid, resolved);
          }
        } catch {
          // ignore per-user fallback failure
        }
      })
    );

    return orders.map((ord) => {
      const candidate = nameMap.get(ord.userId);
      if (candidate && !isGenericOrPollutedCustomerName(candidate, ord.buyerEmail)) {
        return { ...ord, buyerName: candidate };
      }
      if (isGenericOrPollutedCustomerName(ord.buyerName, ord.buyerEmail)) {
        const fallback = ord.buyerEmail?.split('@')[0]?.trim();
        return { ...ord, buyerName: fallback || 'Üye' };
      }
      return ord;
    });
  } catch {
    return orders;
  }
}

export async function listAllOrdersAdmin(limit = 100): Promise<{
  orders: OrderRecord[];
  tableReady: boolean;
}> {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminSupabase = createAdminSupabase();
      const { data, error } = await adminSupabase
        .from('orders')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(limit);
      if (!error && Array.isArray(data)) {
        const enriched = await enrichOrdersWithLiveProfiles(data.map(mapDbOrder));
        return { orders: enriched, tableReady: true };
      }
    } catch {
      // fall through
    }
  }
  const localState = await readLocalOrdersState();
  return { orders: localState.orders.slice(0, limit), tableReady: false };
}

export async function getOrderWithMessages(referenceCode: string): Promise<{
  order: OrderRecord | null;
  messages: OrderMessageRecord[];
}> {
  const cleanRef = referenceCode.trim().toUpperCase();
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminSupabase = createAdminSupabase();
      const { data: orderRow, error } = await adminSupabase
        .from('orders')
        .select('*')
        .eq('reference_code', cleanRef)
        .maybeSingle();

      if (!error && orderRow) {
        const { data: msgRows } = await adminSupabase
          .from('order_messages')
          .select('*')
          .eq('order_id', orderRow.id)
          .order('created_at', { ascending: true })
          .limit(300);

        const [enrichedOrder] = await enrichOrdersWithLiveProfiles([mapDbOrder(orderRow)]);
        const liveBuyerName = enrichedOrder?.buyerName;
        const mappedMessages = Array.isArray(msgRows)
          ? msgRows.map(mapDbMessage).map((m) =>
              m.senderRole === 'customer' && liveBuyerName ? { ...m, senderName: liveBuyerName } : m
            )
          : [];

        return {
          order: enrichedOrder,
          messages: mappedMessages,
        };
      }
    } catch {
      // fall through
    }
  }

  const localState = await readLocalOrdersState();
  const order = localState.orders.find((o) => o.referenceCode === cleanRef) || null;
  const messages = order
    ? localState.messages.filter((m) => m.referenceCode === cleanRef)
    : [];
  return { order, messages };
}

export async function appendOrderMessage(params: {
  order: OrderRecord;
  senderUserId: string | null;
  senderRole: 'customer' | 'admin' | 'system';
  senderName: string;
  senderAvatar?: string | null;
  messageType?: 'text' | 'status_update' | 'delivery_bundle';
  body: string;
  attachmentMeta?: DeliveryPayload | null;
}): Promise<OrderMessageRecord> {
  const nowIso = new Date().toISOString();
  const msg: OrderMessageRecord = {
    id: crypto.randomUUID(),
    orderId: params.order.id,
    referenceCode: params.order.referenceCode,
    senderUserId: params.senderUserId,
    senderRole: params.senderRole,
    senderName: params.senderName,
    senderAvatar: params.senderAvatar ?? null,
    messageType: params.messageType || 'text',
    body: params.body,
    attachmentMeta: params.attachmentMeta ?? null,
    createdAt: nowIso,
  };

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminSupabase = createAdminSupabase();
      await adminSupabase.from('order_messages').insert({
        id: msg.id,
        order_id: msg.orderId,
        reference_code: msg.referenceCode,
        sender_user_id: msg.senderUserId,
        sender_role: msg.senderRole,
        sender_name: msg.senderName,
        sender_avatar: msg.senderAvatar,
        message_type: msg.messageType,
        body: msg.body,
        attachment_meta: msg.attachmentMeta,
        created_at: nowIso,
      });
      await adminSupabase
        .from('orders')
        .update({ updated_at: nowIso })
        .eq('id', params.order.id);
    } catch {
      // fallback to local memory/disk
    }
  }

  const localState = await readLocalOrdersState();
  localState.messages.push(msg);
  const idx = localState.orders.findIndex((o) => o.id === params.order.id);
  if (idx !== -1) {
    localState.orders[idx] = { ...localState.orders[idx], updatedAt: nowIso };
  }
  await writeLocalOrdersState(localState);

  return msg;
}

export async function updateOrderStatusAndDelivery(params: {
  order: OrderRecord;
  status: OrderStatus;
  paidAt?: string | null;
  deliveredAt?: string | null;
  deliveryPayload?: DeliveryPayload | null;
}): Promise<OrderRecord> {
  const nowIso = new Date().toISOString();
  const updated: OrderRecord = {
    ...params.order,
    status: params.status,
    paidAt: params.paidAt !== undefined ? params.paidAt : params.order.paidAt,
    deliveredAt: params.deliveredAt !== undefined ? params.deliveredAt : params.order.deliveredAt,
    deliveryPayload:
      params.deliveryPayload !== undefined ? params.deliveryPayload : params.order.deliveryPayload,
    updatedAt: nowIso,
  };

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminSupabase = createAdminSupabase();
      await adminSupabase
        .from('orders')
        .update({
          status: updated.status,
          paid_at: updated.paidAt,
          delivered_at: updated.deliveredAt,
          delivery_payload: updated.deliveryPayload,
          updated_at: nowIso,
        })
        .eq('id', updated.id);
    } catch {
      // fall through
    }
  }

  const localState = await readLocalOrdersState();
  const idx = localState.orders.findIndex((o) => o.id === updated.id || o.referenceCode === updated.referenceCode);
  if (idx !== -1) {
    localState.orders[idx] = updated;
    await writeLocalOrdersState(localState);
  }

  return updated;
}
