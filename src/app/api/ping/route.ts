import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/authMiddleware';
import net from 'net';

export async function POST(request: Request) {
  const authRes = await requireAuth(request);
  if (authRes.error) return authRes.error;

  try {
    const { address, port } = await request.json();

    if (!address || !port) {
      return NextResponse.json({ success: false, message: 'آدرس یا پورت نامعتبر' }, { status: 400 });
    }

    const isReachable = await checkTcpPing(address, port, 3000);
    return NextResponse.json({ success: true, isReachable });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

function checkTcpPing(host: string, port: number, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let isFinished = false;

    socket.setTimeout(timeoutMs);

    socket.on('connect', () => {
      if (!isFinished) {
        isFinished = true;
        socket.destroy();
        resolve(true);
      }
    });

    socket.on('timeout', () => {
      if (!isFinished) {
        isFinished = true;
        socket.destroy();
        resolve(false);
      }
    });

    socket.on('error', () => {
      if (!isFinished) {
        isFinished = true;
        socket.destroy();
        resolve(false);
      }
    });

    socket.connect(port, host);
  });
}
