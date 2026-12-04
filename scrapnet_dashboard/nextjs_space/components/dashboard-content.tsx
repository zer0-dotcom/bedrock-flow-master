'use client';

import { useEffect, useState } from 'react';
import { StatCard } from '@/components/ui/stat-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { FolderOpen, Leaf, Gauge, Target, Fingerprint, Shield, AlertCircle, LucideIcon } from 'lucide-react';
import { DashboardStats } from '@/lib/types';
import AethexProtocolWidget from './aethex-protocol-widget';

// MP-5B — zero-state detector. Treats null/undefined/0 as "not yet reported".
const isEmpty = (v?: number | null) => v === undefined || v === null || v === 0;

// MP-5B — ready-state card shown in place of a StatCard when its metric is empty.
function ReadyStateCard({
  title,
  icon: Icon,
  iconColor,
  iconBg,
}: {
  title: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-card p-6 shadow-lg border border-border/50">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-base font-semibold text-muted-foreground">— Awaiting First Submission</p>
        </div>
        <div className={`rounded-xl p-3 ${iconBg}`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-slate-500/10 border border-slate-700 p-6 text-center">
        <p className="text-slate-400">No active data points to report. Begin your first assessment using the Carbon Calculator.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {isEmpty(stats?.totalProjects) ? (
          <ReadyStateCard title="Total Projects" icon={FolderOpen} iconColor="text-blue-500" iconBg="bg-blue-500/10" />
        ) : (
          <StatCard
            title="Total Projects"
            value={stats?.totalProjects ?? 0}
            icon={FolderOpen}
            color="blue"
          />
        )}
        {isEmpty(stats?.totalCarbonSaved) ? (
          <ReadyStateCard title="Carbon Credits Saved" icon={Leaf} iconColor="text-emerald-500" iconBg="bg-emerald-500/10" />
        ) : (
          <StatCard
            title="Carbon Credits Saved"
            value={stats?.totalCarbonSaved ?? 0}
            suffix="tonnes"
            icon={Leaf}
            color="emerald"
            decimals={2}
          />
        )}
        {isEmpty(stats?.averageCarbonScore) ? (
          <ReadyStateCard title="Average Carbon Score" icon={Gauge} iconColor="text-amber-500" iconBg="bg-amber-500/10" />
        ) : (
          <StatCard
            title="Average Carbon Score"
            value={stats?.averageCarbonScore ?? 0}
            suffix="kg/ton"
            icon={Gauge}
            color="amber"
            decimals={1}
          />
        )}
        {isEmpty(stats?.projectsMeetingGreenTarget) ? (
          <ReadyStateCard title="Green Target Projects" icon={Target} iconColor="text-emerald-500" iconBg="bg-emerald-500/10" />
        ) : (
          <StatCard
            title="Green Target Projects"
            value={stats?.projectsMeetingGreenTarget ?? 0}
            suffix={`(${(stats?.greenTargetPercentage ?? 0).toFixed(0)}%)`}
            icon={Target}
            color="emerald"
          />
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-3">
        <a
          href="/calculator"
          className="group rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 p-6 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-500/20 p-3 group-hover:bg-emerald-500/30 transition-colors">
              <Gauge className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold">Carbon Calculator</h3>
              <p className="text-sm text-muted-foreground">Calculate emissions for new projects</p>
            </div>
          </div>
        </a>

        <a
          href="/projects"
          className="group rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-6 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-500/20 p-3 group-hover:bg-blue-500/30 transition-colors">
              <FolderOpen className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold">View Projects</h3>
              <p className="text-sm text-muted-foreground">Browse all saved projects</p>
            </div>
          </div>
        </a>

        <a
          href="/analytics"
          className="group rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-600/5 p-6 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-500/20 p-3 group-hover:bg-amber-500/30 transition-colors">
              <Target className="h-6 w-6 text-amber-500" />
            </div>
            <div>
              <h3 className="font-semibold">Analytics</h3>
              <p className="text-sm text-muted-foreground">View performance insights</p>
            </div>
          </div>
        </a>
      </div>

      {/* Info Panel and Aethex Protocol */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border bg-card p-6">
          <h3 className="text-lg font-semibold mb-4">Platform Overview</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium text-emerald-600 dark:text-emerald-400">Core Capabilities</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • <span className="text-foreground font-medium">Multi-Material Scope 3 Forensic Ledger:</span> Standards-aligned
                  LCA modeling across 9 industrial categories (Construction, Metals, Plastics, Biochar, Paper, Glass,
                  Electronics, Textiles, Rubber) with 40+ active emission factors grounded in ASHRAE 90.1, ICE v4.1, and
                  Ecoinvent v3.10.1 coefficients with live eGRID grid factors. Zero synthetic carbon data.
                </li>
                <li>
                  • <span className="text-foreground font-medium">Two-Tier Telemetry Ingestion:</span> Satellite remote
                  thermal/ghost-plume discovery (~60% confidence) paired with on-site specialist physical hardware audit
                  (~95%+ precision attestation).
                </li>
                <li>
                  • <span className="text-foreground font-medium">Dynamic BPS Settlement Engine:</span> Parameterized
                  on-chain value routing via Solana Token-2022 anchors. Σ = 10,000 BPS is the only immutable floor.
                </li>
                <li>
                  • <span className="text-foreground font-medium">3-Year Retroactive Lookback Window:</span> Baseline
                  reconciliation and monetization for up to 36 months of historical industrial waste manifests.
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-emerald-600 dark:text-emerald-400">Operational KPIs</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • <span className="text-foreground font-medium">Material Track Coverage:</span> 9 Industrial &amp;
                  Commodity Classes (40+ Active Emission Factors)
                </li>
                <li>
                  • <span className="text-foreground font-medium">Retroactive Evaluation Horizon:</span> Up to 36 Months
                  Baseline Capture
                </li>
                <li>
                  • <span className="text-foreground font-medium">Verification Precision Ladder:</span> 60% Remote Orbit
                  → 95%+ On-Site Specialist Attestation
                </li>
                <li>
                  • <span className="text-foreground font-medium">On-Chain Settlement Standard:</span> 100% Deterministic
                  Settlement Finality<sup>¹</sup>
                </li>
              </ul>
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                ¹ Applies to audited submissions processed under the Bedrock Internal dMRV Standard. Results reflect verified facility data only.
              </p>
            </div>
          </div>

          {/* Aethex Protocol Integration Note */}
          <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-violet-900/20 to-cyan-900/20 border border-violet-500/20">
            <div className="flex items-start gap-3">
              <Fingerprint className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-violet-400 mb-1">Aethex Protocol Integration</h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  All verification operations are now processed through the Aethex Protocol Universal Truth Layer,
                  proprietary IP of ZerO. This significantly reduces physical armored transport dependency with up to 100% GHG reduction for qualifying digital transfers.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Aethex Protocol Widget */}
        <AethexProtocolWidget />
      </div>

      {/* Due4 System Note Banner */}
      <div className="rounded-xl bg-gradient-to-r from-amber-900/30 via-orange-900/20 to-amber-900/30 border border-amber-500/30 p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-500/20">
            <AlertCircle className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-semibold text-amber-400">Due4 Economic Note</h4>
              <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                SYSTEM ADVISORY
              </span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              Assets verified by the <span className="text-violet-400 font-medium">Aethex Protocol</span> are processed into secure on-chain assets,
              significantly reducing the dependency on physical carbon-intensive security (Armored Transport).
              GHG savings calculations reflect <span className="text-emerald-400 font-medium">up to 100% reduction</span> for qualifying Armored Digital Packet transfers.
            </p>
          </div>
          <div className="flex-shrink-0 text-right">
            <div className="text-2xl font-bold text-emerald-400">-2.7</div>
            <div className="text-[10px] text-gray-500">kg CO2e/mile saved</div>
          </div>
        </div>
      </div>
    </div>
  );
}
