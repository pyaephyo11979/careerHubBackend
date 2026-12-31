import prisma from "@utils/prisma";
import type { PaginationParams, FilterParams } from "@interfaces/interfaces";
import { paginatedResults } from "@utils/paginate";
import { ApprovalStatus } from "@prisma/enums";
export default class Service {
  private prisma = prisma;

  async getCategories() {
    try {
      const categories = await this.prisma.jobCategory.findMany();
      return categories;
    } catch (error) {
      throw new Error("Error occurred while fetching categories");
    }
  }

  async getJobTypes() {
    try {
      const jobTypes = await this.prisma.job.findMany({
        select: {
          positionType: true,
        },
        distinct: ["positionType"],
      });
      return jobTypes.map((job) => job.positionType);
    } catch (error) {
      throw new Error("Error occurred while fetching job types");
    }
  }

  async getLocations() {
    try {
      const locations = await this.prisma.job.findMany({
        select: {
          location: true,
        },
        distinct: ["location"],
      });
      return locations.map((job) => job.location);
    } catch (error) {
      throw new Error("Error occurred while fetching locations");
    }
  }

  async getCompanies() {
    try {
      const companies = await this.prisma.job.findMany({
        select: {
          employer: {
            select: {
              companyName: true,
            },
          },
        },
        distinct: ["employerId"],
      });
      return companies.map((job) => job.employer.companyName);
    } catch (error) {
      throw new Error("Error occurred while fetching companies");
    }
  }

  async getPositionLevels() {
    try {
      const positionLevels = await this.prisma.job.findMany({
        select: {
          positionLevel: true,
        },
        distinct: ["positionLevel"],
      });
      return positionLevels.map((job) => job.positionLevel);
    } catch (error) {
      throw new Error("Error occurred while fetching position levels");
    }
  }

  async getPosts(
    queryParams: FilterParams,
    paginationParams: PaginationParams,
  ) {
    const whereClause: any = {
      approvalQueue: {
        status: ApprovalStatus.APPROVED,
      },
      deletedAt: null,
    };
    try {
      if (queryParams.title) {
        whereClause.title = {
          contains: queryParams.title,
          mode: "insensitive",
        };
      }
      if (queryParams.jobType) {
        whereClause.positionType = queryParams.jobType;
      }
      if (queryParams.location) {
        whereClause.location = {
          contains: queryParams.location,
          mode: "insensitive",
        };
      }
      if (queryParams.positionLevel) {
        whereClause.positionLevel = queryParams.positionLevel;
      }
      if (queryParams.company) {
        whereClause.employer = {
          companyName: {
            contains: queryParams.company,
            mode: "insensitive",
          },
        };
      }
      if (queryParams.category) {
        whereClause.category.name = {
          contains: queryParams.category,
          mode: "insensitive",
        };
      }
      if (queryParams.salaryRange) {
        const [minSalary, maxSalary] = queryParams.salaryRange.split("-");
        whereClause.salary = {
          gte: parseInt(minSalary),
          lte: parseInt(maxSalary),
        };
      }
      const page = paginationParams.page || 1;
      const limit = paginationParams.limit || 10;
      const skip = (page - 1) * limit;

      const posts = await this.prisma.job.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          category: true,
          employer: true,
        },
      });
      const paginatedPosts = paginatedResults(posts, paginationParams);

      return paginatedPosts;
    } catch (error) {
      console.error("Error while filtering posts:", error);
      throw new Error("Error occurred while filtering posts");
    }
  }
  async getPostById(postId: string) {
    try {
      const post = await this.prisma.job.findUnique({
        where: {
          id: postId,
          deletedAt: null,
          approvalQueue: { status: ApprovalStatus.APPROVED },
        },
        include: {
          category: true,
          employer: true,
        },
      });
      if (!post) {
        throw new Error("Post not found");
      }
      return post;
    } catch (error) {
      console.error("Error while fetching the post:", error);
      throw new Error("Error occurred while fetching the post");
    }
  }
  async getPostsByEmployerId(employerId: string, pagination: PaginationParams) {
    try {
      const limit = pagination.limit || 10;
      const page = pagination.page || 1;
      const posts = await this.prisma.job.findMany({
        where: {
          employerId,
          deletedAt: null,
          approvalQueue: { status: ApprovalStatus.APPROVED },
        },
        skip: (page - 1) * limit,
        take: limit,
      });
      const paginatedResult = await paginatedResults(posts, pagination);
      return paginatedResult;
    } catch (error) {
      console.error("Error fetching posts by employer ID:", error);
      throw new Error("Failed to fetch posts by employer ID");
    }
  }
}
