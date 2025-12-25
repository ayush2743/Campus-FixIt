# Quick Setup Guide

## Important: Create `.env` file

Since `.env` files are blocked for security, please create a `.env` file manually in the root directory with the following content:

```env
PORT=3000
DATABASE_URL=postgres://8df5d2d4d1068d0663ee410394e68b516a716e65d3d62470d43aefb48ee0a6b2:sk_fgp276PmJIFgE96exAKAe@db.prisma.io:5432/postgres?sslmode=require&pool=true
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

**Important:** Change `JWT_SECRET` to a strong random string in production!

## Run the Server

```bash
# Development mode (auto-reload)
npm run dev

# Production mode
npm start
```

The database schema will be automatically created when you start the server for the first time.

## Verify Installation

Once the server is running, visit:
- http://localhost:3000/health

You should see:
```json
{
  "status": "ok",
  "message": "Campus FixIt API is running"
}
```
