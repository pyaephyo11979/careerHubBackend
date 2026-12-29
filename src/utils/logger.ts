import prisma from "./prisma";
import { AuditAction } from "../generated/prisma/client";

export async function createLog(userId: string | null, details?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.CREATE,
        details,
      },
    });
  } catch (error) {
    console.error("Error creating log:", error);
  }
}

export async function updateLog(userId: string | null, details?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.UPDATE,
        details,
      },
    });
  } catch (error) {
    console.error("Error updating log:", error);
  }
}

export async function deleteLog(userId: string | null, details?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.DELETE,
        details,
      },
    });
  } catch (error) {
    console.error("Error deleting log:", error);
  }
}

export async function passwordResetLog(userId: string | null, details?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.PASSWORD_RESET,
        details,
      },
    });
  } catch (error) {
    console.error("Error creating password reset log:", error);
  }
}

export async function passwordChangeLog(userId: string | null, details?: any) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.PASSWORD_CHANGE,
        details,
      },
    });
  } catch (error) {
    console.error("Error creating password change log:", error);
  }
}
