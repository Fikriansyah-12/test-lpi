'use client';

import useAuthStore from '@/store/authStore';
import Link from 'next/link';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Selamat datang, {user?.name || 'User'}! 👋
        </h1>
        <p className="text-gray-600">Kelola data pengguna dan karyawan Anda</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Users Card */}
        <Link href="/dashboard/users" className="group">
          <div className="bg-linear-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white cursor-pointer hover:shadow-xl transition transform group-hover:-translate-y-1">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-xl font-bold mb-2">Manage Users</h3>
            <p className="text-blue-100">Kelola data pengguna sistem</p>
          </div>
        </Link>

        {/* Employees Card */}
        <Link href="/dashboard/employees" className="group">
          <div className="bg-linear-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white cursor-pointer hover:shadow-xl transition transform group-hover:-translate-y-1">
            <div className="text-4xl mb-4">👔</div>
            <h3 className="text-xl font-bold mb-2">Manage Employees</h3>
            <p className="text-green-100">Kelola data karyawan perusahaan</p>
          </div>
        </Link>

        {/* Profile Card */}
        <div className="bg-linear-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="text-4xl mb-4">⚙️</div>
          <h3 className="text-xl font-bold mb-2">Profile</h3>
          <p className="text-purple-100">{user?.email}</p>
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Stats</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <p className="text-gray-600 text-sm font-semibold">Role</p>
            <p className="text-2xl font-bold text-gray-800">{user?.role || 'USER'}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <p className="text-gray-600 text-sm font-semibold">Status</p>
            <p className="text-2xl font-bold text-gray-800">Aktif</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <p className="text-gray-600 text-sm font-semibold">Login Terakhir</p>
            <p className="text-2xl font-bold text-gray-800">{user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString('id-ID') : '-'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
