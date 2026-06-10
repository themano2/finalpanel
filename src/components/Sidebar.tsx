'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Settings, Briefcase, ShieldAlert, Server } from 'lucide-react';
import { useState, useEffect } from 'react';

const baseNavItems = [
  { name: 'داشبورد', href: '/', icon: LayoutDashboard },
  { name: 'مدیریت کاربران', href: '/users', icon: Users },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [navItems, setNavItems] = useState(baseNavItems);

  useEffect(() => {
    let role = localStorage.getItem('user_role');
    const adminUsername = localStorage.getItem('admin_username');
    
    // Fallback for old sessions that didn't save user_role
    if (!role && adminUsername === 'admin') {
      role = 'admin';
      localStorage.setItem('user_role', 'admin');
    }

    if (role === 'admin') {
      setNavItems([
        ...baseNavItems,
        { name: 'مدیریت سرورها', href: '/servers', icon: Server },
        { name: 'مدیریت نمایندگان', href: '/resellers', icon: Briefcase },
        { name: 'تنظیمات کلودفلر', href: '/settings', icon: Settings }
      ]);
    }
  }, []);

  return (
    <aside className="w-64 bg-neutral-950 border-l border-neutral-900 flex flex-col hidden lg:flex relative z-10 shadow-2xl h-full sticky top-0">
      <div className="h-16 flex items-center px-6 border-b border-neutral-900 text-cyan-400 font-bold text-xl gap-2">
        <ShieldAlert className="w-6 h-6" />
        <span>NetWay Panel</span>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-400' 
                  : 'text-neutral-400 hover:bg-neutral-900/50 hover:text-neutral-200'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-neutral-500 group-hover:text-neutral-300'}`} />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-neutral-900 text-xs text-neutral-500 text-center">
        نسخه ۱.۰.۰
      </div>
    </aside>
  );
}
