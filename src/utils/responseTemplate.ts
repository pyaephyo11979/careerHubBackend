import type { Request, Response } from "express";
export const successResponse = (res: Response, data: any, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
  });
};

export const errorResponse = (
  res: Response,
  message: string,
  statusCode: number,
) => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};
