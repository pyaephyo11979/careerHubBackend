import "dotenv/config";
import prisma from "@/utils/prisma";
import { JobApplicationStatus } from "@prisma/enums";
import type { PaginationParams } from "@/interfaces/interfaces";
import Mailer from "@/utils/mailer";
import { jobApplicationApprovedTemplate } from "@/utils/emailTemplates";

export default class Service {
  private prisma = prisma;
  private mailer = new Mailer();

  async getJobApplicationsByEmployerId(
    employerId: string,
    pagination: PaginationParams,
  ) {
    try {
      const { limit, page } = pagination;
      const skip = (page! - 1) * limit!;
      const jobApplications = await this.prisma.jobApplication.findMany({
        where: { job: { employerId } },
        skip,
        take: limit,
        include: {
          seeker: {
            include: {
              user: true,
            },
          },
          job: true,
        },
      });
      const paginatedResult = {
        data: jobApplications,
        pagination: {
          page: page!,
          limit: limit!,
        },
      };
      return paginatedResult;
    } catch (error: any) {
      console.error(`Failed to get job applications by employer id: ${error}`);
      throw new Error(
        `Failed to get job applications by employer id: ${error.message}`,
      );
    }
  }
  async getJobApplicationsByJobId(jobId: string, pagination: PaginationParams) {
    try {
      const { limit, page } = pagination;
      const skip = (page! - 1) * limit!;
      const jobApplications = await this.prisma.jobApplication.findMany({
        where: { jobId },
        skip,
        take: limit,
        include: {
          seeker: {
            include: {
              user: true,
            },
          },
        },
      });
      const paginatedResult = {
        data: jobApplications,
        pagination: {
          page: page!,
          limit: limit!,
        },
      };
      return paginatedResult;
    } catch (error: any) {
      console.error(`Failed to get job applications by job id: ${error}`);
      throw new Error(
        `Failed to get job applications by job id: ${error.message}`,
      );
    }
  }
  async updateJobApplicationStatus(
    applicationId: string,
    status: JobApplicationStatus,
  ) {
    try {
      const updatedApplication = await this.prisma.jobApplication.update({
        where: { id: applicationId },
        data: { status },
        include: {
          seeker: {
            include: {
              user: true,
            },
          },
          job: true,
        },
      });
      if (updatedApplication.status === JobApplicationStatus.ACCEPTED) {
        await this.mailer.sendMail({
          from: process.env.MAIL_FROM!,
          to: updatedApplication.seeker.user.email,
          subject: "Job Application Approved",
          html: jobApplicationApprovedTemplate(updatedApplication.job.title),
        });
      }
      return updatedApplication;
    } catch (error: any) {
      console.error(`Failed to update job application status: ${error}`);
      throw new Error(
        `Failed to update job application status: ${error.message}`,
      );
    }
  }

  async getJobApplicationById(applicationId: string) {
    try {
      const jobApplication = await this.prisma.jobApplication.findUnique({
        where: { id: applicationId },
        include: {
          seeker: {
            include: {
              user: true,
            },
          },
          job: true,
        },
      });
      return jobApplication;
    } catch (error: any) {
      console.error(`Failed to get job application by id: ${error}`);
      throw new Error(`Failed to get job application by id: ${error.message}`);
    }
  }
}
