'use client';

import { useState } from 'react';
import UsersTable from '@/components/UsersTable';
import CreateUserModal from '@/components/CreateUserModal';
import { UserPlus } from 'lucide-react';

export default function UsersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">مدیریت کاربران</h1>
          <p className="text-neutral-500 mt-2">مشاهده، ایجاد و مدیریت اکانت‌های پروکسی</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-cyan-500/20"
        >
          <UserPlus className="w-5 h-5" />
          <span>کاربر جدید</span>
        </button>
      </div>

      <div className="bg-neutral-950 border border-neutral-900 rounded-2xl shadow-lg shadow-slate-900/20 overflow-hidden">
        <UsersTable />
      </div>

      <CreateUserModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
