import Joi from "joi";
export const seekerProfileCreateSchema = Joi.object({
  skills: Joi.array().items(Joi.string()).required(),
  workExperience: Joi.array()
    .items(
      Joi.object({
        companyName: Joi.string().required(),
        position: Joi.string().required(),
        startDate: Joi.date().required(),
        endDate: Joi.date().allow(null),
      }),
    )
    .required(),
  education: Joi.array()
    .items(
      Joi.object({
        institutionName: Joi.string().required(),
        degree: Joi.string().required(),
        fieldOfStudy: Joi.string().required(),
        startDate: Joi.date().required(),
        endDate: Joi.date().allow(null),
      }),
    )
    .required(),
  certifications: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      issuingOrganization: Joi.string().required(),
      issueDate: Joi.date().required(),
      expirationDate: Joi.date().allow(null),
    }),
  ),
  languages: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().required(),
        proficiency: Joi.string().valid(
          "beginner",
          "intermediate",
          "advanced",
          "native",
        ),
      }),
    )
    .required(),
});

export const seekerProfileUpdateSchema = Joi.object({
  skills: Joi.array().items(Joi.string()),
  workExperience: Joi.array().items(
    Joi.object({
      companyName: Joi.string().required(),
      position: Joi.string().required(),
      startDate: Joi.date().required(),
      endDate: Joi.date().allow(null),
    }),
  ),
  education: Joi.array().items(
    Joi.object({
      institutionName: Joi.string().required(),
      degree: Joi.string().required(),
      fieldOfStudy: Joi.string().required(),
      startDate: Joi.date().required(),
      endDate: Joi.date().allow(null),
    }),
  ),
  certifications: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      issuingOrganization: Joi.string().required(),
      issueDate: Joi.date().required(),
      expirationDate: Joi.date().allow(null),
    }),
  ),
  languages: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      proficiency: Joi.string()
        .valid("beginner", "intermediate", "advanced", "native")
        .required(),
    }),
  ),
});
