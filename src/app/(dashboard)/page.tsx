'use client';

import { Activity, Users, Zap, Server, HardDrive, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function DashboardHome() {
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTrafficUsed: 0,
    totalTrafficLimit: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/stats');
        if (res.data.success) {
          setStatsData(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to load stats', err);
      }
    };
    fetchStats();
  }, []);

  const formatGB = (bytes: number) => (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';

  const stats = [
    { name: 'کاربران فعال', value: statsData.activeUsers.toString(), icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { name: 'ترافیک مصرفی کل', value: formatGB(statsData.totalTrafficUsed), icon: Activity, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { name: 'مجموع کاربران', value: statsData.totalUsers.toString(), icon: Shield, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { name: 'محدودیت ترافیک', value: formatGB(statsData.totalTrafficLimit), icon: HardDrive, color: 'text-sky-400', bg: 'bg-sky-400/10' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">داشبورد</h1>
        <p className="text-neutral-500 mt-2">خلاصه وضعیت سیستم و کاربران</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-neutral-950 border border-neutral-900 rounded-2xl p-6 shadow-lg shadow-slate-900/20 hover:border-neutral-800 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-400">{stat.name}</p>
                <p className="text-3xl font-bold text-slate-100 mt-2">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart Placeholder */}
      <div className="bg-neutral-950 border border-neutral-900 rounded-2xl p-6 shadow-lg shadow-slate-900/20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-100">نمودار مصرف ترافیک (۷ روز گذشته)</h2>
          <select className="bg-black border border-neutral-900 rounded-lg px-3 py-1 text-sm text-neutral-300 focus:outline-none focus:border-cyan-500/50">
            <option>این هفته</option>
            <option>ماه گذشته</option>
          </select>
        </div>
        <div className="h-64 flex items-center justify-center border border-dashed border-neutral-900 rounded-xl bg-black/50">
          <p className="text-neutral-500 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            در حال بارگذاری داده‌های نمودار...
          </p>
        </div>
      </div>
    </div>
  );
}
