import { Router } from 'express';
import {
  createPropertyHandler,
  deletePropertyHandler,
  getProperty,
  listProperties,
  updatePropertyHandler,
} from '../controllers/property.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/role.middleware.js';
import { validate, validateParams } from '../middleware/validate.middleware.js';
import {
  createPropertySchema,
  propertyIdParamSchema,
  updatePropertySchema,
} from '../validators/property.validator.js';

const router = Router();

// Public read endpoints
router.get('/', listProperties);
router.get('/:id', validateParams(propertyIdParamSchema), getProperty);

// Admin-only write endpoints
router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN'),
  validate(createPropertySchema),
  createPropertyHandler
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  validateParams(propertyIdParamSchema),
  validate(updatePropertySchema),
  updatePropertyHandler
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  validateParams(propertyIdParamSchema),
  deletePropertyHandler
);

export default router;
