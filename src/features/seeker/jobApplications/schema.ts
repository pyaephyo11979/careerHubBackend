import Joi from "joi";
const createJobApplicationSchema = Joi.object({
  coverLetter: Joi.string().optional(),
  expectedSalary: Joi.number().optional(),
});

export { createJobApplicationSchema };
