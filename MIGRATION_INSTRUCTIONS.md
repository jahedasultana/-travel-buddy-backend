# Database Migration Instructions

## Issue Fixed
Added `password` field to User model to support JWT authentication.

## Migration Steps

1. **Update Prisma Schema** (Already done)
   - Added `password String?` field to User model

2. **Generate Migration**
   ```bash
   cd backend
   npx prisma migrate dev --name add_password_to_user
   ```

3. **Deploy to Production**
   ```bash
   npx prisma migrate deploy
   ```

## Alternative: Reset Database (Development Only)
If you want to reset the database completely:
```bash
npx prisma migrate reset
npx prisma db push
```

## Verify Migration
After migration, the User table should have a `password` column that can store hashed passwords for JWT authentication.

## Backend Changes Made
- ✅ Added password field to User model
- ✅ Updated register function to store password in User model
- ✅ Updated login function to check password from User model or Account model (backward compatibility)
- ✅ JWT authentication fully implemented

## Frontend Changes Made
- ✅ Replaced Better-Auth with JWT authentication
- ✅ Updated all components to use useAuth hook
- ✅ Fixed all import issues
- ✅ Updated API calls to use apiClient