import { useState, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

/* ═══════════════════════════════════════════════════════════════
   SPYNE STUDIO AI — WEEKLY VALUE REPORT  (V1)

   01  Key Metrics             → Executive snapshot (Processing | Engagement)
   02  Processing & Delivery   → Every request fulfilled, on time
   03  Website Engagement      → Content that converts attention

   NOTE: Group-wide view for marketing directors is implemented in
   the v0-studio-impact-report project (Next.js). This legacy V1
   project uses hardcoded mock data and does not support dynamic
   enterprise/rooftop aggregation. See v0 project for:
   - /api/group-report-data — aggregated enterprise-level API
   - Group-Wide / Rooftop toggle in config ribbon
   - Rooftop breakdown table with drill-down navigation
   ═══════════════════════════════════════════════════════════════ */

const C = {
  ink: "#0D0D0D", paper: "#F5F0E8", cream: "#EDE7D9",
  accent: "#7C3AED", accentLight: "#A78BFA", accentPale: "#EDE9FE",
  muted: "#6B6459", rule: "rgba(13,13,13,0.12)",
  green: "#10B981", blue: "#3B82F6",
  red: "#EF4444", grey: "#C4BDB4",
};

const font = "'Inter', sans-serif";
const mono = "'DM Mono', monospace";
const serif = "'Libre Baskerville', Georgia, serif";

/* ══════════════════════════════════════
   DATA — replace with real API response
   ══════════════════════════════════════ */
const DEALER = {
  name: "GMC",
  customer: "Covert Bee Cave",
  id: "57d31cab8",
  location: "Austin, Texas",
  plan: "Growth",
  billing: "Monthly",
  period: "Monthly Report",
  dateRange: "February 2026",
  totalInventory: 411,
};

const USAGE = {
  vins:   { requested: 188, fulfilled: 188, rate: 100, avgTime: "7h 06m", reqDelta: -16, fulDelta: -16, rateDelta: 0, timeDelta: 4 },
  spins:  { requested: 176, fulfilled: 176, rate: 100, avgTime: "0h 41m", reqDelta: -16, fulDelta: -16, rateDelta: 0, timeDelta: -10 },
  videos: { requested: 0,   fulfilled: 0,   rate: 0,   avgTime: null,     reqDelta: 0,   fulDelta: 0,   rateDelta: 0, timeDelta: null },
};

const ENGAGEMENT = {
  totalViews: 68900, viewsDelta: -4,
  engagements: 28802, engDelta: -3,
  engRate: 41.8, engRateDelta: 1.6,
  avgSession: "7.2s", sessionDelta: -8,
};

const TOP_VINS = [
  { name: "Jeep Gladiator",            vin: "1C6JJTAM7ML579651", views: 149, engagements: 14, engRate: "9.4%",  avgSession: "7.3s" },
  { name: "Chevrolet Corvette",        vin: "1G1YS2D63G5606602", views: 118, engagements: 70, engRate: "59.3%", avgSession: "9.4s" },
  { name: "GMC Sierra 1500",           vin: "3GTP9EEL0MG201497", views: 100, engagements: 31, engRate: "31.0%", avgSession: "9.7s" },
  { name: "Chevrolet Silverado 1500",  vin: "3GCUDHEL4PG205401", views: 83,  engagements: 34, engRate: "41.0%", avgSession: "5.7s" },
  { name: "Buick Enclave",             vin: "5GAERAKS1TJ280320", views: 76,  engagements: 5,  engRate: "6.6%",  avgSession: "3.6s" },
  { name: "Chevrolet Silverado 1500",  vin: "1GCPYCEF8MZ297462", views: 76,  engagements: 40, engRate: "52.6%", avgSession: "5.5s" },
  { name: "Ford Expedition Max",       vin: "1FMJK1JT5LEB02068", views: 65,  engagements: 31, engRate: "47.7%", avgSession: "6.2s" },
  { name: "Jeep Wrangler",             vin: "1C4HJXDN4JW240150", views: 62,  engagements: 37, engRate: "59.7%", avgSession: "6.4s" },
];

const PROC_TRENDS = {
  volume: [
    { w: "Sep'25", vins: 180, spins: 165, videos: 0 },
    { w: "Oct'25", vins: 210, spins: 195, videos: 0 },
    { w: "Nov'25", vins: 195, spins: 180, videos: 0 },
    { w: "Dec'25", vins: 160, spins: 148, videos: 0 },
    { w: "Jan'26", vins: 225, spins: 210, videos: 0 },
    { w: "Feb'26", vins: 188, spins: 176, videos: 0 },
  ],
  fulfillmentRate: [
    { w: "Sep'25", rate: 96 }, { w: "Oct'25", rate: 98 }, { w: "Nov'25", rate: 99 },
    { w: "Dec'25", rate: 100 }, { w: "Jan'26", rate: 100 }, { w: "Feb'26", rate: 100 },
  ],
  avgTime: [
    { w: "Sep'25", hours: 12.4 }, { w: "Oct'25", hours: 9.8 }, { w: "Nov'25", hours: 8.2 },
    { w: "Dec'25", hours: 7.5 }, { w: "Jan'26", hours: 6.8 }, { w: "Feb'26", hours: 7.1 },
  ],
};

const ENG_TRENDS = {
  views: [
    { w: "Sep'25", views: 42800 }, { w: "Oct'25", views: 58200 }, { w: "Nov'25", views: 64500 },
    { w: "Dec'25", views: 52100 }, { w: "Jan'26", views: 71400 }, { w: "Feb'26", views: 68900 },
  ],
  engRate: [
    { w: "Sep'25", rate: 32.4 }, { w: "Oct'25", rate: 35.1 }, { w: "Nov'25", rate: 37.8 },
    { w: "Dec'25", rate: 36.5 }, { w: "Jan'26", rate: 40.2 }, { w: "Feb'26", rate: 41.8 },
  ],
};


/* ═══ Helpers ═══ */
const fmt = n => (n ?? 0).toLocaleString("en-US");

function deltaColor(d) {
  if (d == null) return C.muted;
  return d > 0 ? C.green : d < 0 ? C.red : C.muted;
}

function deltaBadge(d, suffix = "%") {
  if (d == null) return null;
  const col = deltaColor(d);
  const txt = d === 0 ? "0" + suffix : (d > 0 ? "+" : "") + d + suffix;
  return <span style={{ fontFamily: mono, fontSize: 9, fontWeight: 600, color: col, background: col + "15", padding: "2px 6px", borderRadius: 3 }}>{txt}</span>;
}


/* ═══ Components ═══ */

function FadeIn({ children, delay = 0 }) {
  const [v, setV] = useState(false);
  useEffect(() => { const t = setTimeout(() => setV(true), delay); return () => clearTimeout(t); }, [delay]);
  return <div style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(16px)", transition: "all 0.5s cubic-bezier(0.16,1,0.3,1)" }}>{children}</div>;
}

function SectionHead({ num, title, desc }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, padding: "40px 0 18px", borderBottom: "1.5px solid " + C.ink, marginBottom: 28 }}>
      <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 500, letterSpacing: "0.2em", color: C.accent, textTransform: "uppercase" }}>{num}</span>
      <h2 style={{ fontFamily: font, fontSize: "clamp(18px,2.5vw,26px)", fontWeight: 700 }}>{title}</h2>
      {desc && <span style={{ fontStyle: "italic", color: C.muted, fontSize: 13, marginLeft: "auto", maxWidth: 300, textAlign: "right", lineHeight: 1.5 }}>{desc}</span>}
    </div>
  );
}

/* SVG Icons */
function IconVin({ color, size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
}
function Icon360({ color, size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6"/><path d="M21.34 15.57a10 10 0 1 1-.57-8.38L21.5 2"/></svg>;
}
function IconVideo({ color, size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>;
}

/* ── Key Metric (for section 01) ── */
function KeyMetric({ label, value, delta, color, dark }) {
  return (
    <div style={{ background: dark ? C.ink : C.paper, padding: "22px 24px 18px", flex: "1 1 0", minWidth: 0 }}>
      <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.14em", textTransform: "uppercase", color: dark ? "rgba(245,240,232,0.45)" : C.muted, marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontFamily: font, fontSize: 32, fontWeight: 800, color: color || (dark ? C.paper : C.ink), lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</span>
        {deltaBadge(delta)}
      </div>
    </div>
  );
}

/* ── Usage Card (for section 02) ── */
function UsageCard({ icon, label, data, color }) {
  const active = data.requested > 0 || data.fulfilled > 0;
  const isOptional = label === "360" || label === "Videos";
  const showOptNow = isOptional && !active;
  return (
    <div style={{
      background: active ? C.paper : C.cream,
      border: "1px solid " + (active ? C.rule : "rgba(13,13,13,0.06)"),
      padding: "20px 20px 16px", flex: "1 1 0", minWidth: 160,
      opacity: active ? 1 : 0.55,
      position: "relative",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        {icon}
        <span style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: active ? C.ink : C.muted }}>{label}</span>
      </div>
      {showOptNow ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "12px 8px 4px", minHeight: 120 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: C.ink, marginBottom: 6 }}>
            Opt Now for {label === "360" ? "360° Spins" : "Video Walkarounds"}
          </div>
          <p style={{ fontFamily: font, fontSize: 12, color: C.muted, lineHeight: 1.5, marginBottom: 12, maxWidth: 200 }}>
            {label === "360" ? "Boost engagement with interactive 360° vehicle spins on your listings." : "Drive more interest with professional video walkarounds of your inventory."}
          </p>
          <button style={{ display: "inline-flex", alignItems: "center", gap: 6, background: color, color: "#fff", border: "none", borderRadius: 20, padding: "7px 18px", fontFamily: font, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Contact CSM
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
            {[
              { val: data.requested, lbl: "Requested", delta: data.reqDelta, col: active ? C.ink : C.muted },
              { val: data.fulfilled, lbl: "Fulfilled", delta: data.fulDelta, col: active ? color : C.muted },
            ].map((m, i) => (
              <div key={i}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
                  <span style={{ fontFamily: font, fontSize: 26, fontWeight: 800, color: m.col, lineHeight: 1 }}>{fmt(m.val)}</span>
                  {deltaBadge(m.delta)}
                </div>
                <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.1em", textTransform: "uppercase", color: C.muted, marginTop: 3 }}>{m.lbl}</div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid " + C.rule, paddingTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              { lbl: "Fulfillment %", val: data.rate + "%", delta: data.rateDelta, col: active ? color : C.muted },
              { lbl: "Avg Fulfillment Time", val: data.avgTime || "NA", delta: data.timeDelta, col: active ? C.ink : C.muted },
            ].map((row, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: mono, fontSize: 8, color: C.muted, letterSpacing: "0.06em", textTransform: "uppercase" }}>{row.lbl}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: font, fontSize: 14, fontWeight: 800, color: row.col }}>{row.val}</span>
                  {deltaBadge(row.delta)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ── Bar Chart ── */
function BarChart({ data, dataKey, color, height = 120, formatVal }) {
  const vals = data.map(d => d[dataKey]);
  const max = Math.max(...vals, 1);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height }}>
        {data.map((d, i) => {
          const v = d[dataKey];
          const h = max > 0 ? Math.max(2, (v / max) * (height - 20)) : 2;
          const isCurrent = i === data.length - 1;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <span style={{ fontFamily: mono, fontSize: 8, fontWeight: 600, color: isCurrent ? color : C.muted }}>
                {formatVal ? formatVal(v) : (v > 999 ? fmt(v) : v)}
              </span>
              <div style={{ width: "100%", height: h, background: color, borderRadius: "3px 3px 0 0", opacity: isCurrent ? 1 : 0.3 }} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <span style={{ fontFamily: mono, fontSize: 7, color: C.muted }}>{d.w}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Stacked Volume Chart ── */
function VolumeChart({ data, height = 120 }) {
  const maxTotal = Math.max(...data.map(d => d.vins + d.spins + d.videos), 1);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height }}>
        {data.map((d, i) => {
          const total = d.vins + d.spins + d.videos;
          const h = Math.max(2, (total / maxTotal) * (height - 20));
          const pV = total > 0 ? (d.vins / total) * h : 0;
          const pS = total > 0 ? (d.spins / total) * h : 0;
          const pVid = total > 0 ? (d.videos / total) * h : 0;
          const isCurrent = i === data.length - 1;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <span style={{ fontFamily: mono, fontSize: 8, fontWeight: 600, color: isCurrent ? C.ink : C.muted }}>{total}</span>
              <div style={{ width: "100%", borderRadius: "3px 3px 0 0", overflow: "hidden", opacity: isCurrent ? 1 : 0.3 }}>
                {pVid > 0 && <div style={{ height: pVid, background: C.green }} />}
                {pS > 0 && <div style={{ height: pS, background: C.blue }} />}
                {pV > 0 && <div style={{ height: pV, background: C.accent }} />}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
        {data.map((d, i) => <div key={i} style={{ flex: 1, textAlign: "center" }}><span style={{ fontFamily: mono, fontSize: 7, color: C.muted }}>{d.w}</span></div>)}
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
        {[{ l: "VINs", c: C.accent }, { l: "360", c: C.blue }, { l: "Videos", c: C.green }].map((x, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: x.c }} />
            <span style={{ fontFamily: mono, fontSize: 7, color: C.muted }}>{x.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════
   MAIN REPORT
   ═══════════════════════════════════════════ */
export default function StudioReportV1() {
  const rootRef = useRef(null);

  const totalFulfilled = USAGE.vins.fulfilled + USAGE.spins.fulfilled + USAGE.videos.fulfilled;

  async function handleDownload() {
    const el = rootRef.current;
    if (!el) return;

    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      scrollY: -window.scrollY,
      windowWidth: el.scrollWidth,
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    const pxToMm = 0.2646;
    const pdfWidth = canvas.width * pxToMm / 2;
    const pdfHeight = canvas.height * pxToMm / 2;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pdfWidth, pdfHeight],
    });

    pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Spyne_Studio_Report_${DEALER.customer.replace(/\s+/g, "_")}.pdf`);
  }

  return (
    <div ref={rootRef} style={{ minHeight: "100vh", background: C.paper, color: C.ink, fontFamily: serif }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=DM+Mono:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @media print { * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } @page { margin: 0.35in; } .no-print { display: none !important; } }
      `}</style>

      {/* ══ HEADER ══ */}
      <header style={{ background: C.ink, color: C.paper, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg,transparent,transparent 59px,rgba(255,255,255,0.03) 59px,rgba(255,255,255,0.03) 60px)" }} />
        {/* Top row: Name + Inventory */}
        <div style={{ position: "relative", padding: "36px 56px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: font, fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>{DEALER.name}</div>
            <div style={{ fontFamily: mono, fontSize: 12, fontWeight: 300, color: "rgba(245,240,232,0.5)", marginTop: 6 }}>{DEALER.period} · {DEALER.location}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(245,240,232,0.4)" }}>Total Inventory</div>
            <div style={{ fontFamily: font, fontSize: 36, fontWeight: 800, color: C.paper, lineHeight: 1, letterSpacing: "-0.02em" }}>{DEALER.totalInventory}</div>
          </div>
        </div>
        {/* Metadata strip */}
        <div style={{ position: "relative", padding: "12px 56px", borderTop: "1px solid rgba(245,240,232,0.08)", display: "flex", gap: 32, flexWrap: "wrap" }}>
          {[
            { label: "Customer", value: DEALER.customer },
            { label: "Plan", value: DEALER.plan, color: C.green },
            { label: "Billing", value: DEALER.billing },
            { label: "Period", value: DEALER.dateRange },
          ].map((item, i) => (
            <div key={i}>
              <span style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(245,240,232,0.35)" }}>{item.label}: </span>
              <span style={{ fontFamily: font, fontSize: 12, fontWeight: 600, color: item.color || "rgba(245,240,232,0.75)" }}>{item.value}</span>
            </div>
          ))}
        </div>
      </header>

      {/* ══ STORY BANNER ══ */}
      <div style={{ background: C.accent, padding: "22px 56px" }}>
        <p style={{ fontFamily: serif, fontStyle: "italic", fontSize: "clamp(14px,1.8vw,17px)", color: C.paper, lineHeight: 1.65, maxWidth: 900 }}>
          Your <strong style={{ fontStyle: "normal" }}>{totalFulfilled} VINs</strong> processed this month generated <strong style={{ fontStyle: "normal" }}>{fmt(ENGAGEMENT.totalViews)} views</strong> with
          a <strong style={{ fontStyle: "normal" }}>{ENGAGEMENT.engRate}% engagement rate</strong> and <strong style={{ fontStyle: "normal" }}>{ENGAGEMENT.avgSession} avg session</strong> —
          buyers are spending real time with your content. Your Corvette listing hit <strong style={{ fontStyle: "normal" }}>59.3% engagement</strong>.
        </p>
      </div>

      <main style={{ padding: "0 56px 64px" }}>

        {/* ══════════════════════════════════════════════════════
            01 — KEY METRICS
            Left: Processing & Delivery  |  Right: Engagement
        ══════════════════════════════════════════════════════ */}
        <SectionHead num="01" title="Key Metrics" desc="At a glance" />
        <FadeIn delay={100}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, marginBottom: 36 }}>
            {/* Processing & Delivery */}
            <div style={{ border: "1.5px solid " + C.ink, borderRight: "none" }}>
              <div style={{ background: C.ink, padding: "8px 20px" }}>
                <span style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.5)" }}>Processing & Delivery</span>
              </div>
              <div style={{ display: "flex", gap: 1, background: C.rule }}>
                <KeyMetric dark label="Fulfillment Rate" value="100%" color={C.green} delta={USAGE.vins.rateDelta} />
                <KeyMetric dark label="Avg Turnaround" value={USAGE.vins.avgTime} delta={USAGE.vins.timeDelta} />
              </div>
            </div>
            {/* Website Engagement */}
            <div style={{ border: "1.5px solid " + C.ink }}>
              <div style={{ background: C.ink, padding: "8px 20px" }}>
                <span style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.5)" }}>Website Engagement</span>
              </div>
              <div style={{ display: "flex", gap: 1, background: C.rule }}>
                <KeyMetric label="Total Views" value={fmt(ENGAGEMENT.totalViews)} delta={ENGAGEMENT.viewsDelta} />
                <KeyMetric label="Engagement Rate" value={ENGAGEMENT.engRate + "%"} color={C.green} delta={ENGAGEMENT.engRateDelta} />
              </div>
            </div>
          </div>
        </FadeIn>


        {/* ══════════════════════════════════════════════════════
            02 — PROCESSING & DELIVERY
            Usage cards + monthly trends
        ══════════════════════════════════════════════════════ */}
        <SectionHead num="02" title="Processing & Delivery" desc="Every request fulfilled, on time" />
        <FadeIn delay={200}>
          {/* Usage cards */}
          <div style={{ display: "flex", gap: 2, background: C.ink, border: "1.5px solid " + C.ink, marginBottom: 0 }}>
            <UsageCard icon={<IconVin color={C.accent} />} label="VINs" data={USAGE.vins} color={C.accent} />
            <UsageCard icon={<Icon360 color={C.blue} />} label="360" data={USAGE.spins} color={C.blue} />
            <UsageCard icon={<IconVideo color={C.green} />} label="Videos" data={USAGE.videos} color={C.green} />
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: C.muted, marginTop: 6, marginBottom: 28 }}>Compared to last month*</div>

          {/* Trend charts */}
          <div style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 16 }}>Monthly Trends</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2, background: C.ink, border: "1.5px solid " + C.ink, marginBottom: 36 }}>
            <div style={{ background: C.paper, padding: "20px 18px 14px" }}>
              <div style={{ fontFamily: mono, fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>Volume Trends</div>
              <VolumeChart data={PROC_TRENDS.volume} height={120} />
            </div>
            <div style={{ background: C.paper, padding: "20px 18px 14px" }}>
              <div style={{ fontFamily: mono, fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>Fulfillment Rate</div>
              <BarChart data={PROC_TRENDS.fulfillmentRate} dataKey="rate" color={C.green} height={120} formatVal={v => v + "%"} />
            </div>
            <div style={{ background: C.paper, padding: "20px 18px 14px" }}>
              <div style={{ fontFamily: mono, fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>Avg Fulfillment Time</div>
              <BarChart data={PROC_TRENDS.avgTime} dataKey="hours" color={C.blue} height={120} formatVal={v => v + "h"} />
            </div>
          </div>
        </FadeIn>


        {/* ══════════════════════════════════════════════════════
            03 — WEBSITE ENGAGEMENT
            Metrics + monthly trends + Top VINs
        ══════════════════════════════════════════════════════ */}
        <SectionHead num="03" title="Website Engagement" desc="Content that converts attention" />
        <FadeIn delay={300}>
          {/* Engagement metric cards */}
          <div style={{ display: "flex", gap: 2, background: C.ink, border: "1.5px solid " + C.ink, marginBottom: 0 }}>
            {[
              { label: "Total Views", value: fmt(ENGAGEMENT.totalViews), delta: ENGAGEMENT.viewsDelta },
              { label: "Engagements", value: fmt(ENGAGEMENT.engagements), delta: ENGAGEMENT.engDelta },
              { label: "Engagement Rate", value: ENGAGEMENT.engRate + "%", delta: ENGAGEMENT.engRateDelta },
              { label: "Avg Session", value: ENGAGEMENT.avgSession, delta: ENGAGEMENT.sessionDelta },
            ].map((m, i) => (
              <div key={i} style={{ background: C.paper, padding: "18px 20px", flex: "1 1 0", minWidth: 0 }}>
                <div style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>{m.label}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span style={{ fontFamily: font, fontSize: 28, fontWeight: 800, color: C.ink, lineHeight: 1, letterSpacing: "-0.02em" }}>{m.value}</span>
                  {deltaBadge(m.delta)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ fontFamily: mono, fontSize: 9, color: C.muted, marginTop: 6, marginBottom: 28 }}>Compared to last month*</div>

          {/* Trend charts */}
          <div style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 16 }}>Monthly Trends</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, background: C.ink, border: "1.5px solid " + C.ink, marginBottom: 28 }}>
            <div style={{ background: C.paper, padding: "20px 18px 14px" }}>
              <div style={{ fontFamily: mono, fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>Website Views</div>
              <BarChart data={ENG_TRENDS.views} dataKey="views" color={C.blue} height={120} />
            </div>
            <div style={{ background: C.paper, padding: "20px 18px 14px" }}>
              <div style={{ fontFamily: mono, fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>Engagement Rate</div>
              <BarChart data={ENG_TRENDS.engRate} dataKey="rate" color={C.green} height={120} formatVal={v => v + "%"} />
            </div>
          </div>

          {/* Top Performing VINs */}
          <div style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 12 }}>Top Performing VINs</div>
          {TOP_VINS.length > 0 ? (
            <div style={{ border: "1.5px solid " + C.ink, marginBottom: 36 }}>
              <div style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr 1fr 1fr", background: C.ink, padding: "10px 20px" }}>
                {["VIN", "Views", "Engagements", "Eng. Rate", "Avg Session"].map((h, i) => (
                  <span key={i} style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(245,240,232,0.5)" }}>{h}</span>
                ))}
              </div>
              {TOP_VINS.map((v, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr 1fr 1fr", padding: "10px 20px", borderBottom: i < TOP_VINS.length - 1 ? "1px solid " + C.rule : "none", background: i % 2 === 0 ? C.paper : C.cream }}>
                  <div>
                    <span style={{ fontFamily: font, fontSize: 11, fontWeight: 600 }}>{v.name}</span>
                    <span style={{ fontFamily: mono, fontSize: 9, color: C.muted, marginLeft: 6 }}>{v.vin}</span>
                  </div>
                  <span style={{ fontFamily: mono, fontSize: 11 }}>{fmt(v.views)}</span>
                  <span style={{ fontFamily: mono, fontSize: 11 }}>{fmt(v.engagements)}</span>
                  <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 600, color: parseFloat(v.engRate) >= 40 ? C.green : C.ink }}>{v.engRate}</span>
                  <span style={{ fontFamily: mono, fontSize: 11 }}>{v.avgSession}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: "36px 24px", textAlign: "center", background: C.cream, border: "1px dashed " + C.rule, marginBottom: 36 }}>
              <div style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: C.muted, marginBottom: 4 }}>No VIN data available</div>
              <div style={{ fontFamily: mono, fontSize: 10, color: C.grey }}>Top performers will appear here as engagement grows</div>
            </div>
          )}
        </FadeIn>

      </main>

      {/* ══ FOOTER ══ */}
      <footer style={{ background: C.cream, borderTop: "1.5px solid " + C.rule, padding: "20px 56px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ fontFamily: font, fontWeight: 700, fontSize: 13, letterSpacing: "0.04em" }}>Spyne Studio AI · Monthly Value Report</div>
        <div style={{ fontFamily: mono, fontSize: 10, color: C.muted }}>{DEALER.dateRange} · {DEALER.customer} · Questions? Reach your Spyne CSM</div>
      </footer>

      {/* ══ DOWNLOAD ══ */}
      <div className="no-print" style={{ position: "fixed", bottom: 28, right: 28, zIndex: 1000 }}>
        <button onClick={handleDownload} style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#fff", background: C.ink, border: "none", padding: "12px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}
          onMouseEnter={e => e.currentTarget.style.background = C.accent}
          onMouseLeave={e => e.currentTarget.style.background = C.ink}
        ><span style={{ fontSize: 14 }}>↓</span> Download PDF</button>
      </div>
    </div>
  );
}
