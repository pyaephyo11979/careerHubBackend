import "dotenv/config";
import prisma from "@utils/prisma";
import type { Role, RoleName, Device } from "@prisma/client";
import { UserStatus } from "@prisma/enums";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Mailer from "@utils/mailer";
import {
  sentOTPCodeTemplate,
  resetPasswordTemplate,
} from "@utils/emailTemplates";
import * as logger from "@utils/logger";

export default class AuthService {
  private prisma = prisma;
  private mailer = new Mailer();

  async findRoleByName(name: RoleName): Promise<Role | null> {
    try {
      const role = await this.prisma.role.findUnique({
        where: { name, deletedAt: null },
      });
      return role;
    } catch (error) {
      throw new Error("Error occurred while finding role");
    }
  }

  async createUser(data: {
    name: string;
    email: string;
    password: string;
    username: string;
    roleId: string;
  }) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    try {
      const user = await this.prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          username: data.username,
          password: hashedPassword,
          roleId: data.roleId,
        },
      });
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
      const hashedOtp = await bcrypt.hash(otp, 10);
      await this.prisma.oTPCode.create({
        data: {
          userId: user.id,
          code: hashedOtp,
          expiresAt: otpExpiry,
        },
      });
      await this.mailer.sendMail({
        from: process.env.MAIL_FROM!,
        to: user.email,
        subject: "Your OTP Code",
        html: sentOTPCodeTemplate(otp),
      });
      await logger.createLog(user.id, {
        message: "User registered",
        userId: user.id,
      });
      return { user };
    } catch (error) {
      throw new Error("Error occurred while creating user");
    }
  }

  async login(data: { email: string; password: string; deviceInfo?: Device }) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          email: data.email,
          deletedAt: null,
        },
        omit: {
          password: false,
        },
      });
      if (!user) {
        throw new Error("User not found");
      }
      if (user.status === UserStatus.INACTIVE) {
        throw new Error("User account is inactive");
      }
      if (user.status === UserStatus.SUSPENDED) {
        throw new Error("User account is suspended");
      }
      const isMatch = await bcrypt.compare(data.password, user.password);
      if (!isMatch) {
        throw new Error("Invalid password");
      }
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "1h",
      });
      const refreshToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_REFRESH_SECRET!,
        {
          expiresIn: "7d",
        },
      );
      await this.prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      if (data.deviceInfo) {
        await this.prisma.device.create({
          data: {
            userId: user.id,
            deviceId: data.deviceInfo.deviceId,
            deviceType: data.deviceInfo.deviceType,
            fcmToken: data.deviceInfo.fcmToken,
          },
        });
      }
      return { user, token, refreshToken };
    } catch (error) {
      throw new Error("Error occurred while logging in");
    }
  }

  async verifyOTP(userId: string, code: string) {
    try {
      const otpRecord = await this.prisma.oTPCode.findFirst({
        where: { userId, deletedAt: null },
        orderBy: { createdAt: "desc" },
      });
      if (!otpRecord) {
        throw new Error("OTP code not found");
      }
      const isMatch = await bcrypt.compare(code, otpRecord.code);
      if (!isMatch) {
        throw new Error("Invalid OTP code");
      }
      if (otpRecord.expiresAt < new Date()) {
        throw new Error("OTP code has expired");
      }
      await this.prisma.user.update({
        where: { id: userId },
        data: { isVerified: true },
      });
      await this.prisma.oTPCode.deleteMany({
        where: { userId },
      });
    } catch (error) {
      throw new Error("Error occurred while verifying OTP");
    }
  }

  async findUserByEmail(email: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });
      return user;
    } catch (error) {
      throw new Error("Error occurred while finding user by email");
    }
  }

  async findUserById(id: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });
      return user;
    } catch (error) {
      throw new Error("Error occurred while finding user by ID");
    }
  }

  async forgotPassword(email: string) {
    try {
      const user = await this.findUserByEmail(email);
      if (!user) {
        throw new Error("User not found");
      }
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "1h",
      });
      await this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
      await this.mailer.sendMail({
        from: process.env.MAIL_FROM!,
        to: user.email,
        subject: "Password Reset Request",
        html: resetPasswordTemplate(token),
      });
      await logger.passwordResetLog(user.id, {
        message: "Password reset requested",
        userId: user.id,
        token,
      });
      return token;
    } catch (error) {
      throw new Error("Error occurred while processing forgot password");
    }
  }

  async resetPassword(token: string, newPassword: string) {
    try {
      const resetToken = await this.prisma.passwordResetToken.findUnique({
        where: { token },
        omit: {
          userId: false,
        },
      });
      if (!resetToken || resetToken.expiresAt < new Date()) {
        throw new Error("Invalid or expired token");
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await this.prisma.user.update({
        where: { id: resetToken.userId },
        data: { password: hashedPassword },
      });
      await this.prisma.passwordResetToken.delete({
        where: { token },
      });
      await logger.passwordChangeLog(resetToken.userId, {
        message: "Password changed",
        userId: resetToken.userId,
      });
      return { message: "Password reset successful" };
    } catch (error) {
      throw new Error("Error occurred while resetting password");
    }
  }

  async refreshToken(oldRefreshToken: string) {
    try {
      const storedToken = await this.prisma.refreshToken.findUnique({
        where: { token: oldRefreshToken },
        omit: {
          userId: false,
        },
      });
      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new Error("Invalid or expired refresh token");
      }
      const newToken = jwt.sign(
        { userId: storedToken.userId },
        process.env.JWT_SECRET!,
        { expiresIn: "1h" },
      );
      const newRefreshToken = jwt.sign(
        { userId: storedToken.userId },
        process.env.JWT_REFRESH_SECRET!,
        { expiresIn: "7d" },
      );
      await this.prisma.refreshToken.update({
        where: { token: oldRefreshToken },
        data: {
          token: newRefreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      return { token: newToken, refreshToken: newRefreshToken };
    } catch (error) {
      throw new Error("Error occurred while refreshing token");
    }
  }
}
