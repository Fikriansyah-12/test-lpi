const ApiError = require("../utils/ApiError");
const prisma = require("../config/prisma");

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
};

async function getAllUsers({ page = 1, limit = 10, search }) {
  const take = Number(limit) || 10;
  const currentPage = Number(page) || 1;
  const skip = (currentPage - 1) * take;

  const where = search
    ? {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      select: userSelect,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    page: currentPage,
    limit: take,
    total,
    lastPage: Math.ceil(total / take) || 1,
  };
}

async function getUserByid(id) {
  const userId = Number(id);
  if (Number.isNaN(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
}

async function updateUser(id, payload) {
  const userId = Number(id);
  if (Number.isNaN(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.isActive !== undefined) data.isActive = payload.isActive;
  if (payload.email !== undefined) data.email = payload.email;
  if (payload.role !== undefined) data.role = payload.role;

  try {
    const updateId = await prisma.user.update({
      where: {id: userId},
      data,
      select: userSelect
    })
    return updateId
  } catch (error) {
    if (error.code === 'P2002') {
      throw new ApiError(409, 'Email sudah digunakan');
    }
    throw error;
  }
}

async function deleteUser(id){
  const userId = Number(id);
  if (Number.isNaN(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }
  await prisma.user.delete({
    where: {id: userId}
  })
  return true
}

module.exports = {
  getAllUsers,
  getUserByid,
  updateUser,
  deleteUser
};
