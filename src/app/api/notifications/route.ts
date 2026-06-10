import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';

export async function GET(request: Request) {
  const authRes = await requireAuth(request);
  if (authRes.error) return authRes.error;

  try {
    const allUsers = await cloudflareKV.getAllUsers();
    let users = allUsers;
    
    if (authRes.user?.role !== 'admin') {
      users = allUsers.filter((u: any) => u.resellerId === authRes.user?.id);
    }

    const notifications = [];
    const now = new Date();

    for (const u of users) {
      // Check expiration
      if (u.expireDate) {
        const exp = new Date(u.expireDate);
        const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays > 0 && diffDays <= 3) {
          notifications.push({
            id: `exp-${u.id}`,
            title: 'هشدار انقضا',
            message: `اشتراک کاربر ${u.username} تا ${diffDays} روز دیگر منقضی می‌شود.`,
            type: 'warning',
            date: now.toISOString(),
            read: false
          });
        }
      }

      // Check data usage
      if (u.dataLimit && u.usedData) {
        const percent = (u.usedData / u.dataLimit) * 100;
        if (percent >= 80 && percent < 100) {
          notifications.push({
            id: `data-${u.id}`,
            title: 'هشدار حجم',
            message: `کاربر ${u.username} بیش از ۸۰٪ حجم خود را مصرف کرده است.`,
            type: 'warning',
            date: now.toISOString(),
            read: false
          });
        }
      }
    }

    return NextResponse.json({ success: true, notifications });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
