import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cloudflareKV } from '@/lib/cloudflareKV';

const JWT_SECRET = process.env.JWT_SECRET || 'secret-123';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    // 1. Check Admin
    if (username === 'admin') {
      const admin = await cloudflareKV.get('admin');
      if (admin) {
        const isMatch = await bcrypt.compare(password, admin.password);
        if (isMatch) {
          const token = jwt.sign({ id: 'admin', role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
          return NextResponse.json({ success: true, token, user: { username: 'admin', role: 'admin' } });
        }
      }
    }

    // 2. Check Reseller
    const resellers = await cloudflareKV.getAllResellers();
    const reseller = resellers.find((r: any) => r.username === username);

    if (reseller && reseller.status === 'active') {
      const isMatch = await bcrypt.compare(password, reseller.passwordHash);
      if (isMatch) {
        const token = jwt.sign({ id: reseller.id, role: 'reseller' }, JWT_SECRET, { expiresIn: '1d' });
        return NextResponse.json({ success: true, token, user: { username: reseller.username, role: 'reseller', id: reseller.id } });
      }
    }

    return NextResponse.json({ success: false, message: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'خطای سرور', error: error.message }, { status: 500 });
  }
}
