
import { Link } from 'react-router-dom';
import { Plus, ShieldAlert } from 'lucide-react';

export default function Incidents() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Incidents</h2>
          <p className="mt-2 text-sm text-slate-400">
            Track and manage reported incidents.
          </p>
        </div>
        <Link
          to="/incidents/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold hover:bg-indigo-400"
        >
          <Plus size={17} />
          Create incident
        </Link>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#101727] px-5 py-16 text-center">
        <ShieldAlert className="mx-auto mb-3 text-indigo-400" size={32} />
        <h3 className="font-semibold">Incident workspace</h3>
        <p className="mt-2 text-sm text-slate-400">
          The incident table and filtering interface are our next implementation step.
        </p>
      </div>
    </div>
  );
}
