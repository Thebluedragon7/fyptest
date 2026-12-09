import { z } from "zod";

const booleanish = z.preprocess(
  (value) => value === true || value === "true" || value === "1" || value === 1,
  z.boolean(),
);

const optionalBooleanish = z.preprocess((value) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  return value === true || value === "true" || value === "1" || value === 1;
}, z.boolean().optional());

const password = z.string().min(8).max(72);

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const adminLoginSchema = z.object({
  username: z.string().min(1).max(191),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  token: z.string().min(1),
});

export const humanCreateSchema = z.object({
  name: z.string().min(1).max(191),
  age: z.coerce.number().int().min(0).max(150),
  email: z.email(),
  phone: z.string().min(1).max(191),
  password,
  verified: booleanish.default(false),
});

export const humanUpdateSchema = z.object({
  name: z.string().min(1).max(191).optional(),
  age: z.coerce.number().int().min(0).max(150).optional(),
  email: z.email().optional(),
  phone: z.string().min(1).max(191).optional(),
  password: password.optional(),
  verified: optionalBooleanish,
});

export const carCreateSchema = z.object({
  name: z.string().min(1).max(191),
  model: z.string().min(1).max(191),
  humanId: z.string().min(1).max(191).optional(),
});

export const carUpdateSchema = z.object({
  name: z.string().min(1).max(191).optional(),
  model: z.string().min(1).max(191).optional(),
  humanId: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().min(1).max(191).nullable().optional(),
  ),
});

export const adminCreateSchema = z.object({
  firstName: z.string().min(1).max(191),
  lastName: z.string().min(1).max(191),
  username: z.string().min(1).max(191),
  password,
});

export const adminUpdateSchema = z.object({
  firstName: z.string().min(1).max(191).optional(),
  lastName: z.string().min(1).max(191).optional(),
  username: z.string().min(1).max(191).optional(),
  password: password.optional(),
});

export type HumanCreateInput = z.infer<typeof humanCreateSchema>;
export type HumanUpdateInput = z.infer<typeof humanUpdateSchema>;
export type CarCreateInput = z.infer<typeof carCreateSchema>;
export type CarUpdateInput = z.infer<typeof carUpdateSchema>;
export type AdminCreateInput = z.infer<typeof adminCreateSchema>;
export type AdminUpdateInput = z.infer<typeof adminUpdateSchema>;
