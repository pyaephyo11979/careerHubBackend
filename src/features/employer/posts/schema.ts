import Joi from "joi";
const createPostSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  location: Joi.string().required(),
  requirements: Joi.array().items(Joi.string()).required(),
  salary: Joi.number().optional(),
  positiionLevel: Joi.string().valid("Entry", "Mid", "Senior").required(),
  positionType: Joi.string()
    .valid("Full-time", "Part-time", "Contract")
    .required(),
  categoryId: Joi.number().required(),
});

const updatePostSchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().optional(),
  location: Joi.string().optional(),
  requirements: Joi.array().items(Joi.string()).optional(),
  salary: Joi.number().optional(),
  positiionLevel: Joi.string().valid("Entry", "Mid", "Senior").optional(),
  positionType: Joi.string()
    .valid("Full-time", "Part-time", "Contract")
    .optional(),
  categoryId: Joi.number().optional(),
});

export { createPostSchema, updatePostSchema };
