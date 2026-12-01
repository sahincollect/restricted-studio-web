import { NextResponse } from 'next/server';
import { finalizeAdminResponse, verifyAdminAuth } from '@/lib/admin-auth';
import { guardApiRequest } from '@/lib/security-server';
import { listAllOrdersAdmin } from '@/lib/orders-store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = guardApiRequest(request, 'admin_api');
  if (!guard.ok) return guard.response;

  const auth = await verifyAdminAuth(request);
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: 'Yetkisiz erişim.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const { orders, tableReady } = await listAllOrdersAdmin(120);
  return finalizeAdminResponse(request, auth, {
    success: true,
    tableReady,
    orders,
  });
}
