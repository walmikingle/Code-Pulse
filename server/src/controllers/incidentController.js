
import mongoose from 'mongoose';
import Incident from '../models/Incident.js';
import User from '../models/User.js';

const isAdmin = (user) => user.role === 'admin';

const canModify = (incident, user) => {
  return isAdmin(user) ||
    incident.createdBy.toString() === user._id.toString();
};

const findActiveIncident = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return Incident.findOne({
    _id: id,
    deletedAt: null,
  });
};

// CREATE INCIDENT
export const createIncident = async (req, res) => {
  const incident = await Incident.create({
    ...req.body,
    createdBy: req.user._id,
    activityLog: [
      {
        action: 'created',
        description: 'Incident created',
        performedBy: req.user._id,
      },
    ],
  });

  return res.status(201).json({
    success: true,
    data: { incident },
  });
};

// GET ALL INCIDENTS
export const getIncidents = async (req, res) => {
const {
  status,
  severity,
  category,
  search,
  page,
  limit,
} = req.query;

const currentPage = page;
const pageSize = limit;

  // const currentPage = Math.max(1, Number(page) || 1);
  // const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

  const filter = {
    deletedAt: null,
  };

  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (category) filter.category = category;

  if (search && typeof search === 'string') {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    filter.$or = [
      { title: { $regex: escapedSearch, $options: 'i' } },
      { description: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  const [incidents, total] = await Promise.all([
    Incident.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize),

    Incident.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      incidents,
      pagination: {
        page: currentPage,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    },
  });
};

// GET SINGLE INCIDENT
export const getIncidentById = async (req, res) => {
  const incident = await findActiveIncident(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Incident not found',
      },
    });
  }

  await incident.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'assignedTo', select: 'name email' },
    { path: 'activityLog.performedBy', select: 'name email' },
  ]);

  return res.status(200).json({
    success: true,
    data: { incident },
  });
};

// UPDATE INCIDENT DETAILS
export const updateIncident = async (req, res) => {
  const incident = await findActiveIncident(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Incident not found',
      },
    });
  }

  if (!canModify(incident, req.user)) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'You cannot modify this incident',
      },
    });
  }

  Object.assign(incident, req.body);

  incident.activityLog.push({
    action: 'updated',
    description: 'Incident details updated',
    performedBy: req.user._id,
  });

  await incident.save();

  return res.status(200).json({
    success: true,
    data: { incident },
  });
};

// CHANGE INCIDENT STATUS
export const updateIncidentStatus = async (req, res) => {
  const incident = await findActiveIncident(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Incident not found',
      },
    });
  }

  if (!canModify(incident, req.user)) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'You cannot modify this incident',
      },
    });
  }

  const newStatus = req.body.status;

  if (incident.status === newStatus) {
    return res.status(200).json({
      success: true,
      data: { incident },
    });
  }

  const oldStatus = incident.status;

  incident.status = newStatus;
  incident.resolvedAt =
    newStatus === 'resolved' ? new Date() : null;

  let action = 'status_changed';

  if (newStatus === 'resolved') {
    action = 'resolved';
  } else if (oldStatus === 'resolved') {
    action = 'reopened';
  }

  incident.activityLog.push({
    action,
    description: `Status changed from ${oldStatus} to ${newStatus}`,
    performedBy: req.user._id,
  });

  await incident.save();

  return res.status(200).json({
    success: true,
    data: { incident },
  });
};

// CHANGE INCIDENT SEVERITY
export const updateIncidentSeverity = async (req, res) => {
  const incident = await findActiveIncident(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Incident not found',
      },
    });
  }

  if (!canModify(incident, req.user)) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'You cannot modify this incident',
      },
    });
  }

  const oldSeverity = incident.severity;
  const newSeverity = req.body.severity;

  if (oldSeverity === newSeverity) {
    return res.status(200).json({
      success: true,
      data: { incident },
    });
  }

  incident.severity = newSeverity;

  incident.activityLog.push({
    action: 'severity_changed',
    description: `Severity changed from ${oldSeverity} to ${newSeverity}`,
    performedBy: req.user._id,
  });

  await incident.save();

  return res.status(200).json({
    success: true,
    data: { incident },
  });
};

// ASSIGN INCIDENT
export const assignIncident = async (req, res) => {
  const incident = await findActiveIncident(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Incident not found',
      },
    });
  }

  const newAssigneeId = req.body.assignedTo;

  if (newAssigneeId) {
    const userExists = await User.exists({
      _id: newAssigneeId,
    });

    if (!userExists) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'Assigned user not found',
        },
      });
    }
  }

  const oldAssignee = incident.assignedTo?.toString() || null;

  if (oldAssignee === newAssigneeId) {
    return res.status(200).json({
      success: true,
      data: { incident },
    });
  }

  incident.assignedTo = newAssigneeId;

  incident.activityLog.push({
    action: newAssigneeId ? 'assigned' : 'unassigned',
    description: newAssigneeId
      ? 'Incident assigned to a user'
      : 'Incident assignment removed',
    performedBy: req.user._id,
  });

  await incident.save();

  return res.status(200).json({
    success: true,
    data: { incident },
  });
};

// SOFT DELETE INCIDENT
export const deleteIncident = async (req, res) => {
  const incident = await findActiveIncident(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Incident not found',
      },
    });
  }

  if (!canModify(incident, req.user)) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'You cannot delete this incident',
      },
    });
  }

  incident.activityLog.push({
    action: 'deleted',
    description: 'Incident soft deleted',
    performedBy: req.user._id,
  });

  incident.deletedAt = new Date();

  await incident.save();

  return res.status(200).json({
    success: true,
    data: {
      message: 'Incident deleted successfully',
    },
  });
};
