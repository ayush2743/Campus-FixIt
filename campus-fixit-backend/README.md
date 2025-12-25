# Campus FixIt Backend

Backend API for Campus FixIt - A platform for students to report and track maintenance issues.

## Tech Stack

- **Node.js** + **Express** - Server framework
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Multer** - Image upload handling
- **bcryptjs** - Password hashing

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Create a `.env` file in the root directory
   - Copy the structure from `.env.example`
   - Add your PostgreSQL connection URL and JWT secret

3. **Initialize database:**
   - The database schema will be automatically created when you start the server

4. **Start the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token

### Issues (Student)
- `POST /issues` - Create a new issue (requires authentication)
- `GET /issues/my` - Get my issues (requires authentication)

### Admin
- `GET /admin/issues` - Get all issues (requires admin role)
- `PATCH /admin/issues/:id` - Update issue status (requires admin role)

## Environment Variables

- `PORT` - Server port (default: 3000)
- `DATABASE_URL` - PostgreSQL connection URL
- `JWT_SECRET` - Secret key for JWT token signing
- `NODE_ENV` - Environment (development/production)

## Image Upload

- Accepted formats: JPG, JPEG, PNG
- Max file size: 5MB
- Images are stored in the `uploads/` directory
