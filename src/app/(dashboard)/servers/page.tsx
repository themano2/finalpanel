'use client';

import { useState, useEffect } from 'react';
import { Plus, Server, Trash2, Globe } from 'lucide-react';
import api from '@/lib/api';

interface ServerData {
  id: string;
  name: string;
  ip: string;
  port: number;
  type: string;
  sni: string;
  country: string;
  flag: string;
}

export default function ServersPage() {
  const [servers, setServers] = useState<ServerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newServer, setNewServer] = useState({ name: '', ip: '', port: 443, type: 'tcp', sni: '' });
  const [adding, setAdding] = useState(false);

  const fetchServers = async () => {
    try {
      const res = await api.get('/servers');
      if (res.data.success) setServers(res.data.servers);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const handleAddServer = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      await api.post('/servers', newServer);
      setShowAddModal(false);
      setNewServer({ name: '', ip: '', port: 443, type: 'tcp', sni: '' });
      fetchServers();
    } catch (e) {
      console.error(e);
      alert('خطا در افزودن سرور');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('آیا از حذف این سرور اطمینان دارید؟')) {
      try {
        await api.delete(`/servers/${id}`);
        fetchServers();
      } catch (e) {
        alert('خطا در حذف سرور');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Server className="w-6 h-6 text-cyan-400" />
            مدیریت سرورهای شخصی (VPS)
          </h1>
          <p className="text-neutral-400 mt-1">سرورهای مجازی خود را برای ساخت کانفیگ‌های مستقیم اضافه کنید.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
        >
          <Plus className="w-5 h-5" /> افزودن سرور
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-8 text-center text-neutral-500">در حال بارگذاری...</div>
        ) : servers.length === 0 ? (
          <div className="col-span-full p-12 text-center border-2 border-dashed border-neutral-800 rounded-2xl text-neutral-500">
            هیچ سروری یافت نشد. اولین سرور خود را اضافه کنید.
          </div>
        ) : (
          servers.map(server => (
            <div key={server.id} className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl hover:border-cyan-500/50 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center text-xl">
                    {server.flag || '🌐'}
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{server.name}</h3>
                    <p className="text-sm text-neutral-400 text-left" dir="ltr">{server.ip}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(server.id)} className="text-rose-500 hover:bg-rose-500/10 p-2 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-neutral-400">
                  <span>پورت:</span>
                  <span className="text-white font-mono">{server.port}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>نوع اتصال:</span>
                  <span className="text-white font-mono uppercase">{server.type}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>SNI فیک:</span>
                  <span className="text-white font-mono truncate max-w-[150px]">{server.sni || '-'}</span>
                </div>
                <div className="flex justify-between text-neutral-400 border-t border-neutral-800 pt-2 mt-2">
                  <span>کشور:</span>
                  <span className="text-white">{server.country}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-white mb-6">افزودن سرور جدید</h2>
            <form onSubmit={handleAddServer} className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-1">نام سرور (مثلاً: سرور هلند یک)</label>
                <input required type="text" value={newServer.name} onChange={e => setNewServer({...newServer, name: e.target.value})} className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl focus:border-cyan-500 text-white" />
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-1">آی‌پی سرور (Clean IP / VPS IP)</label>
                <input required type="text" value={newServer.ip} onChange={e => setNewServer({...newServer, ip: e.target.value})} className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl focus:border-cyan-500 text-white text-left" dir="ltr" placeholder="77.74.123.163" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">پورت</label>
                  <input required type="number" value={newServer.port} onChange={e => setNewServer({...newServer, port: parseInt(e.target.value)})} className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl focus:border-cyan-500 text-white text-left" dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">نوع شبکه (Network)</label>
                  <select value={newServer.type} onChange={e => setNewServer({...newServer, type: e.target.value})} className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl focus:border-cyan-500 text-white">
                    <option value="tcp">TCP (مستقیم/SNI)</option>
                    <option value="ws">WebSocket (WS)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-neutral-400 mb-1">SNI (Fake Domain) - اختیاری</label>
                <input type="text" value={newServer.sni} onChange={e => setNewServer({...newServer, sni: e.target.value})} className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl focus:border-cyan-500 text-white text-left" dir="ltr" placeholder="cdn.example.com" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl transition-colors">انصراف</button>
                <button type="submit" disabled={adding} className="flex-1 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl transition-colors">
                  {adding ? 'در حال بررسی لوکیشن...' : 'افزودن'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
