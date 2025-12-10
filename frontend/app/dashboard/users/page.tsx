'use client';

import { useState, useEffect } from 'react';
import { userService } from '@/services/dataService';
import Modal from '@/components/Modal';
import { FiInfo, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userService.getAllUsers(page, limit, search);
      const items = data?.items || data || [];
      const total = data?.total || 0;
      setUsers(Array.isArray(items) ? items : []);
      setTotal(total);
    } catch (err) {
      setError('Gagal memuat data pengguna');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDetail = (user: any) => {
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  const handleEdit = (user: any) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await userService.updateUser(selectedUser.id, formData);
      setIsEditOpen(false);
      fetchUsers();
    } catch (err) {
      setError('Gagal update pengguna');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus pengguna ini?')) return;
    try {
      await userService.deleteUser(id);
      fetchUsers();
    } catch (err) {
      setError('Gagal menghapus pengguna');
    }
  };

  const lastPage = Math.ceil(total / limit);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Manage Users</h1>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-3 text-gray-400" size={20} />
          <input type="text" placeholder="Cari pengguna..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-full px-4 py-2 pl-10 border border-gray-300 text-black rounded-lg" />
        </div>
      </div>
      
      {loading ? (
        <p className="text-center py-12 text-gray-500">Memuat data...</p>
      ) : (
        <>
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="w-full">
              <thead className="bg-gray-300 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Nama</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Role</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users && users.length > 0 ? (
                  users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-black text-sm">{user.name}</td>
                    <td className="px-6 py-4 text-black text-sm">{user.email}</td>
                    <td className="px-6 py-4 text-black text-sm"><span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">{user.role}</span></td>
                    <td className="px-6 py-4 text-black text-sm"><span className={`px-3 py-1 rounded-full text-xs ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{user.isActive ? 'Aktif' : 'Nonaktif'}</span></td>
                    <td className="px-6 py-4 text-black text-sm space-x-2">
                      <button onClick={() => handleDetail(user)} className="px-3 py-1 bg-blue-500 text-white rounded text-xs inline-flex items-center gap-1"><FiInfo size={14} />Detail</button>
                      <button onClick={() => handleEdit(user)} className="px-3 py-1 bg-yellow-500 text-white rounded text-xs inline-flex items-center gap-1"><FiEdit2 size={14} />Edit</button>
                      <button onClick={() => handleDelete(user.id)} className="px-3 py-1 bg-red-500 text-white rounded text-xs inline-flex items-center gap-1"><FiTrash2 size={14} />Hapus</button>
                    </td>
                  </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Tidak ada data</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <p className="text-sm text-gray-600">Total: {total} | Halaman {page} dari {lastPage || 1}</p>
            <div className="space-x-2">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 bg-gray-300 disabled:opacity-50 text-black rounded"> ← </button>
              <button onClick={() => setPage(Math.min(lastPage, page + 1))} disabled={page === lastPage} className="px-3 py-1 bg-gray-300 disabled:opacity-50 text-black rounded"> → </button>
            </div>
          </div>
        </>
      )}

      <Modal isOpen={isDetailOpen} title="Detail Pengguna" onClose={() => setIsDetailOpen(false)}>
        {selectedUser && (
          <div className="space-y-4">
            <div><p className="text-sm text-black font-medium">Nama</p><p className="font-semibold">{selectedUser.name}</p></div>
            <div><p className="text-sm text-black font-medium">Email</p><p className="font-semibold">{selectedUser.email}</p></div>
            <div><p className="text-sm text-black font-medium">Role</p><p className="font-semibold">{selectedUser.role}</p></div>
            <div><p className="text-sm text-black font-medium">Dibuat</p><p className="font-semibold">{new Date(selectedUser.createdAt).toLocaleString('id-ID')}</p></div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isEditOpen} title="Edit Pengguna" onClose={() => setIsEditOpen(false)}>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1 text-black">Nama</label><input type="text" value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Email</label><input type="email" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Role</label><select value={formData.role || ''} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="USER">User</option><option value="ADMIN">Admin</option></select></div>
          <button type="submit" disabled={submitLoading} className="w-full bg-blue-600 text-white py-2 rounded-lg">{submitLoading ? 'Menyimpan...' : 'Simpan'}</button>
        </form>
      </Modal>
    </div>
  );
}
