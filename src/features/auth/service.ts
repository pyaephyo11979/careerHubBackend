import "dotenv/config";
import prisma from "../../utils/prisma";
import type { Role, RoleName, Device } from "../../generated/prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Mailer from "../../utils/mailer";
import {
  sentOTPCodeTemplate,
  resetPasswordTemplate,
} from "../../utils/emailTemplates";
import * as logger from "../../utils/logger";

export default class AuthService {
  private prisma = prisma;
  private mailer = new Mailer();

  async findRoleByName(name: RoleName): Promise<Role | null> {
    const role = await this.prisma.role.findUnique({
      where: { name },
    });
    return role;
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
        where: { email: data.email },
      });
      if (!user) {
        throw new Error("User not found");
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
  }

  async findUserByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    return user;
  }

  async findUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    return user;
  }

  async forgotPassword(email: string) {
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
  }

  async resetPassword(token: string, newPassword: string) {
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { token },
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
  }
}
