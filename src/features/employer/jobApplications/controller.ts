import Service from "./service";
import { successResponse, errorResponse } from "@utils/responseTemplate";
import type { Request, Response } from "express";
import type { PaginationParams } from "@interfaces/interfaces";

export default class Controller {
  private service = new Service();

  async getJobApplications(req: Request, res: Response) {
    try {
      const employerId = (req as any).userId;
      const { page, limit } = req.query as unknown as PaginationParams;
      const paginationParams: PaginationParams = {
        page: parseInt(page as unknown as string) || 1,
        limit: parseInt(limit as unknown as string) || 10,
      };
      const jobApplications = await this.service.getJobApplicationsByEmployerId(
        employerId,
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

  async getJobApplicationsByJobId(req: Request, res: Response) {
    try {
      const jobId = (req as any).params.jobId;
      const { page, limit } = req.query as unknown as PaginationParams;
      const paginationParams: PaginationParams = {
        page: parseInt(page as unknown as string) || 1,
        limit: parseInt(limit as unknown as string) || 10,
      };
      const jobApplications = await this.service.getJobApplicationsByJobId(
        jobId,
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

  async updateJobApplicationStatus(req: Request, res: Response) {
    try {
      const applicationId = (req as any).params.applicationId;
      const { status } = req.body;
      const updatedApplication = await this.service.updateJobApplicationStatus(
        applicationId,
        status,
      );
      return successResponse(res, { data: updatedApplication }, 200);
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
