const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const cloudinary = require('../config/cloudinary');

const employeeSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  position: true,
  address: true,
  photoPath: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

function uploadToCloudinary(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });

    stream.end(buffer);
  });
}

async function getAllEmployees({ page = 1, limit = 10, search }) {
  const take = Number(limit) || 10;
  const currentPage = Number(page) || 1;
  const skip = (currentPage - 1) * take;

  const where = search
    ? {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { position: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: employeeSelect,
    }),
    prisma.employee.count({ where }),
  ]);

  return {
    items,
    page: currentPage,
    limit: take,
    total,
    lastPage: Math.ceil(total / take) || 1,
  };
}

async function getEmployeeById(id) {
  const numericId = Number(id);
  if (Number.isNaN(numericId)) {
    throw new ApiError(400, 'Employee id tidak valid');
  }

  const employee = await prisma.employee.findUnique({
    where: { id: numericId },
    select: employeeSelect,
  });

  if (!employee) {
    throw new ApiError(404, 'Employee tidak ditemukan');
  }

  return employee;
}

async function createEmployee(payload, userId) {
  if (!payload.fullName) {
    throw new ApiError(400, 'fullName wajib diisi');
  }

  const employee = await prisma.employee.create({
    data: {
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      position: payload.position,
      address: payload.address,
      photoPath: payload.photoPath || null,
      createdById: userId ?? null,
    },
    select: employeeSelect,
  });

  return employee;
}

async function updateEmployee(id, payload) {
  const numericId = Number(id);
  if (Number.isNaN(numericId)) {
    throw new ApiError(400, 'Employee id tidak valid');
  }

  const data = {};
  if (payload.fullName !== undefined) data.fullName = payload.fullName;
  if (payload.email !== undefined) data.email = payload.email;
  if (payload.phone !== undefined) data.phone = payload.phone;
  if (payload.position !== undefined) data.position = payload.position;
  if (payload.address !== undefined) data.address = payload.address;
  if (payload.photoPath !== undefined) data.photoPath = payload.photoPath;

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'Tidak ada data untuk diupdate');
  }

  try {
    const updated = await prisma.employee.update({
      where: { id: numericId },
      data,
      select: employeeSelect,
    });

    return updated;
  } catch (err) {
    console.error('Prisma update employee error:', err);
    throw new ApiError(400, 'Gagal update employee');
  }
}

async function deleteEmployee(id) {
  const numericId = Number(id);
  if (Number.isNaN(numericId)) {
    throw new ApiError(400, 'Employee id tidak valid');
  }

  await prisma.employee.delete({
    where: { id: numericId },
  });

  return true;
}

async function uploadEmployeePhoto(id, file) {
  const numericId = Number(id);
  if (Number.isNaN(numericId)) {
    throw new ApiError(400, 'Employee id tidak valid');
  }

  if (!file || !file.buffer) {
    throw new ApiError(400, 'File photo tidak ditemukan');
  }

  const employee = await prisma.employee.findUnique({
    where: { id: numericId },
  });

  if (!employee) {
    throw new ApiError(404, 'Employee tidak ditemukan');
  }


  let result;
  try {
    result = await uploadToCloudinary(file.buffer, {
      folder: 'employees',
      public_id: `employee_${numericId}_${Date.now()}`,
      resource_type: 'image',
    });
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    throw new ApiError(400, 'Gagal upload ke Cloudinary');
  }

  const updated = await prisma.employee.update({
    where: { id: numericId },
    data: {
      photoPath: result.secure_url,
    },
    select: employeeSelect,
  });

  return updated;
}

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  uploadEmployeePhoto,
  uploadToCloudinary,
};
