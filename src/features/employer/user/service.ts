import prisma from "@utils/prisma";
import type { Prisma, EmployerProfile } from "@prisma/client";
import type { PaginationParams } from "@interfaces/interfaces";

export default class Service {
  private prisma = prisma;
  async getEmployerProfileById(id: string) {
    try {
      return this.prisma.employerProfile.findUnique({
        where: { userId: id },
        include: { user: true },
      });
    } catch (error) {
      console.error(`Failed to get employer profile by id: ${error}`);
      throw Error(`Failed to get employer profile by id: ${error}`);
    }
  }

  async createEmployerProfile(data: Prisma.EmployerProfileCreateInput) {
    try {
      return this.prisma.employerProfile.create({
        data,
      });
    } catch (error) {
      console.error(`Failed to create employer profile: ${error}`);
      throw Error(`Failed to create employer profile: ${error}`);
    }
  }

  async updateEmployerProfile(
    id: string,
    data: Prisma.EmployerProfileUpdateInput,
  ) {
    try {
      return this.prisma.employerProfile.update({
        where: { userId: id },
        data,
      });
    } catch (error) {
      console.error(`Failed to update employer profile: ${error}`);
      throw Error(`Failed to update employer profile: ${error}`);
    }
  }

  async deleteEmployerProfile(id: string) {
    try {
      return this.prisma.employerProfile.delete({
        where: { userId: id },
      });
    } catch (error) {
      console.error(`Failed to delete employer profile: ${error}`);
      throw Error(`Failed to delete employer profile: ${error}`);
    }
  }

  async updateEmployerProfilePicture(id: string, profilePictureUrl: string) {
    try {
      return this.prisma.userProfileImage.upsert({
        where: { userId: id },
        update: { imageUrl: profilePictureUrl },
        create: { userId: id, imageUrl: profilePictureUrl },
      });
    } catch (error) {
      console.error(`Failed to update employer profile picture: ${error}`);
      throw Error(`Failed to update employer profile picture: ${error}`);
    }
  }
}
