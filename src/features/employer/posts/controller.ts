import Service from "./service";
import type { Request, Response } from "express";
import type { PaginationParams } from "@interfaces/interfaces";
import { successResponse, errorResponse } from "@/utils/responseTemplate";

export default class Controller {
  private service = new Service();

  async getPostCategories(req: Request, res: Response) {
    try {
      const categories = await this.service.getPostCategories();
      return successResponse(res, categories);
    } catch (error) {
      console.error("Error in getPostCategories controller:", error);
      return errorResponse(res, "Failed to fetch post categories", 500);
    }
  }

  async getAllPostsByEmployerId(req: Request, res: Response) {
    const employerId = (req as any).user_id;
    const pagination: PaginationParams = {
      limit: parseInt(req.query.limit as string) || 10,
      page: parseInt(req.query.page as string) || 1,
    };

    try {
      const posts = await this.service.getAllPostsByEmployerId(
        employerId,
        pagination,
      );
      return successResponse(res, posts);
    } catch (error) {
      console.error("Error in getAllPostsByEmployerId controller:", error);
      return errorResponse(res, "Failed to fetch posts", 500);
    }
  }

  async createPost(req: Request, res: Response) {
    const postData = req.body;

    try {
      const newPost = await this.service.createPost(postData);
      return successResponse(res, newPost);
    } catch (error) {
      console.error("Error in createPost controller:", error);
      return errorResponse(res, "Failed to create post", 500);
    }
  }

  async updatePost(req: Request, res: Response) {
    const postId = (req as any).params.postId;
    const updatedData = req.body;

    try {
      const updatedPost = await this.service.updatePost(postId, updatedData);
      return successResponse(res, updatedPost);
    } catch (error) {
      console.error("Error in updatePost controller:", error);
      return errorResponse(res, "Failed to update post", 500);
    }
  }

  async deletePost(req: Request, res: Response) {
    const postId = (req as any).params.postId;
    try {
      const deletedPost = await this.service.deletePost(postId);
      return successResponse(res, deletedPost);
    } catch (error) {
      console.error("Error in deletePost controller:", error);
      return errorResponse(res, "Failed to delete post", 500);
    }
  }
}
