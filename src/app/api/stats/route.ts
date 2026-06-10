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

    const totalUsers = users.length;
    const activeUsers = users.filter((u: any) => u.status === 'active').length;
    const inactiveUsers = totalUsers - activeUsers;
    
    // Total bandwidth in bytes
    const totalBandwidthUsed = users.reduce((acc: number, u: any) => acc + (u.usedData || 0), 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalBandwidthUsed
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
