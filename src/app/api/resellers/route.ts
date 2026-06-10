import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export async function GET(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    const resellers = await cloudflareKV.getAllResellers();
    const sanitized = resellers.map((r: any) => {
      const { passwordHash, ...rest } = r;
      return rest;
    });
    return NextResponse.json({ success: true, resellers: sanitized });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    const { username, password, usersLimit } = await request.json();

    const uuid = crypto.randomUUID();
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newReseller = {
      id: uuid,
      username,
      passwordHash,
      usersLimit: usersLimit || 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    await cloudflareKV.put(`reseller:${uuid}`, newReseller);
    return NextResponse.json({ success: true, reseller: { id: uuid, username, usersLimit: newReseller.usersLimit, status: 'active', createdAt: newReseller.createdAt } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
