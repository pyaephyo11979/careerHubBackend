import Service from "./service";
import { successResponse, errorResponse } from "@utils/responseTemplate";
import type { Request, Response } from "express";
import type { PaginationParams } from "@interfaces/interfaces";
import { createJobApplicationSchema } from "./schema";

export default class Controller {
  private service = new Service();

  async getJobApplications(req: Request, res: Response) {
    try {
      const seekerId = (req as any).userId;
      const { page, limit } = req.query as unknown as PaginationParams;
      const paginationParams: PaginationParams = {
        page: parseInt(page as unknown as string) || 1,
        limit: parseInt(limit as unknown as string) || 10,
      };
      const jobApplications = await this.service.getJobApplicationsBySeekerId(
        seekerId,
        paginationParams,
      );
      return successResponse(res, { data: jobApplications }, 200);
    } catch (error: any) {
      console.error(error);
      return errorResponse(
        res,
        error.data?.message || "Internal server error",
        500,
      );
    }
  }

  async getJobApplicationById(req: Request, res: Response) {
    try {
      const applicationId = (req as any).params.applicationId;
      const jobApplication =
        await this.service.getJobApplicationById(applicationId);
      return successResponse(res, { data: jobApplication }, 200);
    } catch (error: any) {
      console.error(error);
      return errorResponse(
        res,
        error.data?.message || "Internal server error",
        500,
      );
    }
  }

  async applyForJob(req: Request, res: Response) {
    try {
      const { error } = createJobApplicationSchema.validate(req.body);
      if (error) {
        return errorResponse(res, error.details[0].message, 400);
      }
      const seekerId = (req as any).userId;
      const jobId = (req as any).params.jobId;
      const jobApplication = await this.service.applyForJob(
        seekerId,
        req.body,
        jobId,
      );
      return successResponse(res, { data: jobApplication }, 201);
    } catch (error: any) {
      console.error(error);
      return errorResponse(
        res,
        error.data?.message || "Internal server error",
        500,
      );
    }
  }
}
