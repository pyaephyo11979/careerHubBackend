import prisma from "@utils/prisma";
import type { PaginationParams } from "@interfaces/interfaces";
import { paginatedResults } from "@utils/paginate";
export default class Service {
  private prisma = prisma;

  async getJobApplicationsBySeekerId(
    seekerId: string,
    pagination: PaginationParams,
  ) {
    try {
      const page = pagination.page || 1;
      const limit = pagination.limit || 10;
      const skip = (page - 1) * limit;
      const totalApplications = await this.prisma.jobApplication.count({
        where: { seekerId },
      });
      const totalPages = Math.ceil(totalApplications / limit);
      if (page > totalPages && totalApplications > 0) {
        throw new Error("Page number exceeds total pages");
      }
      const jobApplications = await this.prisma.jobApplication.findMany({
        where: { seekerId },
        skip,
        take: limit,
        include: {
          job: true,
        },
      });
      return paginatedResults(jobApplications, pagination);
    } catch (error) {
      console.error("Error fetching job applications:", error);
      throw new Error("Failed to fetch job applications");
    }
  }

  async getJobApplicationById(applicationId: string) {
    try {
      const jobApplication = await this.prisma.jobApplication.findUnique({
        where: { id: applicationId },
        include: {
          job: true,
        },
      });
      if (!jobApplication) {
        throw new Error("Job application not found");
      }
      return jobApplication;
    } catch (error) {
      console.error("Error fetching job application:", error);
      throw new Error("Failed to fetch job application");
    }
  }
  async applyForJob(seekerId: string, jobApplicationData: any, jobId: string) {
    try {
      const existingApplication = await this.prisma.jobApplication.findFirst({
        where: { seekerId, jobId },
      });
      if (existingApplication) {
        throw new Error("You have already applied for this job");
      }
      const newApplication = await this.prisma.jobApplication.create({
        data: {
          seekerId,
          jobId,
          ...jobApplicationData,
        },
      });
      return newApplication;
    } catch (error) {
      console.error("Error applying for job:", error);
      throw new Error("Failed to apply for job");
    }
  }
}
