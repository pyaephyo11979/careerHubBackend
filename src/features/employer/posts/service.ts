import prisma from "@utils/prisma";
import type { Job } from "@prisma/client";
import { paginatedResults } from "@/utils/paginate";
import type { PaginationParams } from "@interfaces/interfaces";
import { ApprovalStatus } from "@prisma/enums";
export default class Service {
  private prisma = prisma;

  async getPostCategories(): Promise<string[]> {
    try {
      const categories = await this.prisma.jobCategory.findMany({
        select: {
          name: true,
        },
      });
      return categories.map((category) => category.name);
    } catch (error) {
      console.error("Error fetching post categories:", error);
      throw new Error("Failed to fetch post categories");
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

  async createPost(postData: any) {
    try {
      const newPost = await this.prisma.job.create({
        data: postData,
      });
      await this.prisma.approvalQueue.create({
        data: {
          jobId: newPost.id,
          status: ApprovalStatus.PENDING,
        },
      });
      return newPost;
    } catch (error) {
      console.error("Error creating post:", error);
      throw new Error("Failed to create post");
    }
  }

  async updatePost(postId: string, updatedData: any) {
    try {
      const updatedPost = await this.prisma.job.update({
        where: { id: postId },
        data: updatedData,
      });
      return updatedPost;
    } catch (error) {
      console.error("Error updating post:", error);
      throw new Error("Failed to update post");
    }
  }

  async deletePost(postId: string) {
    try {
      const deletedPost = await this.prisma.job.delete({
        where: { id: postId },
      });
      return deletedPost;
    } catch (error) {
      console.error("Error deleting post:", error);
      throw new Error("Failed to delete post");
    }
  }
}
