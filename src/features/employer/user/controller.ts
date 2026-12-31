import "dotenv/config";
import Service from "./service";
import type { Request, Response } from "express";
import { successResponse, errorResponse } from "@utils/responseTemplate";
import {
  crateEmployerProfileSchema,
  updateEmployerProfileSchema,
} from "./schema";
export default class Controller {
  private service = new Service();

  async getEmployerProfileById(req: Request, res: Response) {
    try {
      const { id } = (req as any).userId;
      const employerProfile = await this.service.getEmployerProfileById(id);
      if (!employerProfile) {
        return errorResponse(res, "Employer profile not found", 404);
      }
      return successResponse(res, employerProfile);
    } catch (error) {
      console.error(`Failed to get employer profile by id: ${error}`);
      return errorResponse(res, "Failed to get employer profile by id", 500);
    }
  }

  async createEmployerProfile(req: Request, res: Response) {
    try {
      const { error, value } = crateEmployerProfileSchema.validate(req.body);
      if (error) {
        return errorResponse(res, error.details[0].message, 400);
      }
      const { id } = (req as any).userId;
      const employerProfile = await this.service.createEmployerProfile({
        ...value,
        user: { connect: { id } },
      });
      return successResponse(res, employerProfile, 201);
    } catch (error) {
      console.error(`Failed to create employer profile: ${error}`);
      return errorResponse(res, "Failed to create employer profile", 500);
    }
  }

  async updateEmployerProfile(req: Request, res: Response) {
    try {
      const { error, value } = updateEmployerProfileSchema.validate(req.body);
      if (error) {
        return errorResponse(res, error.details[0].message, 400);
      }
      const { id } = (req as any).userId;
      const employerProfile = await this.service.updateEmployerProfile(
        id,
        value,
      );
      return successResponse(res, employerProfile);
    } catch (error) {
      console.error(`Failed to update employer profile: ${error}`);
      return errorResponse(res, "Failed to update employer profile", 500);
    }
  }

  async deleteEmployerProfile(req: Request, res: Response) {
    try {
      const { id } = (req as any).userId;
      await this.service.deleteEmployerProfile(id);
      return successResponse(res, null, 204);
    } catch (error) {
      console.error(`Failed to delete employer profile: ${error}`);
      return errorResponse(res, "Failed to delete employer profile", 500);
    }
  }

  async updateEmployerProfilePicture(req: Request, res: Response) {
    try {
      const { id } = (req as any).userId;
      if (!req.file || !req.file.path) {
        return errorResponse(res, "Profile picture is required", 400);
      }
      const file = req.file as Express.Multer.File & { key: string };
      const profilePictureUrl = `${process.env.BUCKET_URL}/profiles/${file.key}`;
      const updatedProfile = await this.service.updateEmployerProfilePicture(
        id,
        profilePictureUrl,
      );
      return successResponse(res, updatedProfile);
    } catch (error) {
      console.error(`Failed to update employer profile picture: ${error}`);
      return errorResponse(
        res,
        "Failed to update employer profile picture",
        500,
      );
    }
  }
}
