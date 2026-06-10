import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  const { id } = params;

  try {
    await cloudflareKV.delete(`server:${id}`);
    return NextResponse.json({ success: true, message: 'سرور با موفقیت حذف شد' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
