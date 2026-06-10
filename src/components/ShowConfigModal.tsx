'use client';

import { X, Copy, Check, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  configLink: string;
  username: string;
}

export default function ShowConfigModal({ isOpen, onClose, configLink, username }: Props) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(configLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      <div className="bg-neutral-950 border border-neutral-900 rounded-3xl shadow-2xl shadow-black/50 w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-slate-100">کانفیگ کاربر {username}</h2>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center">
          <div className="bg-white p-3 rounded-2xl shadow-lg mb-6">
            <QRCodeSVG 
              value={configLink} 
              size={200}
              level="M"
              includeMargin={false}
            />
          </div>

          <p className="text-sm text-neutral-400 mb-3 text-center">
            برای اتصال، این کد QR را در برنامه V2Ray/Nekobox اسکن کنید یا لینک زیر را کپی کنید.
          </p>

          <div className="w-full text-left bg-black border border-neutral-900 rounded-xl p-3 flex items-center gap-3">
            <div className="flex-1 overflow-hidden">
              <p className="text-xs text-neutral-400 font-mono truncate select-all" dir="ltr">
                {configLink}
              </p>
            </div>
            <button 
              onClick={handleCopy}
              className="shrink-0 p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
              title="کپی کانفیگ"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
