import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';

export async function GET(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    let settings = await cloudflareKV.get('settings');
    if (!settings) {
      settings = {
        workerDomain: 'misty-scene-1b3c.manimfzd4.workers.dev',
        cleanIps: 'zula.ir, speedtest.net, 104.17.156.12'
      };
    }
    
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    const body = await request.json();
    const { workerDomain, cleanIps } = body;
    const newSettings = { workerDomain, cleanIps };
    
    await cloudflareKV.put('settings', newSettings);
    
    return NextResponse.json({ success: true, settings: newSettings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
