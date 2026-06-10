import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';
import crypto from 'crypto';

export async function GET(request: Request) {
  const authRes = await requireAuth(request);
  if (authRes.error) return authRes.error;

  try {
    const allUsers = await cloudflareKV.getAllUsers();
    
    let filteredUsers = allUsers;
    if (authRes.user?.role !== 'admin') {
      filteredUsers = allUsers.filter((u: any) => u.resellerId === authRes.user?.id);
    }
    
    return NextResponse.json({ success: true, users: filteredUsers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authRes = await requireAuth(request);
  if (authRes.error) return authRes.error;

  try {
    const body = await request.json();
    const { username, dataLimit, expireDate, ipLimit, serverId } = body;
    
    // Check limits if reseller
    if (authRes.user?.role !== 'admin') {
      const reseller = await cloudflareKV.get(`reseller:${authRes.user?.id}`);
      if (!reseller) return NextResponse.json({ success: false, message: 'نماینده یافت نشد' }, { status: 404 });
      
      const allUsers = await cloudflareKV.getAllUsers();
      const myUsers = allUsers.filter((u: any) => u.resellerId === authRes.user?.id);
      if (reseller.usersLimit && myUsers.length >= reseller.usersLimit) {
        return NextResponse.json({ success: false, message: 'محدودیت تعداد کاربر نماینده پر شده است' }, { status: 403 });
      }
    }

    const uuid = crypto.randomUUID();
    let vlessLink = '';
    let assignedServerId = null;

    if (serverId) {
      // Use Custom VPS Server
      const assignedServer = await cloudflareKV.get(`server:${serverId}`);
      if (!assignedServer) return NextResponse.json({ success: false, message: 'سرور انتخابی یافت نشد' }, { status: 404 });
      
      const { ip, port, type, sni, flag } = assignedServer;
      assignedServerId = serverId;
      vlessLink = `vless://${uuid}@${ip}:${port}?security=tls&encryption=none&insecure=0&headerType=none&fp=chrome&type=${type}&allowInsecure=0&sni=${sni || ip}#${encodeURIComponent(username)} ${flag || ''}`;
    } else {
      // Use Cloudflare Worker
      let workerDomain = 'your-worker.workers.dev';
      let cleanIps = [''];
      
      const settings = await cloudflareKV.get('settings');
      if (settings) {
        if (settings.workerDomain) workerDomain = settings.workerDomain;
        if (settings.cleanIps) cleanIps = settings.cleanIps.split(',').map((ip: string) => ip.trim());
      }

      let address = cleanIps.length > 0 && cleanIps[0] !== '' 
        ? cleanIps[Math.floor(Math.random() * cleanIps.length)] 
        : 'YOUR_CLEAN_IP_HERE';
      
      vlessLink = `vless://${uuid}@${address}:443?encryption=none&security=tls&sni=${workerDomain}&fp=randomized&type=ws&host=${workerDomain}&fragment=10-20,10-20,tlshello&path=/#${encodeURIComponent(username)}`;
    }

    const expireDateFormatted = expireDate ? new Date(expireDate).toISOString() : null;

    const newUser = {
      id: uuid,
      username,
      dataLimit: dataLimit || 0,
      usedData: 0,
      expireDate: expireDateFormatted,
      ipLimit: ipLimit || 0,
      status: 'active',
      resellerId: authRes.user?.role === 'admin' ? null : authRes.user?.id,
      vlessLink,
      assignedServerId,
      createdAt: new Date().toISOString()
    };

    await cloudflareKV.put(`user:${uuid}`, newUser);
    return NextResponse.json({ success: true, user: newUser });
}
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
