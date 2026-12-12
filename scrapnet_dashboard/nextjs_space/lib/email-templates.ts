// lib/email-templates.ts
// MP-A — Auto-acknowledgement email templates (facility contact + specialist ping).
// Copy rules (HARD): use "credits" / "verified carbon credits" language only; always
// include the FAD Reference ID + SHA-256 hash(es); the approval email includes Phantom
// wallet guidance when no wallet address is on file. Tone: cold / forensic / factual.
//
// Each factory returns { subject, html }. Routes pass the result straight to sendEmail().
// No side effects, no I/O — pure string builders.

const BRAND = 'BEDROCK ESG · FORENSIC CARBON VERIFICATION';
const OPS = 'ops@bedrockesg.com';

/** Minimal HTML-escape for user-supplied strings embedded in the body. */
function esc(v: string | null | undefined): string {
  if (v == null) return '';
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shell(inner: string): string {
  return `<!doctype html><html><body style="margin:0;background:#030712;color:#e2e8f0;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:32px 28px">
    <div style="font-size:10px;letter-spacing:.24em;color:#64748b;text-transform:uppercase;margin-bottom:20px">${BRAND}</div>
    ${inner}
    <hr style="border:none;border-top:1px solid #1e293b;margin:28px 0 14px"/>
    <div style="font-size:11px;color:#64748b;line-height:1.6">
      This is an automated verification notice. Replies route to
      <a href="mailto:${OPS}" style="color:#06b6d4">${OPS}</a>.
    </div>
  </div></body></html>`;
}

function hashRow(hash: string, label?: string): string {
  return `<tr>
    <td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px;vertical-align:top;white-space:nowrap">${esc(label || 'SHA-256')}</td>
    <td style="padding:4px 0;color:#cbd5e1;font-size:12px;font-family:monospace;word-break:break-all">${esc(hash)}</td>
  </tr>`;
}

// ────────────────────────────────────────────────────────────────────────────
// FACILITY — Intake Received
// ────────────────────────────────────────────────────────────────────────────
export function intakeReceivedEmail(args: {
  companyName: string;
  contactName: string;
  submissionRef: string;
  fileHashes: string[];
  referralCode?: string | null;
}): { subject: string; html: string } {
  const { companyName, contactName, submissionRef, fileHashes, referralCode } = args;

  const hashRows = (fileHashes && fileHashes.length > 0)
    ? fileHashes
        .map((h, i) => hashRow(h, fileHashes.length > 1 ? `SHA-256 (${i + 1})` : 'SHA-256'))
        .join('')
    : `<tr><td colspan="2" style="padding:4px 0;color:#64748b;font-size:12px">No file hash on record.</td></tr>`;

  const refRow = referralCode
    ? `<tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">Referral Code</td>
         <td style="padding:4px 0;color:#cbd5e1;font-size:12px;font-family:monospace">${esc(referralCode)}</td></tr>`
    : '';

  const inner = `
    <h1 style="font-size:22px;font-weight:700;color:#f8fafc;letter-spacing:-.02em;margin:0 0 6px">
      Your verification has been initiated
    </h1>
    <p style="font-size:13px;color:#94a3b8;line-height:1.7;margin:0 0 22px">
      ${esc(contactName)} — your records for <strong style="color:#cbd5e1">${esc(companyName)}</strong>
      are in review. No further action is required at this stage.
    </p>
    <table style="border-collapse:collapse;width:100%">
      <tr>
        <td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">FAD Reference ID</td>
        <td style="padding:4px 0;color:#f59e0b;font-size:13px;font-weight:700;font-family:monospace">${esc(submissionRef)}</td>
      </tr>
      ${refRow}
      ${hashRows}
    </table>
    <p style="font-size:12px;color:#64748b;line-height:1.7;margin:22px 0 0">
      Retain your FAD Reference ID. The SHA-256 hash${fileHashes.length > 1 ? 'es' : ''} above
      ${fileHashes.length > 1 ? 'are' : 'is'} the cryptographic fingerprint of the exact records received —
      proof of integrity for your verification record.
    </p>`;

  return {
    subject: `Your verification has been initiated — ${submissionRef}`,
    html: shell(inner),
  };
}

// ────────────────────────────────────────────────────────────────────────────
// FACILITY — Approval
// ────────────────────────────────────────────────────────────────────────────
export function approvalEmail(args: {
  companyName: string;
  contactName: string;
  submissionRef: string;
  fileHash: string | null;
  hasWallet: boolean;
  clientWalletAddress?: string | null;
}): { subject: string; html: string } {
  const { companyName, contactName, submissionRef, fileHash, hasWallet, clientWalletAddress } = args;

  const hashRows = fileHash
    ? hashRow(fileHash, 'SHA-256')
    : `<tr><td colspan="2" style="padding:4px 0;color:#64748b;font-size:12px">No file hash on record.</td></tr>`;

  const walletBlock = hasWallet
    ? `<tr>
         <td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">Credit Wallet</td>
         <td style="padding:4px 0;color:#cbd5e1;font-size:12px;font-family:monospace;word-break:break-all">${esc(clientWalletAddress)}</td>
       </tr>`
    : '';

  const phantomGuidance = !hasWallet
    ? `<div style="margin:22px 0 0;padding:18px;border:1px solid rgba(245,158,11,.28);border-radius:4px;background:rgba(245,158,11,.05)">
         <div style="font-size:10px;letter-spacing:.14em;color:#f59e0b;text-transform:uppercase;margin-bottom:10px">Action Needed — Credit Wallet</div>
         <p style="font-size:12px;color:#cbd5e1;line-height:1.7;margin:0 0 10px">
           No wallet address is on file. A Phantom wallet is required to receive your verified carbon credits.
         </p>
         <ol style="font-size:12px;color:#cbd5e1;line-height:1.8;margin:0;padding-left:18px">
           <li>Install Phantom from <a href="https://phantom.app" style="color:#06b6d4">phantom.app</a> (browser extension or mobile).</li>
           <li>Create a wallet and copy your Solana wallet address.</li>
           <li>Reply to this message (<a href="mailto:${OPS}" style="color:#06b6d4">${OPS}</a>) with your wallet address, referencing <strong>${esc(submissionRef)}</strong>.</li>
         </ol>
       </div>`
    : '';

  const inner = `
    <h1 style="font-size:22px;font-weight:700;color:#f8fafc;letter-spacing:-.02em;margin:0 0 6px">
      Your verification has been approved
    </h1>
    <p style="font-size:13px;color:#94a3b8;line-height:1.7;margin:0 0 22px">
      ${esc(contactName)} — the records for <strong style="color:#cbd5e1">${esc(companyName)}</strong>
      have cleared forensic review. Your verified carbon credits are being prepared for settlement.
    </p>
    <table style="border-collapse:collapse;width:100%">
      <tr>
        <td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">FAD Reference ID</td>
        <td style="padding:4px 0;color:#f59e0b;font-size:13px;font-weight:700;font-family:monospace">${esc(submissionRef)}</td>
      </tr>
      ${walletBlock}
      ${hashRows}
    </table>
    ${phantomGuidance}`;

  return {
    subject: `Your verification has been approved — ${submissionRef}`,
    html: shell(inner),
  };
}

// ────────────────────────────────────────────────────────────────────────────
// SPECIALIST — lightweight pings (both triggers)
// ────────────────────────────────────────────────────────────────────────────
export function specialistIntakeNotice(args: {
  specialistName?: string | null;
  companyName: string;
  submissionRef: string;
  specCode?: string | null;
}): { subject: string; html: string } {
  const { specialistName, companyName, submissionRef, specCode } = args;
  const inner = `
    <h1 style="font-size:20px;font-weight:700;color:#f8fafc;letter-spacing:-.02em;margin:0 0 6px">
      Verification initiated under your code
    </h1>
    <p style="font-size:13px;color:#94a3b8;line-height:1.7;margin:0 0 20px">
      ${specialistName ? esc(specialistName) + ' — ' : ''}a facility linked to your referral code
      has entered forensic review.
    </p>
    <table style="border-collapse:collapse;width:100%">
      <tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">Facility</td>
          <td style="padding:4px 0;color:#cbd5e1;font-size:12px">${esc(companyName)}</td></tr>
      <tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">FAD Reference ID</td>
          <td style="padding:4px 0;color:#f59e0b;font-size:12px;font-weight:700;font-family:monospace">${esc(submissionRef)}</td></tr>
      ${specCode ? `<tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">Your Code</td>
          <td style="padding:4px 0;color:#cbd5e1;font-size:12px;font-family:monospace">${esc(specCode)}</td></tr>` : ''}
    </table>`;
  return { subject: `Verification initiated — ${submissionRef}`, html: shell(inner) };
}

export function specialistApprovalNotice(args: {
  specialistName?: string | null;
  companyName: string;
  submissionRef: string;
  specCode?: string | null;
}): { subject: string; html: string } {
  const { specialistName, companyName, submissionRef, specCode } = args;
  const inner = `
    <h1 style="font-size:20px;font-weight:700;color:#f8fafc;letter-spacing:-.02em;margin:0 0 6px">
      Verification approved under your code
    </h1>
    <p style="font-size:13px;color:#94a3b8;line-height:1.7;margin:0 0 20px">
      ${specialistName ? esc(specialistName) + ' — ' : ''}a facility linked to your referral code
      has cleared forensic review. Credit settlement is being prepared.
    </p>
    <table style="border-collapse:collapse;width:100%">
      <tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">Facility</td>
          <td style="padding:4px 0;color:#cbd5e1;font-size:12px">${esc(companyName)}</td></tr>
      <tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">FAD Reference ID</td>
          <td style="padding:4px 0;color:#f59e0b;font-size:12px;font-weight:700;font-family:monospace">${esc(submissionRef)}</td></tr>
      ${specCode ? `<tr><td style="padding:4px 14px 4px 0;color:#94a3b8;font-size:12px">Your Code</td>
          <td style="padding:4px 0;color:#cbd5e1;font-size:12px;font-family:monospace">${esc(specCode)}</td></tr>` : ''}
    </table>`;
  return { subject: `Verification approved — ${submissionRef}`, html: shell(inner) };
}
