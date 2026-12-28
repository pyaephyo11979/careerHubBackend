import AuthService from "./service";
import { loginSchema, registerSchema } from "./schema";
import type { Request, Response } from "express";
import type { RoleName } from "../../generated/prisma/browser";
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
      const { user, token, refreshToken } = await this.authService.createUser({
        ...value,
        roleId: role.id,
      });
      return res.status(201).json({ user, token, refreshToken });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return res.status(400).json({ error: error.details[0].message });
      }
      const { user, token, refreshToken } = await this.authService.login(value);
      return res.status(200).json({ user, token, refreshToken });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }
}
