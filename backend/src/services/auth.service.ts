import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';
import { config } from '../config/index.js';
import { ConflictError, UnauthorizedError, NotFoundError, ForbiddenError } from '../utils/errors.js';
import { RegisterInput, LoginInput } from '../validators/auth.validator.js';
import { JwtPayload } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { createAuditLog } from './audit.service.js';

const SALT_ROUNDS = 12;

/**
 * Register a new user
 */
export async function registerUser(data: RegisterInput) {
  // Check if email already exists
  const existingEmail = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingEmail) {
    throw new ConflictError('Email already registered');
  }

  // Check if username already exists
  const existingUsername = await prisma.user.findUnique({
    where: { username: data.username },
  });

  if (existingUsername) {
    throw new ConflictError('Username already taken');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  // Create user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      username: data.username,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
    },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  // Generate token
  const token = generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
  });

  // Log audit
  await createAuditLog({
    userId: user.id,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user.id,
  });

  logger.info(`New user registered: ${user.email}`);

  return { user, token };
}

/**
 * Authenticate user login
 */
export async function loginUser(
  data: LoginInput,
  ipAddress?: string,
  userAgent?: string
) {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Check if account is active
  if (!user.isActive) {
    throw new ForbiddenError('Your account has been deactivated');
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);

  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Generate token
  const token = generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
  });

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  // Create session record
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.session.create({
    data: {
      userId: user.id,
      refreshToken: token,
      ipAddress,
      userAgent,
      expiresAt,
    },
  });

  // Log audit
  await createAuditLog({
    userId: user.id,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user.id,
    metadata: { ipAddress },
  });

  logger.info(`User logged in: ${user.email}`);

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    },
    token,
  };
}

/**
 * Logout user - invalidate session
 */
export async function logoutUser(userId: string, token: string) {
  // Delete session
  await prisma.session.deleteMany({
    where: {
      userId,
      refreshToken: token,
    },
  });

  // Log audit
  await createAuditLog({
    userId,
    action: 'USER_LOGOUT',
    entityType: 'User',
    entityId: userId,
  });

  logger.info(`User logged out: ${userId}`);
}

/**
 * Get current user profile
 */
export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          signals: true,
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    signalCount: user._count.signals,
  };
}

/**
 * Generate JWT token
 */
function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}
