'use client';

import { useState, useEffect } from 'react';
import { Save, Lock, Globe, Network } from 'lucide-react';
import api from '@/lib/api';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    workerDomain: '',
    cleanIps: '',
    proxyIps: ''
  });
  const [password, setPassword] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.success) {
          setSettings({
            workerDomain: res.data.settings.workerDomain || '',
            cleanIps: res.data.settings.cleanIps || '',
            proxyIps: res.data.settings.proxyIps || ''
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadSettings();
  }, []);

  const saveSettings = async () => {
    try {
      setLoading(true);
      const res = await api.post('/settings', settings);
      if (res.data.success) {
        setMessage({ type: 'success', text: 'تنظیمات با موفقیت ذخیره شد.' });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: 'خطا در ذخیره تنظیمات.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const changePassword = async () => {
    if (password.newPassword !== password.confirmPassword) {
      setMessage({ type: 'error', text: 'رمزهای عبور یکسان نیستند.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }
    
    try {
      setLoading(true);
      const res = await api.post('/settings/password', { newPassword: password.newPassword });
      if (res.data.success) {
        setMessage({ type: 'success', text: 'رمز عبور با موفقیت تغییر کرد.' });
        setPassword({ newPassword: '', confirmPassword: '' });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: 'خطا در تغییر رمز عبور.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">تنظیمات پنل</h1>
        <p className="text-neutral-400">مدیریت دامنه‌ها، آی‌پی‌های تمیز و امنیت پنل</p>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-sm ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
          {message.text}
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Cloudflare Settings */}
        <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-neutral-800/50 pb-4">
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-white">تنظیمات کلودفلر</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">دامنه ورکر (Worker Domain)</label>
              <input
                type="text"
                value={settings.workerDomain}
                onChange={(e) => setSettings({ ...settings, workerDomain: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-800 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-neutral-200 text-left"
                dir="ltr"
                placeholder="example.workers.dev"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">آی‌پی‌های تمیز (Clean IPs)</label>
              <textarea
                value={settings.cleanIps}
                onChange={(e) => setSettings({ ...settings, cleanIps: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-800 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-neutral-200 text-left"
                dir="ltr"
                rows={2}
                placeholder="zula.ir, speedtest.net, 104.17.156.12"
              />
              <p className="text-xs text-neutral-500 mt-2">با کاما (,) جدا کنید.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">پراکسی آی‌پی (Proxy IPs - ویژه گذر از فیلترینگ سخت)</label>
              <textarea
                value={settings.proxyIps}
                onChange={(e) => setSettings({ ...settings, proxyIps: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-800 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-neutral-200 text-left"
                dir="ltr"
                rows={2}
                placeholder="1.2.3.4, 5.6.7.8"
              />
              <p className="text-xs text-amber-500/80 mt-2">اختیاری: آی‌پی‌های سرور پراکسی برای دور زدن فیلترینگ شدید (مثل Nova Proxy). با کاما جدا کنید.</p>
            </div>

            <button
              onClick={saveSettings}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-600 hover:bg-indigo-700 text-white rounded-xl transition-all font-medium disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> ذخیره تنظیمات کلودفلر
            </button>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-neutral-800/50 pb-4">
            <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-lg">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-white">امنیت و رمز عبور</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">رمز عبور جدید</label>
              <input
                type="password"
                value={password.newPassword}
                onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-800 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-neutral-200"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">تکرار رمز عبور</label>
              <input
                type="password"
                value={password.confirmPassword}
                onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-950/50 border border-neutral-800 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 text-neutral-200"
                dir="ltr"
              />
            </div>

            <button
              onClick={changePassword}
              disabled={loading || !password.newPassword}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-all font-medium disabled:opacity-50"
            >
              <Lock className="w-4 h-4" /> تغییر رمز عبور
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
