
import { z } from 'zod';

const objectIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  'Invalid ID format'
);

const severitySchema = z.enum([
  'critical',
  'high',
  'medium',
  'low',
]);

const statusSchema = z.enum([
  'open',
  'investigating',
  'resolved',
]);

const categorySchema = z.enum([
  'infrastructure',
  'security',
  'application',
  'network',
  'other',
]);

const tagsSchema = z.array(
  z.string()
    .trim()
    .min(1)
    .max(30)
    .transform((tag) => tag.toLowerCase())
).max(10).refine(
  (tags) => new Set(tags).size === tags.length,
  'Tags must be unique'
);

export const createIncidentSchema = z.object({
  title: z.string()
    .trim()
    .min(5)
    .max(120),

  description: z.string()
    .trim()
    .min(10)
    .max(5000),

  severity: severitySchema.default('medium'),

  category: categorySchema.default('other'),

  tags: tagsSchema.default([]),
}).strict();

export const updateIncidentSchema = z.object({
  title: z.string()
    .trim()
    .min(5)
    .max(120)
    .optional(),

  description: z.string()
    .trim()
    .min(10)
    .max(5000)
    .optional(),

  category: categorySchema.optional(),

  tags: tagsSchema.optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field is required'
);

export const updateStatusSchema = z.object({
  status: statusSchema,
}).strict();

export const updateSeveritySchema = z.object({
  severity: severitySchema,
}).strict();

export const assignIncidentSchema = z.object({
  assignedTo: objectIdSchema.nullable(),
}).strict();


export const listIncidentsQuerySchema = z.object({
  status: statusSchema.optional(),
  severity: severitySchema.optional(),
  category: categorySchema.optional(),

  search: z.string()
    .trim()
    .max(100)
    .optional(),

  page: z.coerce.number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(100)
    .default(10),
}).strict();
