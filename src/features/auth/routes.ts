import { Router } from "express";
import AuthController from "./controller";
import { rateLimiter } from "@middlewares/rate_limitter";

export default class AuthRoute {
  public path = "/auth";
  public router = Router();
  private authController = new AuthController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/register`,
      rateLimiter(10, 5 * 60 * 1000),
      this.authController.register,
    );
    this.router.post(
      `${this.path}/login`,
      rateLimiter(10, 5 * 60 * 1000),
      this.authController.login,
    );
    this.router.post(
      `${this.path}/forgot-password`,
      rateLimiter(10, 5 * 60 * 1000),
      this.authController.forgetPassword,
    );
    this.router.post(
      `${this.path}/reset-password`,
      rateLimiter(10, 5 * 60 * 1000),
      this.authController.resetPassword,
    );
    this.router.post(
      `${this.path}/refresh-token`,
      rateLimiter(10, 5 * 60 * 1000),
      this.authController.refreshToken,
    );
  }
}
