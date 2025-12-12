# Vercel Deployment Guide

## Prerequisites
1. Vercel account
2. PostgreSQL database (Neon, Supabase, or similar)
3. Environment variables configured

## Deployment Steps

### 1. Environment Variables in Vercel
Add these environment variables in your Vercel project settings:

```
DATABASE_URL=your-postgresql-connection-string
BETTER_AUTH_SECRET=your-secret-key
BETTER_AUTH_URL=https://your-vercel-app.vercel.app
FRONTEND_URL=https://your-frontend-domain.vercel.app
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 2. Database Setup
- Ensure your PostgreSQL database is accessible from Vercel
- Run migrations: `npx prisma db push` (or use the vercel-build script)

### 3. Deploy
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

## Common Issues & Solutions

### 1. Prisma Client Generation
- The `postinstall` script ensures Prisma client is generated
- The `vercel-build` script handles database migrations

### 2. TypeScript Compilation
- Ensure all imports use `.js` extensions for ES modules
- Check tsconfig.json configuration

### 3. Database Connection
- Use connection pooling for better performance
- Ensure SSL is enabled for production databases

### 4. Environment Variables
- Double-check all required environment variables are set in Vercel
- Use different values for production vs development