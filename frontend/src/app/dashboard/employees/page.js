'use client';

import { useState, useEffect } from 'react';
import { employeeService } from '@/services/dataService';
import Modal from '@/components/Modal';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);

  // Modal states
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState({});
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
      setEmployees(data.items);
      setTotal(data.total);
    } catch (err) {
      setError('Gagal memuat data karyawan');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDetail = (employee) => {
    setSelectedEmployee(employee);
    setIsDetailOpen(true);
  };

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setFormData({
      fullName: employee.fullName,
      email: employee.email,
      phone: employee.phone,
      position: employee.position,
      address: employee.address,
    });
    setPhotoPreview(employee.photoPath || '');
    setIsEditOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
      setFormData({...formData, photo: file});
    }
  };

  const handleCreate = async (e) => {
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
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);

    try {
      await employeeService.updateEmployee(selectedEmployee.id, formData);
      
      // If there's a new photo file, upload it
      if (formData.photo instanceof File) {
        await employeeService.uploadPhoto(selectedEmployee.id, formData.photo);
      }
      
      setIsEditOpen(false);
      fetchEmployees();
    } catch (err) {
      setError('Gagal update karyawan');
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus karyawan ini?')) return;

    try {
      await employeeService.deleteEmployee(id);
      fetchEmployees();
    } catch (err) {
      setError('Gagal menghapus karyawan');
      console.error(err);
    }
  };

  const lastPage = Math.ceil(total / limit);

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Manage Employees</h1>
          <button
            onClick={() => {
              setFormData({});
              setPhotoPreview('');
              setIsCreateOpen(true);
            }}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
          >
            + Tambah Karyawan
          </button>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <div className="flex gap-4 mb-4">
          <input
            type="text"
            placeholder="Cari karyawan..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Memuat data...</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="w-full">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Foto</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nama</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Posisi</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      {emp.photoPath ? (
                        <img 
                          src={emp.photoPath} 
                          alt={emp.fullName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600">
                          👤
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">{emp.fullName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{emp.email || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{emp.position || '-'}</td>
                    <td className="px-6 py-4 text-sm space-x-2">
                      <button
                        onClick={() => handleDetail(emp)}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs transition"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => handleEdit(emp)}
                        className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded text-xs transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(emp.id)}
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs transition"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Total: {total} | Halaman {page} dari {lastPage || 1}
            </p>
            <div className="space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 disabled:opacity-50 text-gray-800 rounded text-sm transition"
              >
                ← Sebelumnya
              </button>
              <button
                onClick={() => setPage(Math.min(lastPage, page + 1))}
                disabled={page === lastPage}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 disabled:opacity-50 text-gray-800 rounded text-sm transition"
              >
                Selanjutnya →
              </button>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      <Modal isOpen={isDetailOpen} title="Detail Karyawan" onClose={() => setIsDetailOpen(false)}>
        {selectedEmployee && (
          <div className="space-y-4">
            {selectedEmployee.photoPath && (
              <div className="text-center">
                <img 
                  src={selectedEmployee.photoPath} 
                  alt={selectedEmployee.fullName}
                  className="w-32 h-32 rounded-lg object-cover mx-auto"
                />
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500">Nama</p>
              <p className="font-semibold text-gray-800">{selectedEmployee.fullName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-semibold text-gray-800">{selectedEmployee.email || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Telepon</p>
              <p className="font-semibold text-gray-800">{selectedEmployee.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Posisi</p>
              <p className="font-semibold text-gray-800">{selectedEmployee.position || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Alamat</p>
              <p className="font-semibold text-gray-800">{selectedEmployee.address || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Dibuat Oleh</p>
              <p className="font-semibold text-gray-800">{selectedEmployee.createdBy?.name || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Dibuat</p>
              <p className="font-semibold text-gray-800">{new Date(selectedEmployee.createdAt).toLocaleString('id-ID')}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} title="Tambah Karyawan Baru" onClose={() => setIsCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
            <input
              type="text"
              value={formData.fullName || ''}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Posisi</label>
            <input
              type="text"
              value={formData.position || ''}
              onChange={(e) => setFormData({...formData, position: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              rows="3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {photoPreview && (
              <img src={photoPreview} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />
            )}
          </div>
          <button
            type="submit"
            disabled={submitLoading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-2 rounded-lg transition"
          >
            {submitLoading ? 'Menambahkan...' : 'Tambah Karyawan'}
          </button>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} title="Edit Karyawan" onClose={() => setIsEditOpen(false)}>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              value={formData.fullName || ''}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Posisi</label>
            <input
              type="text"
              value={formData.position || ''}
              onChange={(e) => setFormData({...formData, position: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              rows="3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto Baru</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {photoPreview && (
              <img src={photoPreview} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />
            )}
          </div>
          <button
            type="submit"
            disabled={submitLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 rounded-lg transition"
          >
            {submitLoading ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
