import Controller from "./controller";
import { Router } from "express";
import { rateLimiter } from "@middlewares/rate_limitter";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";
import { RoleName } from "@prisma/enums";

export default class Routes {
  private path = "/employer/job-applications";
  private router = Router();
  private controller = new Controller();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/job/:jobId`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getJobApplicationsByJobId.bind(this.controller),
    );
    this.router.get(
      `${this.path}/:applicationId`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getJobApplicationById.bind(this.controller),
    );
    this.router.get(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getJobApplications.bind(this.controller),
    );
    this.router.put(
      `${this.path}/:applicationId/status`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.updateJobApplicationStatus.bind(this.controller),
    );
  }
}
