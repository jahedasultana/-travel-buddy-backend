import { type Request, type Response, type NextFunction } from 'express';
import { catchAsync } from '../utils/catchAsync.js';
import { AppError } from '../utils/AppError.js';
import { prisma } from '../lib/prisma.js';
import { generateTokens, verifyToken } from '../utils/jwt.js';
import { hashPassword, comparePassword } from '../utils/password.js';

export const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return next(new AppError('Name, email and password are required', 400));
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        return next(new AppError('User already exists', 400));
    }

    const hashedPassword = await hashPassword(password);
    
    const user = await prisma.user.create({
        data: {
            name,
            email,
            emailVerified: true,
            accounts: {
                create: {
                    accountId: email,
                    providerId: 'email',
                    password: hashedPassword
                }
            }
        },
        include: {
            accounts: true
        }
    });

    const { accessToken, refreshToken } = generateTokens(user.id);

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.status(201).json({
        success: true,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            role: user.role,
            isVerified: user.isVerified,
            subscriptionStatus: user.subscriptionStatus
        },
        accessToken
    });
});

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError('Email and password are required', 400));
    }

    const user = await prisma.user.findUnique({ 
        where: { email },
        include: {
            accounts: {
                where: { providerId: 'email' }
            }
        }
    });
    
    if (!user || !user.accounts[0]?.password) {
        return next(new AppError('Invalid credentials', 401));
    }

    const userPassword = user.accounts[0].password;

    const isPasswordValid = await comparePassword(password, userPassword);
    if (!isPasswordValid) {
        return next(new AppError('Invalid credentials', 401));
    }

    const { accessToken, refreshToken } = generateTokens(user.id);

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({
        success: true,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            role: user.role,
            isVerified: user.isVerified,
            subscriptionStatus: user.subscriptionStatus
        },
        accessToken
    });
});

export const logout = catchAsync(async (req: Request, res: Response) => {
    res.clearCookie('refreshToken');
    res.json({ success: true, message: 'Logged out successfully' });
});

export const getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    // @ts-ignore
    const user = req.user;
    if (!user) {
        return next(new AppError('Unauthorized', 401));
    }
    res.json({ success: true, user });
});

export const refreshToken = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { refreshToken: token } = req.cookies;
    
    if (!token) {
        return next(new AppError('Refresh token not provided', 401));
    }

    const decoded = verifyToken(token);
    if (!decoded) {
        return next(new AppError('Invalid refresh token', 401));
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user) {
        return next(new AppError('User not found', 404));
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id);

    res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({ success: true, accessToken });
});
