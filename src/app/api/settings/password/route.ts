import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    const { newPassword } = await request.json();
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await cloudflareKV.put('admin', { username: 'admin', password: hashedPassword });
    
    return NextResponse.json({ success: true, message: 'رمز عبور با موفقیت تغییر کرد' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
