import Controller from "./controller";
import { rateLimiter } from "@middlewares/rate_limitter";
import { Router } from "express";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";
import { uploadPhoto, uploadResume } from "@middlewares/upload_middleware";

export default class SeekerUserRoutes {
  public path = "/seeker/user";
  private controller = new Controller();
  public router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/:userId/profile`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      checkRole(["SEEKER"]),
      this.controller.getUserProfile,
    );
    this.router.post(
      `${this.path}/:userId/profile`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      uploadResume.single("resume"),
      checkRole(["SEEKER"]),
      this.controller.createSeekerProfile,
    );
    this.router.put(
      `${this.path}/:userId/profile`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      uploadResume.single("resume"),
      checkRole(["SEEKER"]),
      this.controller.updateSeekerProfile,
    );
    this.router.put(
      `${this.path}/:userId/profile/photo`,
      rateLimiter(10, 5 * 60 * 1000),
      checkAuth,
      uploadPhoto.single("photo"),
      checkRole(["SEEKER"]),
      this.controller.updateSeekerProfilePicture,
    );
  }
}
