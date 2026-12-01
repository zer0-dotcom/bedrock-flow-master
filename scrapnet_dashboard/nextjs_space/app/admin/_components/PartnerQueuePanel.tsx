'use client';

// Sprint 9 — PartnerProfile review panel (Tab C of the admin console).
// Additive: read-only, standalone component mounted beside the untouched
// DiscoveryAsset + Intake panels. No edit controls.

import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  Loader2,
  RefreshCw,
  Lock,
  Users,
} from 'lucide-react';

const ALLOWED_ROLES = ['FOUNDER', 'ADMIN'];

interface PartnerRow {
  id: string;
  partnerType: string;
  refCode: string | null;
  specCode: string | null;
  companyName: string | null;
  createdAt: string;
  user: { name: string | null; email: string | null } | null;
}

function fmtDate(s: string | null): string {
  if (!s) return '—';
  try {
    return new Date(s).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return s;
  }
}

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    SPECIALIST: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    REFERRER: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  };
  return (
    <span className={cn('px-2 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap',
      map[type] ?? 'bg-zinc-700/40 text-zinc-300 border-zinc-600')}>
      {type}
    </span>
  );
}

export default function PartnerQueuePanel() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [rows, setRows] = useState<PartnerRow[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Auth gate (replicated from admin-client.tsx) ──
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (data?.success && ALLOWED_ROLES.includes(data.user?.role)) {
          setAuthed(true);
        } else {
          setAuthed(false);
        }
      } catch {
        if (!cancelled) setAuthed(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/partners', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      setRows(Array.isArray(data) ? data : (Array.isArray(data?.rows) ? data.rows : []));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed === true) { fetchRows(); }
  }, [authed, fetchRows]);

  if (authed === false) {
    return (
      <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-12 flex flex-col items-center justify-center gap-3 text-center">
        <Lock className="h-6 w-6 text-zinc-500" />
        <p className="text-sm text-zinc-400">Founder or Admin session required.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-zinc-300">
          <Users className="h-4 w-4 text-cyan-400" />
          Partner Applications
        </div>
        <button
          onClick={fetchRows}
          className="flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-lg bg-zinc-800 text-zinc-400 border border-zinc-700 hover:text-white hover:border-zinc-600 transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 overflow-hidden">
        {loading || authed === null ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-sm text-zinc-500">
            No partner applications on record.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-zinc-500 border-b border-zinc-700/50">
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Ref Code</th>
                  <th className="px-3 py-3">Spec Code</th>
                  <th className="px-3 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-zinc-800/60 hover:bg-zinc-800/30">
                    <td className="px-3 py-3 text-white max-w-[180px] truncate">{row.user?.name ?? '—'}</td>
                    <td className="px-3 py-3 text-zinc-400 max-w-[200px] truncate">{row.user?.email ?? '—'}</td>
                    <td className="px-3 py-3"><TypeBadge type={row.partnerType} /></td>
                    <td className="px-3 py-3 font-mono text-cyan-400 whitespace-nowrap">{row.refCode ?? '—'}</td>
                    <td className="px-3 py-3 font-mono text-zinc-300 whitespace-nowrap">
                      {row.partnerType === 'SPECIALIST' ? (row.specCode ?? '—') : '—'}
                    </td>
                    <td className="px-3 py-3 text-zinc-400 whitespace-nowrap">{fmtDate(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
