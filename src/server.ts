import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { rateLimiter } from "@middlewares/rate_limitter";

const server = express();

server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(cookieParser());
server.use(rateLimiter(100, 15 * 60 * 1000));
server.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, Cookie",
  );
  next();
});

export default server;
