import {
  createProperty,
  deleteProperty,
  getAllProperties,
  getPropertyById,
  updateProperty,
} from '../services/property.service.js';

/**
 * GET /api/properties
 */
export async function listProperties(_req, res) {
  const properties = await getAllProperties();

  res.status(200).json({
    status: 'success',
    results: properties.length,
    data: { properties },
  });
}

/**
 * GET /api/properties/:id
 */
export async function getProperty(req, res) {
  const property = await getPropertyById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: { property },
  });
}

/**
 * POST /api/properties
 */
export async function createPropertyHandler(req, res) {
  const property = await createProperty(req.body, req.user.id);

  res.status(201).json({
    status: 'success',
    data: { property },
  });
}

/**
 * PUT /api/properties/:id
 */
export async function updatePropertyHandler(req, res) {
  const property = await updateProperty(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    data: { property },
  });
}

/**
 * DELETE /api/properties/:id
 */
export async function deletePropertyHandler(req, res) {
  await deleteProperty(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'Property deleted successfully',
  });
}
