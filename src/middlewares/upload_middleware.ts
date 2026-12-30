import multer from "multer";
import multerS3 from "multer-s3";
import { s3 } from "@utils/s3";

const uploadPhoto = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.BUCKET_NAME || "",
    acl: "public-read",
    key: function (req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const fileExtension = file.originalname.split(".").pop();
      cb(null, `profiles/${uniqueSuffix}.${fileExtension}`);
    },
  }),
});

const uploadResume = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.BUCKET_NAME || "",
    acl: "public-read",
    key: function (req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const fileExtension = file.originalname.split(".").pop();
      cb(null, `resumes/${uniqueSuffix}.${fileExtension}`);
    },
  }),
});

export { uploadPhoto, uploadResume };
