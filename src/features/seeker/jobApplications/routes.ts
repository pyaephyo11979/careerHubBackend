import { Router } from "express";
import Controller from "./controller";
import { rateLimiter } from "@middlewares/rate_limitter";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";

export default class JobApplicationRoutes {
  public path = "/seeker/job-applications";
  public router = Router();
  private controller = new Controller();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/:jobId/apply`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      checkRole(["SEEKER"]),
      this.controller.applyForJob,
    );
    this.router.get(
      `${this.path}/seeker/:seekerId`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      checkRole(["SEEKER"]),
      this.controller.getJobApplications,
    );

    this.router.get(
      `${this.path}/:applicationId`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      checkRole(["SEEKER", "EMPLOYER"]),
      this.controller.getJobApplicationById,
    );
  }
}
