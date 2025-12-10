'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import useAuthStore from '@/store/authStore';

export default function Sidebar() {
  const [open, setOpen] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const isActive = (path) => pathname === path;

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: '📊'
    },
    {
      name: 'Manage Users',
      path: '/dashboard/users',
      icon: '👥'
    },
    {
      name: 'Manage Employees',
      path: '/dashboard/employees',
      icon: '👔'
    }
  ];

  return (
    <div className={`${open ? 'w-64' : 'w-20'} bg-gray-900 text-white transition-all duration-300 min-h-screen flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h1 className={`text-xl font-bold ${!open && 'hidden'}`}>Dashboard</h1>
        <button
          onClick={() => setOpen(!open)}
          className="p-1 hover:bg-gray-800 rounded"
        >
          {open ? '←' : '→'}
        </button>
      </div>

      {/* User Info */}
      <div className={`p-4 border-b border-gray-700 ${!open && 'hidden'}`}>
        <p className="text-sm text-gray-400">Logged in as</p>
        <p className="font-semibold truncate">{user?.name || user?.email}</p>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              isActive(item.path)
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
            title={item.name}
          >
            <span className="text-xl">{item.icon}</span>
            <span className={!open ? 'hidden' : ''}>{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition ${
            !open && 'justify-center'
          }`}
          title="Logout"
        >
          <span className="text-xl">🚪</span>
          <span className={!open ? 'hidden' : ''}>Logout</span>
        </button>
      </div>
    </div>
  );
}
