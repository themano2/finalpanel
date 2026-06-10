import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authMiddleware';
import { cloudflareKV } from '@/lib/cloudflareKV';
import crypto from 'crypto';

function getFlagEmoji(countryCode: string) {
  if (!countryCode) return '';
  return countryCode.toUpperCase().replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
}

export async function GET(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    const servers = await cloudflareKV.getAllServers();
    return NextResponse.json({ success: true, servers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authRes = await requireAdmin(request);
  if (authRes.error) return authRes.error;

  try {
    const { name, ip, port, type, sni } = await request.json();

    if (!name || !ip || !port || !type) {
       return NextResponse.json({ success: false, message: 'لطفاً تمامی فیلدها را پر کنید.' }, { status: 400 });
    }

    let country = 'Unknown';
    let countryCode = '';
    let flag = '🌐';

    try {
      const geoRes = await fetch(`http://ip-api.com/json/${ip}`);
      const geoData = await geoRes.json();
      if (geoData.status === 'success') {
        country = geoData.country;
        countryCode = geoData.countryCode;
        flag = getFlagEmoji(countryCode);
      }
    } catch (e) {
      console.error('GeoIP lookup failed', e);
    }

    const uuid = crypto.randomUUID();
    const newServer = {
      id: uuid,
      name,
      ip,
      port,
      type,
      sni: sni || '',
      country,
      flag,
      createdAt: new Date().toISOString()
    };

    await cloudflareKV.put(`server:${uuid}`, newServer);
    return NextResponse.json({ success: true, server: newServer });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
