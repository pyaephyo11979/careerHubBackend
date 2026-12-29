export interface PaginationParams {
  page?: number;
  limit?: number;
  skip?: number;
}

export interface FilterParams {
  [key: string]: any;
}
