import Joi from "joi";
const crateEmployerProfileSchema = Joi.object({
  companyName: Joi.string().required(),
  website: Joi.string().uri().optional(),
  description: Joi.string().optional(),
});

const updateEmployerProfileSchema = Joi.object({
  companyName: Joi.string().optional(),
  website: Joi.string().uri().optional(),
  description: Joi.string().optional(),
});

export { crateEmployerProfileSchema, updateEmployerProfileSchema };
