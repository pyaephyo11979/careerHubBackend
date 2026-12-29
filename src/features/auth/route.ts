import { Router } from "express";
import AuthController from "./controller";

export default class AuthRoute {
  public path = "/auth";
  public router = Router();
  private authController = new AuthController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/register`, this.authController.register);
    this.router.post(`${this.path}/login`, this.authController.login);
    this.router.post(
      `${this.path}/forgot-password`,
      this.authController.forgetPassword,
    );
    this.router.post(
      `${this.path}/reset-password`,
      this.authController.resetPassword,
    );
  }
}
