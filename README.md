# test-LPI

Full-stack dashboard application dengan authentication, user management, dan employee management.

## Fitur

- ✅ User authentication (login/register)
- ✅ User management (CRUD)
- ✅ Employee management (CRUD + photo upload)
- ✅ Cloudinary integration untuk upload foto
- ✅ Responsive UI dengan Tailwind CSS
- ✅ Real-time search & pagination

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **State**: Zustand
- **HTTP**: Axios
- **UI**: Tailwind CSS, React Icons

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 5
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: JWT
- **Upload**: Cloudinary + Multer

## Setup & Run

### 1. Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Environment Variables

**Backend** (`backend/.env`):
```
DATABASE_URL="postgresql://user:password@localhost:5432/testmasuk?sslmode=disable&schema=public"
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
PORT=3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Frontend** (`frontend/.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

### 3. Database Setup

```bash
cd backend
npx prisma migrate dev --name init_schema
```

### 4. Run Development Servers

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
```

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:3001`

### 5. Test Credentials

**Register baru** atau gunakan:
- Email: `test@example.com`
- Password: `password123`

## API Endpoints

### Auth
- `POST /api/v1/auth/register` - Register
- `POST /api/v1/auth/login` - Login

### Users
- `GET /api/v1/users` - List users
- `GET /api/v1/users/:id` - Get user
- `PUT /api/v1/users/:id` - Update user (ADMIN only)
- `DELETE /api/v1/users/:id` - Delete user (ADMIN only)

### Employees
- `GET /api/v1/employees` - List employees
- `GET /api/v1/employees/:id` - Get employee
- `POST /api/v1/employees` - Create employee (with optional photo)
- `PUT /api/v1/employees/:id` - Update employee
- `DELETE /api/v1/employees/:id` - Delete employee
- `POST /api/v1/employees/:id/photo` - Upload employee photo

## Development Notes

- Setiap `.env` lokal **tidak di-commit** (lihat `.gitignore`)
- Prisma client di-generate otomatis ke `backend/src/generated/`
- Frontend auto-reload dengan Next.js dev server
- Backend auto-reload dengan nodemon

## Deployment

- **Frontend**: Deploy ke Vercel (recommended for Next.js)
- **Backend**: Deploy ke Railway, Heroku, Render, atau platform Node.js lainnya
- Set environment variables di platform deployment (jangan hardcode secrets)

