
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { config } from '../config/env.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const COOKIE_NAME = 'cloudpulse_token';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: SESSION_DURATION_MS,
};

const setAuthCookie = (res, userId) => {
  const token = jwt.sign(
    { sub: userId.toString() },
    config.jwtSecret,
    { expiresIn: '7d' }
  );

  res.cookie(COOKIE_NAME, token, cookieOptions);
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    path: '/',
  });
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

export const register = async (req, res) => {
  const data = registerSchema.parse(req.body);

  const existingUser = await User.findOne({ email: data.email });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'EMAIL_ALREADY_REGISTERED',
        message: 'An account with this email already exists',
      },
    });
  }

  let user;

  try {
    user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      role: 'user',
    });
  } catch (error) {
    // Handles simultaneous registrations for the same email.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'EMAIL_ALREADY_REGISTERED',
          message: 'An account with this email already exists',
        },
      });
    }

    throw error;
  }

  setAuthCookie(res, user._id);

  return res.status(201).json({
    success: true,
    data: {
      user: publicUser(user),
    },
  });
};

export const login = async (req, res) => {
  const data = loginSchema.parse(req.body);

  const user = await User.findOne({
    email: data.email.toLowerCase(),
  }).select('+password');

  if (!user || !(await user.comparePassword(data.password))) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      },
    });
  }

  setAuthCookie(res, user._id);

  return res.status(200).json({
    success: true,
    data: {
      user: publicUser(user),
    },
  });
};

export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    data: {
      message: 'Logged out successfully',
    },
  });
};

export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: publicUser(req.user),
    },
  });
};
