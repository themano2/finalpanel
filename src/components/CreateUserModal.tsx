'use client';

import { useState, useEffect } from 'react';
import { X, Copy, Check } from 'lucide-react';
import api from '@/lib/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateUserModal({ isOpen, onClose }: Props) {
  const [username, setUsername] = useState('');
  const [dataLimitGB, setDataLimitGB] = useState('50');
  const [expireDays, setExpireDays] = useState('30');
  const [loading, setLoading] = useState(false);
  const [resultLink, setResultLink] = useState('');
  const [copied, setCopied] = useState(false);
  
  const [servers, setServers] = useState<any[]>([]);
  const [selectedServerId, setSelectedServerId] = useState('');

  // Fetch servers when modal opens
  useEffect(() => {
    if (isOpen) {
      api.get('/servers').then(res => {
        if (res.data.success) {
          setServers(res.data.servers);
        }
      }).catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = {
        username,
        dataLimitGB: parseInt(dataLimitGB, 10),
        expireDays: parseInt(expireDays, 10)
      };
      if (selectedServerId !== '') {
        payload.serverId = selectedServerId;
      }
      const res = await api.post('/users', payload);
      
      if (res.data.success) {
        setResultLink(res.data.link);
      }
    } catch (error) {
      console.error('Error creating user:', error);
      alert('خطا در ایجاد کاربر');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resultLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetAndClose = () => {
    setUsername('');
    setDataLimitGB('50');
    setExpireDays('30');
    setResultLink('');
    onClose();
    // Reload page to see new user (in real app, use state management)
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-neutral-950 border border-neutral-900 rounded-2xl shadow-2xl shadow-black/50 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-neutral-900">
          <h2 className="text-xl font-bold text-slate-100">کاربر جدید</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {resultLink ? (
          <div className="p-6 space-y-6 text-center">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-neutral-200">کاربر با موفقیت ایجاد شد!</h3>
            
            <div className="text-left bg-black border border-neutral-900 rounded-xl p-4 flex items-center gap-3">
              <code className="text-xs text-neutral-400 flex-1 break-all select-all font-mono">
                {resultLink}
              </code>
              <button 
                onClick={handleCopy}
                className="shrink-0 p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            
            <button 
              onClick={resetAndClose}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-medium py-2.5 rounded-xl transition-colors"
            >
              بستن و بازگشت
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">نام کاربری</label>
              <input 
                type="text" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="مثلاً: ali_mobile"
                className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-2.5 text-neutral-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-600"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">حجم (GB)</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  value={dataLimitGB}
                  onChange={(e) => setDataLimitGB(e.target.value)}
                  className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-2.5 text-neutral-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                />
                <p className="text-[10px] text-neutral-500 mt-1">0 برای نامحدود</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">زمان (روز)</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  value={expireDays}
                  onChange={(e) => setExpireDays(e.target.value)}
                  className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-2.5 text-neutral-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                />
                <p className="text-[10px] text-neutral-500 mt-1">0 برای نامحدود</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">سرور تخصیص‌یافته</label>
              <select 
                value={selectedServerId}
                onChange={e => setSelectedServerId(e.target.value)}
                className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-2.5 text-neutral-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all appearance-none"
              >
                <option value="">☁️ کلودفلر ورکر (بدون سرور)</option>
                {servers.map(s => (
                  <option key={s.id} value={s.id}>{s.flag} {s.name} ({s.type.toUpperCase()})</option>
                ))}
              </select>
              <p className="text-[10px] text-neutral-500 mt-1">در صورت انتخاب سرور شخصی، کاربر روی વર્کر ساخته نمی‌شود.</p>
            </div>

            <div className="pt-4 flex gap-3">
              <button 
                type="button" 
                onClick={onClose}
                className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-white font-medium py-2.5 rounded-xl transition-colors"
              >
                انصراف
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-2.5 rounded-xl transition-colors shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'در حال ایجاد...' : 'ساخت کاربر'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
