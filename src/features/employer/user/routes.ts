import Controller from "./controller";
import { Router } from "express";
import { rateLimiter } from "@middlewares/rate_limitter";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";
import { RoleName } from "@prisma/enums";

export default class Routes {
  private path = "/employer/profile";
  private router = Router();
  private controller = new Controller();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.getEmployerProfileById.bind(this.controller),
    );
    this.router.post(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.createEmployerProfile.bind(this.controller),
    );
    this.router.put(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.updateEmployerProfile.bind(this.controller),
    );
    this.router.delete(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.deleteEmployerProfile.bind(this.controller),
    );
    this.router.put(
      `${this.path}/picture`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.updateEmployerProfilePicture.bind(this.controller),
    );
  }
}
