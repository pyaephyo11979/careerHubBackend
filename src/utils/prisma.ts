import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
  omit: {
    user: {
      password: true,
    },
    employerProfile: {
      userId: true,
      companyId: true,
    },
    seekerProfile: {
      userId: true,
    },
    job: {
      employerId: true,
    },
    jobApplication: {
      jobId: true,
      seekerId: true,
    },
    refreshToken: {
      userId: true,
    },
    device: {
      userId: true,
    },
    passwordResetToken: {
      userId: true,
    },
    oTPCode: {
      userId: true,
    },
    auditLog: {
      userId: true,
    },
  },
});

export default prisma;
