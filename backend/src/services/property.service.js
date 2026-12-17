import prisma from '../config/prisma.js';
import AppError from '../utils/appError.js';

const PROPERTY_SELECT = {
  id: true,
  title: true,
  description: true,
  price: true,
  location: true,
  images: true,
  createdById: true,
  createdBy: {
    select: {
      id: true,
      name: true,
    },
  },
  createdAt: true,
  updatedAt: true,
};

function formatProperty(property) {
  return {
    ...property,
    price: Number(property.price),
  };
}

/**
 * Retrieves all properties ordered by most recently created.
 */
export async function getAllProperties() {
  const properties = await prisma.property.findMany({
    select: PROPERTY_SELECT,
    orderBy: { createdAt: 'desc' },
  });

  return properties.map(formatProperty);
}

/**
 * Retrieves a single property by ID or throws 404 if not found.
 * @param {string} id
 */
export async function getPropertyById(id) {
  const property = await prisma.property.findUnique({
    where: { id },
    select: PROPERTY_SELECT,
  });

  if (!property) {
    throw new AppError('Property not found', 404);
  }

  return formatProperty(property);
}

/**
 * Creates a new property associated with the authenticated admin.
 * @param {{ title: string, description: string, price: number, location: string, images: string[] }} data
 * @param {string} adminId
 */
export async function createProperty(data, adminId) {
  const property = await prisma.property.create({
    data: {
      title: data.title,
      description: data.description,
      price: data.price,
      location: data.location,
      images: data.images ?? [],
      createdById: adminId,
    },
    select: PROPERTY_SELECT,
  });

  return formatProperty(property);
}

/**
 * Updates an existing property by ID or throws 404 if not found.
 * @param {string} id
 * @param {Partial<{ title: string, description: string, price: number, location: string, images: string[] }>} data
 */
export async function updateProperty(id, data) {
  const existing = await prisma.property.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError('Property not found', 404);
  }

  const property = await prisma.property.update({
    where: { id },
    data,
    select: PROPERTY_SELECT,
  });

  return formatProperty(property);
}

/**
 * Deletes a property by ID or throws 404 if not found.
 * @param {string} id
 */
export async function deleteProperty(id) {
  const existing = await prisma.property.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError('Property not found', 404);
  }

  await prisma.property.delete({
    where: { id },
  });
}
