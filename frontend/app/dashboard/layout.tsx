'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import useAuthStore from '@/store/authStore';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const restore = useAuthStore((state) => state.restore);
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    // Restore auth state dari localStorage
    const isAuth = restore();
    
    // Cek jika tidak authenticated, redirect ke login
    if (!isAuth && !token) {
      router.push('/login');
    }
  }, []);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
