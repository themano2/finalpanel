import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  const { id } = params;

  try {
    await cloudflareKV.delete(`reseller:${id}`);
    
    // Optional: Delete all users belonging to this reseller
    const users = await cloudflareKV.getAllUsers();
    for (const u of users) {
      if (u.resellerId === id) {
        await cloudflareKV.delete(`user:${u.id}`);
      }
    }

    return NextResponse.json({ success: true, message: 'نماینده و کاربران آن حذف شدند' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
