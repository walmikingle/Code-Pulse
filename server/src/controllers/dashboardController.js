
import Incident from '../models/Incident.js';

export const getDashboardStats = async (req, res) => {
  const activeFilter = {
    deletedAt: null,
  };

  const [
    total,
    open,
    investigating,
    resolved,
    critical,
    high,
    recentIncidents,
  ] = await Promise.all([
    Incident.countDocuments(activeFilter),

    Incident.countDocuments({
      ...activeFilter,
      status: 'open',
    }),

    Incident.countDocuments({
      ...activeFilter,
      status: 'investigating',
    }),

    Incident.countDocuments({
      ...activeFilter,
      status: 'resolved',
    }),

    Incident.countDocuments({
      ...activeFilter,
      severity: 'critical',
    }),

    Incident.countDocuments({
      ...activeFilter,
      severity: 'high',
    }),

    Incident.find(activeFilter)
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title severity status category createdAt assignedTo createdBy'),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      summary: {
        total,
        open,
        investigating,
        resolved,
        critical,
        high,
      },
      recentIncidents,
    },
  });
};
