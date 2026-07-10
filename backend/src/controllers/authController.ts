import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User";
import { registerSchema, loginSchema } from "../validators/authValidators";
import { ApiError } from "../middleware/errorHandler";
import { env } from "../config/env";

function signToken(userId: string, email: string): string {
  return jwt.sign({ userId, email }, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
}

function toPublicUser(user: { _id: unknown; name: string; email: string; company?: string; createdAt: Date }) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    company: user.company ?? "",
    createdAt: user.createdAt,
  };
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    if (mongoose.connection.readyState !== 1) {
      // 503 Service Unavailable - DB not connected yet
      throw new ApiError(503, "Database not connected. Please try again shortly.");
    }
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.errors[0]?.message ?? "Invalid input");
    }

    const { name, email, password, company } = parsed.data;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists");
    }

    const user = await User.create({ name, email, password, company });
    const token = signToken(String(user._id), user.email);

    res.status(201).json({ success: true, token, user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new ApiError(503, "Database not connected. Please try again shortly.");
    }
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.errors[0]?.message ?? "Invalid input");
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = signToken(String(user._id), user.email);
    res.status(200).json({ success: true, token, user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request & { user?: { userId: string } }, res: Response, next: NextFunction) {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new ApiError(503, "Database not connected. Please try again shortly.");
    }
    const user = await User.findById(req.user?.userId);
    if (!user) throw new ApiError(404, "User not found");
    res.json({ success: true, user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
}
