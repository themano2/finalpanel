'use client';

import { useState, useEffect } from 'react';
import { MoreVertical, CheckCircle2, XCircle, Clock, Copy, Trash2, QrCode, Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';
import api from '@/lib/api';
import ShowConfigModal from './ShowConfigModal';

interface User {
  id: string;
  username: string;
  dataLimit: string;
  usedTraffic: string;
  expireDate: string | null;
  status: string;
  createdAt: string;
  vlessLink: string;
}

export default function UsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<{username: string, link: string} | null>(null);
  const [pings, setPings] = useState<Record<string, number | 'loading' | 'error'>>({});

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // Refresh every 30s
    const interval = setInterval(fetchUsers, 30000);
    return () => clearInterval(interval);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('لینک کپی شد!');
  };

  const deleteUser = async (id: string) => {
    if (confirm('آیا از حذف این کاربر اطمینان دارید؟')) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (error) {
        console.error('Failed to delete user:', error);
      }
    }
  };

  const pingConfig = async (id: string, link: string) => {
    setPings(prev => ({ ...prev, [id]: 'loading' }));
    try {
      const match = link.match(/@([^:]+):/);
      if (!match) throw new Error('Invalid link');
      const address = match[1];
      
      const res = await api.post('/ping', { address });
      if (res.data.success) {
        setPings(prev => ({ ...prev, [id]: res.data.ms }));
      } else {
        throw new Error(res.data.message);
      }
    } catch (e) {
      setPings(prev => ({ ...prev, [id]: 'error' }));
    }
  };

  const formatBytes = (bytesStr: string) => {
    const bytes = parseInt(bytesStr, 10);
    if (bytes === 0) return '0 GB';
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(2)} GB`;
  };

  if (loading) {
    return <div className="p-8 text-center text-neutral-500">در حال بارگذاری کاربران...</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-right">
        <thead>
          <tr className="bg-black/50 text-neutral-400 text-sm border-b border-neutral-900">
            <th className="font-medium p-4">کاربر</th>
            <th className="font-medium p-4">مصرف ترافیک</th>
            <th className="font-medium p-4">انقضا</th>
            <th className="font-medium p-4">وضعیت</th>
            <th className="font-medium p-4 text-left">عملیات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {users.map((user) => {
            const isUnlimited = user.dataLimit === '0';
            const usagePercent = isUnlimited 
              ? 0 
              : (parseInt(user.usedTraffic) / parseInt(user.dataLimit)) * 100;
              
            return (
              <tr key={user.id} className="hover:bg-neutral-900/30 transition-colors group">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-bold uppercase relative">
                      {user.username.charAt(0)}
                      {user.vlessLink && user.vlessLink.split('#')[1] && decodeURIComponent(user.vlessLink.split('#')[1]).split(' ').length > 1 && (
                        <span className="absolute -bottom-1 -right-1 text-sm bg-neutral-900 rounded-full border border-neutral-800 leading-none">
                          {decodeURIComponent(user.vlessLink.split('#')[1]).split(' ')[1]}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-neutral-200">{user.username}</div>
                      <div className="text-xs text-neutral-500 font-mono mt-0.5" title={user.id}>
                        {user.id.substring(0, 8)}...
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex flex-col gap-1.5 w-48">
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-300">{formatBytes(user.usedTraffic)}</span>
                      <span className="text-neutral-500">{isUnlimited ? 'نامحدود' : formatBytes(user.dataLimit)}</span>
                    </div>
                    <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${usagePercent > 80 ? 'bg-rose-500' : usagePercent > 50 ? 'bg-amber-500' : 'bg-cyan-500'}`}
                        style={{ width: `${Math.min(usagePercent, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 text-neutral-300 text-sm">
                    <Clock className="w-4 h-4 text-neutral-500" />
                    {user.expireDate 
                      ? formatDistanceToNow(new Date(user.expireDate), { addSuffix: true, locale: faIR })
                      : 'نامحدود'}
                  </div>
                </td>
                <td className="p-4">
                  {user.status === 'active' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" /> فعال
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 text-xs font-medium border border-rose-500/20">
                      <XCircle className="w-3.5 h-3.5" /> {user.status === 'expired' ? 'منقضی' : 'غیرفعال'}
                    </span>
                  )}
                </td>
                <td className="p-4 text-left">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => setSelectedUser({ username: user.username, link: user.vlessLink })}
                      className="p-2 text-neutral-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors"
                      title="نمایش QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => pingConfig(user.id, user.vlessLink)}
                      className={`p-2 rounded-lg transition-colors flex items-center gap-1 text-xs font-mono font-medium ${
                        pings[user.id] === 'loading' ? 'text-amber-400 bg-amber-500/10' :
                        pings[user.id] === 'error' ? 'text-rose-400 bg-rose-500/10' :
                        typeof pings[user.id] === 'number' ? 'text-emerald-400 bg-emerald-500/10' :
                        'text-neutral-400 hover:text-cyan-400 hover:bg-cyan-500/10'
                      }`}
                      title="تست پینگ کانفیگ"
                    >
                      <Activity className={`w-4 h-4 ${pings[user.id] === 'loading' ? 'animate-pulse' : ''}`} />
                      {typeof pings[user.id] === 'number' && <span>{pings[user.id]}ms</span>}
                      {pings[user.id] === 'error' && <span>Err</span>}
                    </button>
                    <button 
                      onClick={() => copyToClipboard(user.vlessLink)}
                      className="p-2 text-neutral-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors"
                      title="کپی لینک کانفیگ"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteUser(user.id)}
                      className="p-2 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="حذف کاربر"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-neutral-500">
                هیچ کاربری یافت نشد.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {selectedUser && (
        <ShowConfigModal 
          isOpen={!!selectedUser} 
          onClose={() => setSelectedUser(null)} 
          configLink={selectedUser.link} 
          username={selectedUser.username} 
        />
      )}
    </div>
  );
}
