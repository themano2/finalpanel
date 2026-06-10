'use client';

import { useState, useEffect } from 'react';
import { UserPlus, Trash2, Users } from 'lucide-react';
import api from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';

export default function ResellersPage() {
  const [resellers, setResellers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReseller, setNewReseller] = useState({ username: '', password: '', quotaUsers: 50 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchResellers = async () => {
    try {
      const res = await api.get('/resellers');
      if (res.data.success) {
        setResellers(res.data.resellers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResellers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/resellers', newReseller);
      if (res.data.success) {
        setIsModalOpen(false);
        setNewReseller({ username: '', password: '', quotaUsers: 50 });
        fetchResellers();
        setMessage({ type: 'success', text: 'نماینده با موفقیت ساخته شد.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'خطا در ساخت نماینده' });
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این نماینده مطمئن هستید؟')) return;
    try {
      await api.delete(`/resellers/${id}`);
      fetchResellers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">مدیریت نمایندگان</h1>
          <p className="text-neutral-400">لیست نماینده‌ها و میزان سهمیه ساخت کاربر</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-cyan-500/20"
        >
          <UserPlus className="w-5 h-5" /> افزودن نماینده
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-sm ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-neutral-950 border border-neutral-900 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm text-neutral-300">
            <thead className="text-xs text-neutral-400 bg-neutral-950/50 border-b border-neutral-900 uppercase">
              <tr>
                <th className="px-6 py-5 font-semibold rounded-tr-3xl">نام کاربری</th>
                <th className="px-6 py-5 font-semibold">سهمیه مجاز</th>
                <th className="px-6 py-5 font-semibold">کاربران ساخته شده</th>
                <th className="px-6 py-5 font-semibold">تاریخ ایجاد</th>
                <th className="px-6 py-5 font-semibold text-center rounded-tl-3xl">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-neutral-500">در حال بارگذاری...</td>
                </tr>
              ) : resellers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-neutral-500">هیچ نماینده‌ای یافت نشد</td>
                </tr>
              ) : (
                resellers.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-900/20 transition-colors group">
                    <td className="px-6 py-4 font-medium text-neutral-200">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                          <Users className="w-4 h-4" />
                        </div>
                        {r.username}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-mono">{r.quotaUsers} کاربر</td>
                    <td className="px-6 py-4 text-sky-400 font-mono">{r.createdUsersCount} کاربر</td>
                    <td className="px-6 py-4 text-neutral-400">
                      {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true, locale: faIR })}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handleDelete(r.id)}
                        className="p-2 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="حذف نماینده"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-neutral-950 border border-neutral-900 rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 p-6">
            <h3 className="text-xl font-bold text-white mb-6">ساخت نماینده جدید</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-2">نام کاربری</label>
                <input
                  type="text"
                  required
                  value={newReseller.username}
                  onChange={e => setNewReseller({ ...newReseller, username: e.target.value })}
                  className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-3 text-neutral-200"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-2">رمز عبور</label>
                <input
                  type="password"
                  required
                  value={newReseller.password}
                  onChange={e => setNewReseller({ ...newReseller, password: e.target.value })}
                  className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-3 text-neutral-200"
                />
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-2">سقف مجاز (تعداد کاربر)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newReseller.quotaUsers}
                  onChange={e => setNewReseller({ ...newReseller, quotaUsers: parseInt(e.target.value) || 0 })}
                  className="w-full bg-black border border-neutral-900 rounded-xl px-4 py-3 text-neutral-200 text-left"
                  dir="ltr"
                />
              </div>
              <div className="flex gap-3 pt-4 border-t border-neutral-900">
                <button type="submit" className="flex-1 bg-cyan-600 text-white rounded-xl py-3 hover:bg-cyan-500 transition-colors">
                  ساخت نماینده
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-neutral-900 text-neutral-300 rounded-xl py-3 hover:bg-neutral-800 transition-colors">
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
