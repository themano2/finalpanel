import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret-123';

export async function requireAuth(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: NextResponse.json({ success: false, message: 'عدم دسترسی' }, { status: 401 }) };
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string, role: string };
    return { user: decoded };
  } catch (err) {
    return { error: NextResponse.json({ success: false, message: 'توکن نامعتبر است' }, { status: 401 }) };
  }
}

export async function requireAdmin(request: Request) {
  const authRes = await requireAuth(request);
  if (authRes.error) return authRes;

  if (authRes.user?.role !== 'admin') {
    return { error: NextResponse.json({ success: false, message: 'فقط ادمین دسترسی دارد' }, { status: 403 }) };
  }

  return authRes;
}
