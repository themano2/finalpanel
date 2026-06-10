import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const authRes = await requireAuth(request);
  if (authRes.error) return authRes.error;

  const { id } = params;

  try {
    const user = await cloudflareKV.get(`user:${id}`);
    if (!user) {
      return NextResponse.json({ success: false, message: 'کاربر یافت نشد' }, { status: 404 });
    }

    // Check permissions
    if (authRes.user?.role !== 'admin' && user.resellerId !== authRes.user?.id) {
      return NextResponse.json({ success: false, message: 'عدم دسترسی به این کاربر' }, { status: 403 });
    }

    await cloudflareKV.delete(`user:${id}`);
    return NextResponse.json({ success: true, message: 'کاربر با موفقیت حذف شد' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
