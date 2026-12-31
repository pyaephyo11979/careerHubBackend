import Service from "./service";
import type { Request, Response } from "express";
import type { PaginationParams, FilterParams } from "@interfaces/interfaces";
import { successResponse, errorResponse } from "@utils/responseTemplate";

export default class Controller {
  private service = new Service();

  async getCategories(req: Request, res: Response) {
    try {
      const categories = await this.service.getCategories();
      return successResponse(res, categories);
    } catch (error) {
      console.error("Error in getCategories controller:", error);
      return errorResponse(res, "Failed to fetch categories", 500);
    }
  }

  async getJobTypes(req: Request, res: Response) {
    try {
      const jobTypes = await this.service.getJobTypes();
      return successResponse(res, jobTypes);
    } catch (error) {
      console.error("Error in getJobTypes controller:", error);
      return errorResponse(res, "Failed to fetch job types", 500);
    }
  }

  async getJobLevels(req: Request, res: Response) {
    try {
      const jobLevels = await this.service.getPositionLevels();
      return successResponse(res, jobLevels);
    } catch (error) {
      console.error("Error in getJobLevels controller:", error);
      return errorResponse(res, "Failed to fetch job levels", 500);
    }
  }

  async getLocations(req: Request, res: Response) {
    try {
      const locations = await this.service.getLocations();
      return successResponse(res, locations);
    } catch (error) {
      console.error("Error in getLocations controller:", error);
      return errorResponse(res, "Failed to fetch locations", 500);
    }
  }

  async getCompanies(req: Request, res: Response) {
    try {
      const companies = await this.service.getCompanies();
      return successResponse(res, companies);
    } catch (error) {
      console.error("Error in getCompanies controller:", error);
      return errorResponse(res, "Failed to fetch companies", 500);
    }
  }

  async getPosts(req: Request, res: Response) {
    const queryParams: FilterParams = {
      title: req.query.title as string,
      categoryId: req.query.categoryId as string,
      jobTypeId: req.query.jobTypeId as string,
    };
    const paginationParams: PaginationParams = {
      limit: parseInt(req.query.limit as string) || 10,
      page: parseInt(req.query.page as string) || 1,
    };

    try {
      const posts = await this.service.getPosts(queryParams, paginationParams);
      return successResponse(res, posts);
    } catch (error) {
      console.error("Error in getPosts controller:", error);
      return errorResponse(res, "Failed to fetch posts", 500);
    }
  }

  async getPostById(req: Request, res: Response) {
    const postId = (req as any).params.postId;

    try {
      const post = await this.service.getPostById(postId);
      if (!post) {
        return errorResponse(res, "Post not found", 404);
      }
      return successResponse(res, post);
    } catch (error) {
      console.error("Error in getPostById controller:", error);
      return errorResponse(res, "Failed to fetch post", 500);
    }
  }

  async approvePost(req: Request, res: Response) {
    const postId = (req as any).params.postId;
    const adminId = (req as any).userId;

    try {
      const approvedPost = await this.service.approvePost(postId, adminId);
      return successResponse(res, approvedPost);
    } catch (error) {
      console.error("Error in approvePost controller:", error);
      return errorResponse(res, "Failed to approve post", 500);
    }
  }

  async createJobCategory(req: Request, res: Response) {
    const categoryData = req.body;

    try {
      const newCategory = await this.service.createJobCategory(categoryData);
      return successResponse(res, newCategory);
    } catch (error) {
      console.error("Error in createJobCategory controller:", error);
      return errorResponse(res, "Failed to create job category", 500);
    }
  }
}
