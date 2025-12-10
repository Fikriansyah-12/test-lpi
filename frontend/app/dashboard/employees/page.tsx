'use client';

import { useState, useEffect } from 'react';
import { employeeService } from '@/services/dataService';
import Modal from '@/components/Modal';
import { FiInfo, FiEdit2, FiTrash2, FiSearch, FiUserPlus } from 'react-icons/fi';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, [page, search]);

  const fetchEmployees = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await employeeService.getAllEmployees(page, limit, search);
      // Handle both response structures
      const items = data?.items || data || [];
      const total = data?.total || 0;
      setEmployees(Array.isArray(items) ? items : []);
      setTotal(total);
    } catch (err) {
      setError('Gagal memuat data karyawan');
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setFormData({...formData, photo: file});
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await employeeService.createEmployee(formData);
      setIsCreateOpen(false);
      setFormData({});
      setPhotoPreview('');
      fetchEmployees();
    } catch (err) {
      setError('Gagal membuat karyawan');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (emp: any) => {
    setSelectedEmployee(emp);
    setFormData({ fullName: emp.fullName, email: emp.email, phone: emp.phone, position: emp.position, address: emp.address });
    setPhotoPreview(emp.photoPath || '');
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await employeeService.updateEmployee(selectedEmployee.id, formData);
      if (formData.photo instanceof File) {
        await employeeService.uploadPhoto(selectedEmployee.id, formData.photo);
      }
      setIsEditOpen(false);
      fetchEmployees();
    } catch (err) {
      setError('Gagal update karyawan');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus karyawan ini?')) return;
    try {
      await employeeService.deleteEmployee(id);
      fetchEmployees();
    } catch (err) {
      setError('Gagal menghapus karyawan');
    }
  };

  const handleDetail = (emp: any) => {
    setSelectedEmployee(emp);
    setIsDetailOpen(true);
  };

  const lastPage = Math.ceil(total / limit);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Manage Employees</h1>
        <button onClick={() => { setFormData({}); setPhotoPreview(''); setIsCreateOpen(true); }} className="px-4 py-2 bg-green-600 text-white rounded-lg inline-flex items-center gap-2"><FiUserPlus size={18} />Tambah Karyawan</button>
      </div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-3 text-gray-400" size={20} />
          <input type="text" placeholder="Cari karyawan..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-full px-4 py-2 pl-10 text-gray-800 border rounded-lg" />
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
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Foto</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Nama</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Posisi</th>
                  <th className="px-6 py-3 text-left text-black text-sm font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4"><img src={emp.photoPath || ''} alt={emp.fullName} className="w-10 h-10 rounded-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} /></td>
                    <td className="px-6 text-black py-4 text-sm">{emp.fullName}</td>
                    <td className="px-6 text-black py-4 text-sm">{emp.email || '-'}</td>
                    <td className="px-6 text-black py-4 text-sm">{emp.position || '-'}</td>
                    <td className="px-6 text-black py-4 text-sm space-x-2">
                      <button onClick={() => handleDetail(emp)} className="px-3 py-1 bg-blue-500 text-white rounded text-xs inline-flex items-center gap-1"><FiInfo size={14} />Detail</button>
                      <button onClick={() => handleEdit(emp)} className="px-3 py-1 bg-yellow-500 text-white rounded text-xs inline-flex items-center gap-1"><FiEdit2 size={14} />Edit</button>
                      <button onClick={() => handleDelete(emp.id)} className="px-3 py-1 bg-red-500 text-white rounded text-xs inline-flex items-center gap-1"><FiTrash2 size={14} />Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <p className="text-sm text-gray-600">Total: {total} | Halaman {page} dari {lastPage || 1}</p>
            <div className="space-x-2">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 bg-gray-300 disabled:opacity-50 rounded"> ← </button>
              <button onClick={() => setPage(Math.min(lastPage, page + 1))} disabled={page === lastPage} className="px-3 py-1 bg-gray-300 disabled:opacity-50 rounded"> → </button>
            </div>
          </div>
        </>
      )}

      <Modal isOpen={isDetailOpen} title="Detail Karyawan" onClose={() => setIsDetailOpen(false)}>
        {selectedEmployee && (
          <div className="space-y-4">
            {selectedEmployee.photoPath && <img src={selectedEmployee.photoPath} alt={selectedEmployee.fullName} className="w-32 h-32 rounded-lg object-cover mx-auto" />}
            <div><p className="text-sm text-black font-medium">Nama</p><p className="font-semibold">{selectedEmployee.fullName}</p></div>
            <div><p className="text-sm text-black font-medium">Email</p><p className="font-semibold">{selectedEmployee.email || '-'}</p></div>
            <div><p className="text-sm text-black font-medium">Posisi</p><p className="font-semibold">{selectedEmployee.position || '-'}</p></div>
            <div><p className="text-sm text-black font-medium">Alamat</p><p className="font-semibold">{selectedEmployee.address || '-'}</p></div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isCreateOpen} title="Tambah Karyawan" onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1 text-black">Nama Lengkap *</label><input type="text" value={formData.fullName || ''} onChange={(e) => setFormData({...formData, fullName: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Email</label><input type="email" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Posisi</label><input type="text" value={formData.position || ''} onChange={(e) => setFormData({...formData, position: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Foto</label><input type="file" accept="image/*" onChange={handlePhotoChange} className="w-full px-3 py-2 border rounded-lg" />{photoPreview && <img src={photoPreview} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />}</div>
          <button type="submit" disabled={submitLoading} className="w-full bg-green-600 text-white py-2 rounded-lg">{submitLoading ? 'Menambahkan...' : 'Tambah'}</button>
        </form>
      </Modal>

      <Modal isOpen={isEditOpen} title="Edit Karyawan" onClose={() => setIsEditOpen(false)}>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div><label className="block text-sm font-medium mb-1 text-black">Nama Lengkap</label><input type="text" value={formData.fullName || ''} onChange={(e) => setFormData({...formData, fullName: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Email</label><input type="email" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Posisi</label><input type="text" value={formData.position || ''} onChange={(e) => setFormData({...formData, position: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
          <div><label className="block text-sm font-medium mb-1 text-black">Foto Baru</label><input type="file" accept="image/*" onChange={handlePhotoChange} className="w-full px-3 py-2 border rounded-lg" />{photoPreview && <img src={photoPreview} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />}</div>
          <button type="submit" disabled={submitLoading} className="w-full bg-blue-600 text-white py-2 rounded-lg">{submitLoading ? 'Menyimpan...' : 'Simpan'}</button>
        </form>
      </Modal>
    </div>
  );
}
