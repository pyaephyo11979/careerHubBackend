import Service from "./service";
import type { Request, Response } from "express";
import { seekerProfileCreateSchema, seekerProfileUpdateSchema } from "./schema";
import { successResponse, errorResponse } from "@utils/responseTemplate";

export default class Controller {
  private service = new Service();

  async getUserProfile(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).params.userId;
      const userProfile = await this.service.getUserProfile(userId);
      return successResponse(res, userProfile);
    } catch (error) {
      console.error("Error in getUserProfile controller:", error);
      throw errorResponse(res, "Failed to fetch user profile", 500);
    }
  }

  async createSeekerProfile(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).params.userId;
      const profileData = req.body;
      const { error } = seekerProfileCreateSchema.validate(profileData);
      if (error) {
        return errorResponse(res, error.details[0].message, 400);
      }
      if (req.file && req.file.path) {
        const file = req.file as Express.Multer.File & { key: string };
        profileData.resume = `${process.env.BUCKET_URL}/resumes/${file.key}`;
      }
      const createdProfile = await this.service.createOrUpdateSeekerProfile(
        userId,
        profileData,
      );
      return successResponse(res, createdProfile);
    } catch (error) {
      console.error("Error in createOrUpdateSeekerProfile controller:", error);
      throw errorResponse(res, "Failed to create/update seeker profile", 500);
    }
  }

  async updateSeekerProfile(req: Request, res: Response): Promise<Response> {
    try {
      const userId = (req as any).params.userId;
      const profileData = req.body;
      const { error } = seekerProfileUpdateSchema.validate(profileData);
      if (error) {
        return errorResponse(res, error.details[0].message, 400);
      }
      if (req.file && req.file.path) {
        const file = req.file as Express.Multer.File & { key: string };
        profileData.resume = `${process.env.BUCKET_URL}/resumes/${file.key}`;
      }
      const updatedProfile = await this.service.createOrUpdateSeekerProfile(
        userId,
        profileData,
      );
      return successResponse(res, updatedProfile);
    } catch (error) {
      console.error("Error in updateSeekerProfile controller:", error);
      throw errorResponse(res, "Failed to update seeker profile", 500);
    }
  }

  async updateSeekerProfilePicture(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const userId = (req as any).params.userId;
      if (!req.file || !req.file.path) {
        return errorResponse(res, "No file uploaded", 400);
      }
      const file = req.file as Express.Multer.File & { key: string };
      const imageUrl = `${process.env.BUCKET_URL}/profiles/${file.key}`;
      await this.service.updateSeekerProfile(userId, imageUrl);
      return successResponse(res, {
        message: "Profile picture updated successfully",
      });
    } catch (error) {
      console.error("Error in updateSeekerProfilePicture controller:", error);
      throw errorResponse(res, "Failed to update profile picture", 500);
    }
  }
}
