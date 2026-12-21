
import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const metrics = [
  { key: 'total', label: 'Total incidents', icon: Activity, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  { key: 'open', label: 'Open incidents', icon: AlertCircle, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { key: 'investigating', label: 'Investigating', icon: Clock3, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
];

const severityStyles = {
  critical: 'bg-red-500/10 text-red-300',
  high: 'bg-orange-500/10 text-orange-300',
  medium: 'bg-amber-500/10 text-amber-300',
  low: 'bg-sky-500/10 text-sky-300',
};

const statusStyles = {
  open: 'text-blue-300',
  investigating: 'text-amber-300',
  resolved: 'text-emerald-300',
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setData(response.data.data);
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Could not load dashboard.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <p className="py-20 text-center text-slate-400">Loading dashboard...</p>;
  }

  if (error) {
    return <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-red-300">{error}</p>;
  }

  const summary = data?.summary || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm text-slate-500">SUNDAY, DECEMBER 20, 2026</p>
          <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
          <p className="mt-2 text-sm text-slate-400">Monitor incidents and system activity.</p>
        </div>
        <Link
          to="/incidents/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          <Plus size={17} />
          Create incident
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ key, label, icon: Icon, color, bg }) => (
          <div key={key} className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">{label}</span>
              <span className={`rounded-xl p-2.5 ${bg} ${color}`}>
                <Icon size={19} />
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold tabular-nums">{summary[key] ?? 0}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ShieldAlert size={17} className="text-red-400" />
            Critical incidents
          </div>
          <p className="mt-3 text-2xl font-bold">{summary.critical ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <AlertTriangle size={17} className="text-orange-400" />
            High severity incidents
          </div>
          <p className="mt-3 text-2xl font-bold">{summary.high ?? 0}</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101727]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5">
          <div>
            <h3 className="font-semibold">Recent incidents</h3>
            <p className="mt-1 text-xs text-slate-500">Latest reported activity</p>
          </div>
          <Link to="/incidents" className="text-sm font-medium text-indigo-400 hover:text-indigo-300">
            View all incidents →
          </Link>
        </div>

        {data?.recentIncidents?.length ? (
          <div className="divide-y divide-white/[0.06]">
            {data.recentIncidents.map((incident) => (
              <Link
                key={incident._id}
                to={`/incidents/${incident._id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-white/[0.025]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{incident.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {incident.category} · {incident.createdBy?.name || 'Unknown user'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize ${severityStyles[incident.severity]}`}>
                    {incident.severity}
                  </span>
                  <span className={`text-xs capitalize ${statusStyles[incident.status]}`}>
                    {incident.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-5 py-14 text-center">
            <Activity className="mx-auto mb-3 text-slate-600" size={28} />
            <p className="text-sm text-slate-300">No incidents yet</p>
            <p className="mt-1 text-xs text-slate-500">New incidents will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
