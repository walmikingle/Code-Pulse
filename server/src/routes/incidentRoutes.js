
import express from 'express';

import { protect, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

import {
  createIncidentSchema,
  updateIncidentSchema,
  updateStatusSchema,
  updateSeveritySchema,
  assignIncidentSchema,
  listIncidentsQuerySchema,
} from '../validators/incidentValidator.js';

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  updateIncidentSeverity,
  assignIncident,
  deleteIncident,
} from '../controllers/incidentController.js';

const router = express.Router();

// All incident routes require authentication.
router.use(protect);

// Create and retrieve incidents.
router.post(
  '/',
  validate(createIncidentSchema),
  createIncident
);

router.get(
  '/',
  validate(listIncidentsQuerySchema, 'query'),
  getIncidents
);

router.get('/:id', getIncidentById);

// Update incident details.
router.patch(
  '/:id',
  validate(updateIncidentSchema),
  updateIncident
);

// Change status.
router.patch(
  '/:id/status',
  validate(updateStatusSchema),
  updateIncidentStatus
);

// Change severity.
router.patch(
  '/:id/severity',
  validate(updateSeveritySchema),
  updateIncidentSeverity
);

// Admin-only assignment.
router.patch(
  '/:id/assign',
  authorize('admin'),
  validate(assignIncidentSchema),
  assignIncident
);

// Delete incident.
router.delete('/:id', deleteIncident);

export default router;
