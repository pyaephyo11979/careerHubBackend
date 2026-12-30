import type { PaginationParams } from "@interfaces/interfaces";

export const paginatedResults = <T>(
  data: T[],
  pagination: PaginationParams,
): { results: T[]; totalPages: number; currentPage: number } => {
  const page = pagination.page || 1;
  const limit = pagination.limit || 10;
  const skip = (page - 1) * limit;

  const totalResults = data.length;
  const totalPages = Math.ceil(totalResults / limit);

  if (page > totalPages && totalResults > 0) {
    throw new Error("Page number exceeds total pages");
  }

  const paginatedData = data.slice(skip, skip + limit);

  return {
    results: paginatedData,
    totalPages,
    currentPage: page,
  };
};
