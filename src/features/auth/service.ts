import "dotenv/config";
import prisma from "../../utils/prisma";
import type { Role, RoleName, Device } from "../../generated/prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export default class AuthService {
  private prisma = prisma;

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
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        username: data.username,
        password: hashedPassword,
        roleId: data.roleId,
      },
    });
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
    return { user, token, refreshToken };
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
}
