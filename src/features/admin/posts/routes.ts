import Controller from "./controller";
import { Router } from "express";
import { rateLimiter } from "@middlewares/rate_limitter";
import { checkAuth, checkAdmin } from "@middlewares/auth_middleware";
import { RoleName } from "@prisma/enums";

export default class AdminPostsRoutes {
  private path = "/admin/posts";
  private router = Router();
  private controller = new Controller();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}`,
      checkAuth,
      checkAdmin,
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getPosts.bind(this.controller),
    );
    this.router.get(
      `${this.path}/categories`,
      checkAuth,
      checkAdmin,
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getCategories.bind(this.controller),
    );
    this.router.get(
      `${this.path}/job-types`,
      checkAuth,
      checkAdmin,
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getJobTypes.bind(this.controller),
    );

    this.router.get(
      `${this.path}/:postId`,
      checkAuth,
      checkAdmin,
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.getPostById.bind(this.controller),
    );
    this.router.put(
      `${this.path}/:postId/approve`,
      checkAuth,
      checkAdmin,
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.approvePost.bind(this.controller),
    );
    this.router.post(
      `${this.path}/job-categories`,
      checkAuth,
      checkAdmin,
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.createJobCategory.bind(this.controller),
    );
  }
}
