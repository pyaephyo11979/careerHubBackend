import { Router } from "express";
import Controller from "./controller";

export default class PostRoute {
  public path = "/posts";
  public router = Router();
  private controller = new Controller();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/categories`, this.controller.getCategories);
    this.router.get(`${this.path}/job-types`, this.controller.getJobTypes);
    this.router.get(`${this.path}/locations`, this.controller.getLocations);
    this.router.get(`${this.path}/companies`, this.controller.getCompanies);
    this.router.get(
      `${this.path}/position-levels`,
      this.controller.getPositionLevels,
    );
    this.router.get(`${this.path}/:id`, this.controller.getPostById);
    this.router.get(`${this.path}`, this.controller.getPosts);
    this.router.get(
      `${this.path}/employer/:employerId`,
      this.controller.getPostsByEmployerId,
    );
  }
}
