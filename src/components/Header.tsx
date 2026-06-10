'use client';

import { Bell, Search, UserCircle, LogOut, Activity } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';

export default function Header() {
  const router = useRouter();
  const [adminUsername, setAdminUsername] = useState('مدیر سیستم');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [ping, setPing] = useState<number | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = localStorage.getItem('admin_username');
    if (user) setAdminUsername(user);

    const fetchNotifs = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data.success) {
          setNotifications(res.data.notifications);
        }
      } catch (err) {}
    };
    fetchNotifs();
    
    const interval = setInterval(fetchNotifs, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const checkPing = async () => {
      try {
        const start = Date.now();
        await fetch('https://misty-scene-1b3c.manimfzd4.workers.dev', { mode: 'no-cors' });
        const end = Date.now();
        setPing(end - start);
      } catch (e) {
        setPing(-1);
      }
    };
    checkPing();
    const pingInterval = setInterval(checkPing, 5000);
    return () => clearInterval(pingInterval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin_username');
    localStorage.removeItem('user_role');
    router.push('/login');
  };

  const getPingColor = (p: number) => {
    if (p < 0) return 'text-neutral-500';
    if (p < 150) return 'text-emerald-400';
    if (p < 300) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <header className="h-16 bg-neutral-950 border-b border-neutral-900 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input 
            type="text" 
            placeholder="جستجوی کاربر..." 
            className="w-full bg-black border border-neutral-900 rounded-full py-2 pr-10 pl-4 text-sm focus:outline-none focus:border-cyan-500/50 text-neutral-200 placeholder:text-neutral-600"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4 pl-4 relative">
        
        {/* Ping Indicator */}
        <div className="flex items-center gap-2 px-3 py-1 bg-black rounded-full border border-neutral-900 text-xs font-mono font-medium" title="Worker Server Ping">
          <Activity className={`w-3.5 h-3.5 ${ping !== null ? getPingColor(ping) : 'text-neutral-500'}`} />
          <span className={ping !== null ? getPingColor(ping) : 'text-neutral-500'}>
            {ping === null ? '...' : ping === -1 ? 'Error' : `${ping}ms`}
          </span>
        </div>

        <div ref={notifRef}>
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-neutral-400 hover:text-neutral-200 transition-colors rounded-full hover:bg-neutral-900"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-neutral-900 animate-pulse"></span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute left-16 top-14 w-80 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
              <div className="bg-neutral-950 px-4 py-3 border-b border-neutral-800 flex justify-between items-center">
                <h3 className="text-neutral-200 font-medium">اعلانات سیستم</h3>
                <span className="bg-cyan-500/20 text-cyan-400 text-xs px-2 py-0.5 rounded-full">{notifications.length}</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-neutral-500 text-sm">هیچ اعلان جدیدی ندارید</div>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className="p-4 border-b border-neutral-800/50 hover:bg-neutral-800/30 transition-colors">
                      <div className={`text-sm font-medium mb-1 ${n.type === 'danger' ? 'text-rose-400' : 'text-amber-400'}`}>
                        {n.title}
                      </div>
                      <div className="text-xs text-neutral-400">{n.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-neutral-900 mx-2"></div>
        <div className="flex items-center gap-2 text-neutral-300">
          <UserCircle className="w-8 h-8 text-cyan-400" />
          <div className="flex flex-col items-start hidden sm:flex">
            <span className="text-sm font-medium">{adminUsername}</span>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> آنلاین</span>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="p-2 ml-2 text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors rounded-xl"
          title="خروج از سیستم"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
