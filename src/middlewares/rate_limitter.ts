import type { Request, Response, NextFunction } from "express";

const rateLimitMap = new Map<
  string,
  { count: number; lastRequestTime: number }
>();

export const rateLimiter = (limit: number, windowMs: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip;
    const currentTime = Date.now();

    if (!rateLimitMap.has(ip as any)) {
      rateLimitMap.set(ip as any, { count: 1, lastRequestTime: currentTime });
      return next();
    }

    const rateLimitInfo = rateLimitMap.get(ip as any)!;

    if (currentTime - rateLimitInfo.lastRequestTime > windowMs) {
      // Reset the count and timestamp if the window has passed
      rateLimitMap.set(ip as any, { count: 1, lastRequestTime: currentTime });
      return next();
    }

    if (rateLimitInfo.count >= limit) {
      return res
        .status(429)
        .json({ message: "Too many requests. Please try again later." });
    }

    rateLimitInfo.count += 1;
    rateLimitInfo.lastRequestTime = currentTime;
    rateLimitMap.set(ip as any, rateLimitInfo);

    next();
  };
};
