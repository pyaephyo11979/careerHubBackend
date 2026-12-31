import Controller from "./controller";
import { Router } from "express";
import { RoleName } from "@prisma/enums";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";
import { rateLimiter } from "@middlewares/rate_limitter";

export default class Routes {
  private path = "/employer/posts";
  private controller = new Controller();
  private router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/categories`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.getPostCategories.bind(this.controller),
    );
    this.router.get(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.getAllPostsByEmployerId.bind(this.controller),
    );
    this.router.post(
      `${this.path}`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.createPost.bind(this.controller),
    );
    this.router.put(
      `${this.path}/:postId`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.updatePost.bind(this.controller),
    );
    this.router.delete(
      `${this.path}/:postId`,
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      rateLimiter(10, 5 * 60 * 1000),
      this.controller.deletePost.bind(this.controller),
    );
  }
}
