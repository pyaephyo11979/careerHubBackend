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

  async getAllPostsByEmployerId(
    employerId: string,
    pagination: PaginationParams,
  ) {
    const limit = pagination.limit || 10;
    const page = pagination.page || 1;
    try {
      const posts = await this.prisma.job.findMany({
        where: { employerId },
        skip: (page - 1) * limit,
        take: limit,
      });
      const paginatedResult = await paginatedResults(posts, pagination);
      return paginatedResult;
    } catch (error) {
      console.error("Error fetching posts:", error);
      throw new Error("Failed to fetch posts");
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
      if (queryParams.categoryId) {
        whereClause.categoryId = queryParams.categoryId;
      }
      if (queryParams.positionType) {
        whereClause.positionType = queryParams.positionType;
      }
      if (queryParams.location) {
        whereClause.location = {
          contains: queryParams.location,
          mode: "insensitive",
        };
      }
      if (queryParams.companyName) {
        whereClause.employer = {
          companyName: {
            contains: queryParams.companyName,
            mode: "insensitive",
          },
        };
      }
      if (queryParams.positionLevel) {
        whereClause.positionLevel = queryParams.positionLevel;
      }
      if (queryParams.salaryRange) {
        const [minSalary, maxSalary] = queryParams.salaryRange.split("-");
        whereClause.salary = {
          gte: parseInt(minSalary),
          lte: parseInt(maxSalary),
        };
      }

      const posts = await this.prisma.job.findMany({
        where: whereClause,
        include: {
          category: true,
          employer: true,
        },
        skip: (paginationParams.page! - 1) * paginationParams.limit!,
        take: paginationParams.limit!,
      });

      const totalPosts = await this.prisma.job.count({
        where: whereClause,
      });

      const paginatedResult = {
        data: posts,
        pagination: {
          page: paginationParams.page!,
          limit: paginationParams.limit!,
          total: totalPosts,
        },
      };

      return paginatedResult;
    } catch (error) {
      throw new Error("Error occurred while fetching posts");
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
      throw new Error("Error occurred while fetching the post");
    }
  }

  async approvePost(postId: string, adminId: string) {
    try {
      const post = await this.prisma.job.findUnique({
        where: { id: postId },
        include: {
          approvalQueues: true,
        },
      });

      if (!post) {
        throw new Error("Post not found");
      }

      if (post.approvalQueues[0].status === ApprovalStatus.APPROVED) {
        throw new Error("Post is already approved");
      }

      const updatedApprovalQueue = await this.prisma.approvalQueue.update({
        where: { id: post.approvalQueues[0].id, approverId: adminId },
        data: { status: ApprovalStatus.APPROVED },
      });

      return updatedApprovalQueue;
    } catch (error) {
      throw new Error("Error occurred while approving the post");
    }
  }

  async createJobCategory(categoryName: string) {
    try {
      const existingCategory = await this.prisma.jobCategory.findUnique({
        where: { name: categoryName },
      });

      if (existingCategory) {
        throw new Error("Category already exists");
      }

      const newCategory = await this.prisma.jobCategory.create({
        data: { name: categoryName },
      });

      return newCategory;
    } catch (error) {
      throw new Error("Error occurred while creating job category");
    }
  }
}
