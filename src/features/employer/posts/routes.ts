import Controller from "./controller";
import { Router } from "express";
import { RoleName } from "@prisma/enums";
import { checkAuth, checkRole } from "@middlewares/auth_middleware";
import { rateLimiter } from "@/middlewares/rate_limitter";

export default class Routes {
  private controller = new Controller();
  private router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      "/categories",
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.getPostCategories.bind(this.controller),
    );
    this.router.get(
      "/employer",
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.getAllPostsByEmployerId.bind(this.controller),
    );
    this.router.post(
      "/",
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.createPost.bind(this.controller),
    );
    this.router.put(
      "/:postId",
      checkAuth,
      checkRole([RoleName.EMPLOYER]),
      this.controller.updatePost.bind(this.controller),
    );
  }
}
