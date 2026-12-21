
import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        'created',
        'updated',
        'status_changed',
        'severity_changed',
        'assigned',
        'unassigned',
        'commented',
        'resolved',
        'reopened',
        'deleted',
      ],
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium',
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved'],
      default: 'open',
      required: true,
      index: true,
    },

    category: {
      type: String,
      enum: [
        'infrastructure',
        'security',
        'application',
        'network',
        'other',
      ],
      default: 'other',
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },

    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          maxlength: 30,
        },
      ],
      default: [],
      validate: {
        validator: (tags) =>
          tags.length <= 10 && new Set(tags).size === tags.length,
        message: 'Maximum 10 unique tags are allowed.',
      },
    },

    activityLog: {
      type: [activitySchema],
      default: [],
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Useful compound indexes for dashboard queries.
incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ deletedAt: 1, createdAt: -1 });

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;
