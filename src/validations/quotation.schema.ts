import { z } from "zod";

import {
  getBusinessConfig,
  isValidBusiness,
} from "../config/quotation.config";

import type {
  QuotationFormData,
} from "../types/quotation.types";

/* ==========================================
   CUSTOMER DETAILS VALIDATION
========================================== */

const customerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(100, "Name is too long"),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .toLowerCase(),

  phone: z
    .string()
    .trim()
    .regex(
      /^[6-9]\d{9}$/,
      "Enter a valid 10-digit Indian mobile number"
    ),

  companyName: z
    .string()
    .trim()
    .max(150)
    .optional(),

  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(100),
}).strict();

/* ==========================================
   BASE QUOTATION SCHEMA
========================================== */

const baseQuotationSchema = z.object({
  business: z.enum([
    "vibhushanam",
    "jagsome-electricals",
    "fast-response",
    "quick-cargo",
    "manpower-solutions",
  ]),

  service: z
    .string()
    .trim()
    .min(1, "Please select a service")
    .max(100),

  requirements: z.record(
    z.string(),
    z.union([
      z.string().trim().max(3000),
      z.number().finite(),
    ])
  ),

  customer: customerSchema,

  additionalRequirements: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  consent: z.boolean().refine(
    (value) => value === true,
    {
      message: "Please accept the privacy consent",
    }
  ),
}).strict();

/* ==========================================
   DYNAMIC BUSINESS VALIDATION
========================================== */

export const quotationSchema =
  baseQuotationSchema.superRefine((data, ctx) => {
    if (!isValidBusiness(data.business)) {
      ctx.addIssue({
        code: "custom",
        path: ["business"],
        message: "Invalid business selected",
      });

      return;
    }

    const config = getBusinessConfig(
      data.business
    );

    /* ========================================
       SERVICE VALIDATION
    ======================================== */

    const validService = config.services.some(
      (service) => service.value === data.service
    );

    if (!validService) {
      ctx.addIssue({
        code: "custom",
        path: ["service"],
        message: "Invalid service selected",
      });
    }

    /* ========================================
       REJECT UNKNOWN REQUIREMENT FIELDS
    ======================================== */

    const allowedFields = new Set(
      config.fields.map((field) => field.name)
    );

    for (const key of Object.keys(data.requirements)) {
      if (!allowedFields.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["requirements", key],
          message: "Unknown requirement field",
        });
      }
    }

    /* ========================================
       VALIDATE BUSINESS SPECIFIC FIELDS
    ======================================== */

    for (const field of config.fields) {
      const value = data.requirements[field.name];

      const path = [
        "requirements",
        field.name,
      ];

      const isEmpty =
        value === undefined ||
        value === null ||
        (
          typeof value === "string" &&
          value.trim() === ""
        );

      /* Required Field */

      if (isEmpty) {
        if (field.required) {
          ctx.addIssue({
            code: "custom",
            path,
            message: `${field.label} is required`,
          });
        }

        continue;
      }

      /* Number Field */

      if (field.type === "number") {
        const numberValue = Number(value);

        if (!Number.isFinite(numberValue)) {
          ctx.addIssue({
            code: "custom",
            path,
            message: `${field.label} must be a valid number`,
          });

          continue;
        }

        if (
          field.min !== undefined &&
          numberValue < field.min
        ) {
          ctx.addIssue({
            code: "custom",
            path,
            message:
              `${field.label} must be at least ${field.min}`,
          });
        }

        if (
          field.max !== undefined &&
          numberValue > field.max
        ) {
          ctx.addIssue({
            code: "custom",
            path,
            message:
              `${field.label} must not exceed ${field.max}`,
          });
        }

        if (
          ["quantity", "participants"].includes(field.name) &&
          !Number.isInteger(numberValue)
        ) {
          ctx.addIssue({
            code: "custom",
            path,
            message: `${field.label} must be a whole number`,
          });
        }

        continue;
      }

      /* Non-numeric Fields */

      if (typeof value !== "string") {
        ctx.addIssue({
          code: "custom",
          path,
          message: `${field.label} must be text`,
        });

        continue;
      }

      /* Select Field */

      if (field.type === "select") {
        const validOption = field.options?.some(
          (option) => option.value === value
        );

        if (!validOption) {
          ctx.addIssue({
            code: "custom",
            path,
            message: `Invalid ${field.label} selected`,
          });
        }
      }

      /* Date Field */

      if (field.type === "date") {
        const parsedDate = new Date(
          `${value}T00:00:00Z`
        );

        const validDate =
          /^\d{4}-\d{2}-\d{2}$/.test(value) &&
          !Number.isNaN(parsedDate.getTime()) &&
          parsedDate.toISOString().slice(0, 10) === value;

        if (!validDate) {
          ctx.addIssue({
            code: "custom",
            path,
            message: `Enter a valid ${field.label}`,
          });
        }
      }

      /* Time Field */

      if (
        field.type === "time" &&
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)
      ) {
        ctx.addIssue({
          code: "custom",
          path,
          message: `Enter a valid ${field.label}`,
        });
      }

      /* Email Field */

      if (
        field.type === "email" &&
        !z.string().email().safeParse(value).success
      ) {
        ctx.addIssue({
          code: "custom",
          path,
          message: `Enter a valid ${field.label}`,
        });
      }

      /* Phone Field */

      if (
        field.type === "tel" &&
        !/^[6-9]\d{9}$/.test(value)
      ) {
        ctx.addIssue({
          code: "custom",
          path,
          message: `Enter a valid ${field.label}`,
        });
      }
    }
  });

/* ==========================================
   VALIDATION RESULT TYPE
========================================== */

type ValidationResult =
  | {
      success: true;
      data: QuotationFormData;
    }
  | {
      success: false;
      errors: Record<string, string>;
    };

/* ==========================================
   VALIDATE QUOTATION FUNCTION
========================================== */

export function validateQuotation(
  payload: unknown
): ValidationResult {
  const result = quotationSchema.safeParse(
    payload
  );

  if (!result.success) {
    const errors: Record<string, string> = {};

    for (const issue of result.error.issues) {
      const field = issue.path.join(".") || "body";

      if (!errors[field]) {
        errors[field] = issue.message;
      }
    }

    return {
      success: false,
      errors,
    };
  }

  const data = result.data;

  const config = getBusinessConfig(
    data.business
  );

  /* Normalize numeric requirements */

  for (const field of config.fields) {
    const value = data.requirements[field.name];

    if (
      field.type === "number" &&
      value !== undefined &&
      value !== ""
    ) {
      data.requirements[field.name] =
        Number(value);
    }
  }

  return {
    success: true,
    data,
  };
}