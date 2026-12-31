import Controller from "./controller";
import { rateLimiter } from "@middlewares/rate_limitter";
import { Router } from "express";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";
import { uploadPhoto, uploadResume } from "@middlewares/upload_middleware";
import { RoleName } from "@prisma/enums";

export default class SeekerUserRoutes {
  public path = "/seeker/profile";
  private controller = new Controller();
  public router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      checkRole([RoleName.SEEKER]),
      this.controller.getUserProfile,
    );
    this.router.post(
      `${this.path}`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      uploadResume.single("resume"),
      checkRole([RoleName.SEEKER]),
      this.controller.createSeekerProfile,
    );
    this.router.put(
      `${this.path}`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      uploadResume.single("resume"),
      checkRole([RoleName.SEEKER]),
      this.controller.updateSeekerProfile,
    );
    this.router.put(
      `${this.path}/picture`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      uploadPhoto.single("photo"),
      checkRole([RoleName.SEEKER]),
      this.controller.updateSeekerProfilePicture,
    );
  }
}
