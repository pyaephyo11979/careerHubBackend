import prisma from "@utils/prisma";
import type { Prisma, User, SeekerProfile } from "@prisma/client";

export default class Service {
  private prisma = prisma;

  async getUserProfile(userId: User["id"]): Promise<User | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          seekerProfile: true,
        },
      });
      return user;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      throw new Error("Failed to fetch user profile");
    }
  }

  async createOrUpdateSeekerProfile(
    userId: User["id"],
    profileData: Partial<
      Pick<
        Prisma.SeekerProfileUncheckedCreateInput,
        | "resume"
        | "skills"
        | "workExperience"
        | "education"
        | "certifications"
        | "languages"
      >
    >,
  ): Promise<SeekerProfile> {
    try {
      const existingProfile = await this.prisma.seekerProfile.findUnique({
        where: { userId },
      });

      if (existingProfile) {
        return await this.prisma.seekerProfile.update({
          where: { userId },
          data: profileData,
        });
      } else {
        return await this.prisma.seekerProfile.create({
          data: {
            userId,
            ...profileData,
          },
        });
      }
    } catch (error) {
      console.error("Error creating/updating seeker profile:", error);
      throw new Error("Failed to create/update seeker profile");
    }
  }

  async updateSeekerProfile(userId: string, imageUrl: string) {
    try {
      const existingProfile = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!existingProfile) {
        throw new Error("Seeker profile not found");
      }

      const updatedProfilePicture = await this.prisma.userProfileImage.upsert({
        where: { userId },
        update: { imageUrl },
        create: {
          userId,
          imageUrl,
        },
      });

      return updatedProfilePicture;
    } catch (error) {
      console.error("Error updating seeker profile:", error);
      throw new Error("Failed to update seeker profile");
    }
  }
}
