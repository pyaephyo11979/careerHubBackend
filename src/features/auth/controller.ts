import AuthService from "./service";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./schema";
import type { Request, Response } from "express";
import type { RoleName } from "@prisma/client";
import { successResponse, errorResponse } from "@utils/responseTemplate";
export default class AuthController {
  private authService = new AuthService();

  async register(req: Request, res: Response) {
    try {
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }
      const role = await this.authService.findRoleByName(
        value.role as RoleName,
      );
      if (!role) {
        return res.status(500).json({ error: "Default role not found" });
      }
      const { user } = await this.authService.createUser({
        ...value,
        roleId: role.id,
      });
      res.cookie("userId", user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      return successResponse(res, { user }, 201);
    } catch (err) {
      console.error(err);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }
      const { user, token, refreshToken } = await this.authService.login(value);
      res.cookie("userId", user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });
      return successResponse(res, { user, token }, 200);
    } catch (err) {
      console.error(err);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async forgetPassword(req: Request, res: Response) {
    try {
      const { error, value } = forgotPasswordSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }
      await this.authService.forgotPassword(value.email);
      return successResponse(
        res,
        { message: "Password reset email sent" },
        200,
      );
    } catch (err) {
      console.error(err);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { error, value } = resetPasswordSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }
      await this.authService.resetPassword(value.token, value.newPassword);
      return successResponse(
        res,
        { message: "Password reset successful" },
        200,
      );
    } catch (err) {
      console.error(err);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async refreshToken(req: Request, res: Response) {
    try {
      const oldRefreshToken = req.cookies.refreshToken;
      if (!oldRefreshToken) {
        return res.status(401).json({ error: "Refresh token missing" });
      }
      const { token, refreshToken } =
        await this.authService.refreshToken(oldRefreshToken);
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });
      return successResponse(res, { token }, 200);
    } catch (err: any) {
      console.error(err);
      return errorResponse(res, err.message, 500);
    }
  }
}
