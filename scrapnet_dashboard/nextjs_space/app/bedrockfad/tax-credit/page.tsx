import React from 'react';

export const metadata = {
  title: 'Tax Credits | Bedrock ESG',
  description: 'Federal tax credits available for commercial thermal waste recovery — 45Q, 179D, IRA Section 48.',
};

const CREDITS = [
  {
    name: 'Section 45Q — Carbon Oxide Sequestration Credit',
    code: 'IRC §45Q',
    trigger: 'Qualified carbon capture at facility',
    value: 'Up to $85 / tonne CO₂ (direct air capture); $60 / tonne (industrial)',
  },
  {
    name: 'Section 179D — Commercial Buildings Energy Efficiency Deduction',
    code: 'IRC §179D',
    trigger: 'ASHRAE 90.1 threshold compliance',
    value: 'Up to $5.00 / sq ft (prevailing wage met)',
  },
  {
    name: 'IRA Section 48 — Energy Investment Tax Credit',
    code: 'IRA §48',
    trigger: 'Qualifying energy property placed in service',
    value: '30% base credit — bonus adders: 10% domestic content, 10% energy community',
  },
  {
    name: 'EPAct / Utility Incentives',
    code: 'State-level programs',
    trigger: 'State utility rebate programs for thermal efficiency',
    value: 'Varies by jurisdiction; stacks with federal credits',
  },
];

export default function TaxCreditPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#030712", color: "#e2e8f0", fontFamily: "'Space Grotesk', sans-serif" }}>
      {/* HEADER */}
      <div style={{ borderBottom: "1px solid rgba(0,242,254,.14)", background: "rgba(3,7,18,.82)", padding: "12px 24px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#00F2FE" }} />
          <span style={{ fontSize: 11, letterSpacing: ".18em", color: "#00F2FE", fontWeight: 600 }}>BEDROCK ESG</span>
          <span style={{ fontSize: 10, letterSpacing: ".12em", color: "#94a3b8" }}>// TAX CREDIT SURFACE</span>
        </div>
      </div>

      {/* BODY */}
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 24px 72px" }}>
        <div style={{ fontSize: 9, letterSpacing: ".18em", color: "rgba(0,242,254,.85)", textTransform: "uppercase", marginBottom: 8 }}>
          // FEDERAL &amp; STATE INCENTIVE REGISTER
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#f8fafc", margin: "0 0 12px", letterSpacing: ".01em" }}>
          Tax Credits for Commercial Thermal Waste Recovery
        </h1>
        <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.7, maxWidth: 680, margin: "0 0 40px" }}>
          Facilities that recover and convert thermal waste may qualify for a stack of federal and state tax
          incentives. The programs below are commonly applicable to commercial thermal efficiency and carbon
          capture deployments.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(420px,1fr))", gap: 16 }}>
          {CREDITS.map((c) => (
            <div key={c.name} style={{ border: "1px solid rgba(0,242,254,.14)", background: "rgba(15,23,42,.45)", borderRadius: 2, padding: 24 }}>
              <div style={{ fontSize: 9, letterSpacing: ".16em", color: "rgba(0,242,254,.85)", textTransform: "uppercase", marginBottom: 10 }}>
                {c.code}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#f8fafc", lineHeight: 1.4, marginBottom: 16 }}>
                {c.name}
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 9, letterSpacing: ".14em", color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>Trigger</div>
                <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>{c.trigger}</div>
              </div>
              <div>
                <div style={{ fontSize: 9, letterSpacing: ".14em", color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>Estimated Value</div>
                <div style={{ fontSize: 13, color: "#10B981", fontWeight: 600, lineHeight: 1.6 }}>{c.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ marginTop: 56, textAlign: "center" }}>
          <a
            href="/bedrockfad"
            style={{ display: "inline-block", padding: "14px 32px", border: "1px solid rgba(0,242,254,.4)", background: "rgba(0,242,254,.08)", color: "#00F2FE", fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", fontWeight: 600, textDecoration: "none", borderRadius: 2 }}
          >
            Submit Your Facility
          </a>
        </div>
      </div>
    </div>
  );
}
