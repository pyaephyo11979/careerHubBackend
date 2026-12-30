import type { Request, Response } from "express";
import Service from "./service";
import { successResponse, errorResponse } from "@utils/responseTemplate";
import type { PaginationParams } from "@/interfaces/interfaces";

export default class Controller {
  private service = new Service();

  async getCategories(req: Request, res: Response) {
    try {
      const categories = await this.service.getCategories();
      return successResponse(res, { categories }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async getJobTypes(req: Request, res: Response) {
    try {
      const jobTypes = await this.service.getJobTypes();
      return successResponse(res, { jobTypes }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async getLocations(req: Request, res: Response) {
    try {
      const locations = await this.service.getLocations();
      return successResponse(res, { locations }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }
  async getCompanies(req: Request, res: Response) {
    try {
      const companies = await this.service.getCompanies();
      return successResponse(res, { companies }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async getPositionLevels(req: Request, res: Response) {
    try {
      const positionLevels = await this.service.getPositionLevels();
      return successResponse(res, { positionLevels }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async getPosts(req: Request, res: Response) {
    try {
      const { page, limit, category, jobType, location, company } = (req as any)
        .query;
      const paginationParams = {
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 10,
      };
      const filterParams = {
        category: category as string | undefined,
        jobType: jobType as string | undefined,
        location: location as string | undefined,
        company: company as string | undefined,
      };
      const posts = await this.service.getPosts(filterParams, paginationParams);
      return successResponse(res, { data: posts }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async getPostById(req: Request, res: Response) {
    try {
      const { postId } = (req as any).params;
      const post = await this.service.getPostById(postId);
      if (!post) {
        return errorResponse(res, "Post not found", 404);
      }
      return successResponse(res, { post }, 200);
    } catch (error) {
      console.error(error);
      return errorResponse(res, "Internal server error", 500);
    }
  }

  async getPostsByEmployerId(req: Request, res: Response) {
    const employerId = (req as any).params.employerId;
    const pagination: PaginationParams = {
      limit: parseInt(req.query.limit as string) || 10,
      page: parseInt(req.query.page as string) || 1,
    };

    try {
      const posts = await this.service.getPostsByEmployerId(
        employerId,
        pagination,
      );
      return successResponse(res, posts);
    } catch (error) {
      console.error("Error in getPostsByEmployerId controller:", error);
      return errorResponse(res, "Failed to fetch posts", 500);
    }
  }
}
