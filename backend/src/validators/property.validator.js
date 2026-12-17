import { z } from 'zod';

const basePropertySchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters long')
    .max(150, 'Title must not exceed 150 characters'),
  description: z
    .string({ error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters long')
    .max(5000, 'Description must not exceed 5000 characters'),
  price: z
    .number({ error: 'Price must be a valid number' })
    .finite('Price must be a finite number')
    .positive('Price must be a positive number')
    .max(9999999999.99, 'Price exceeds maximum allowed value'),
  location: z
    .string({ error: 'Location is required' })
    .trim()
    .min(2, 'Location must be at least 2 characters long')
    .max(255, 'Location must not exceed 255 characters'),
  images: z
    .array(
      z.string({ error: 'Each image must be a URL string' }).trim().url('Each image must be a valid URL'),
      { error: 'Images must be an array of valid URLs' }
    ),
});

export const createPropertySchema = basePropertySchema.extend({
  images: basePropertySchema.shape.images.default([]),
});

export const updatePropertySchema = basePropertySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const propertyIdParamSchema = z.object({
  id: z.string().uuid('Invalid property ID format'),
});
