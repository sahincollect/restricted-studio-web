import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const DISABLED_PAYLOAD = {
  success: false,
  message: 'Mesajlaşma özelliği devre dışı bırakılmıştır.',
};

export async function GET() {
  return NextResponse.json(DISABLED_PAYLOAD, {
    status: 410,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST() {
  return NextResponse.json(DISABLED_PAYLOAD, {
    status: 410,
    headers: { 'Cache-Control': 'no-store' },
  });
}
