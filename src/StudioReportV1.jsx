import { useState, useEffect, useRef, useMemo } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

/* ═══════════════════════════════════════════════════════════════
   SPYNE STUDIO AI — WEEKLY VALUE REPORT  (V1)

   01  Key Metrics             → Executive snapshot (Processing | Engagement)
   02  Processing & Delivery   → Every request fulfilled, on time
   03  Website Engagement      → Content that converts attention
   04  Key Insights            → Analyst-entered insights (conditional)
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
   SAMPLE DATA — replace with real API
   ══════════════════════════════════════ */

const ENTERPRISES = [
  { id: "ent_1", name: "Covert Auto Group" },
  { id: "ent_2", name: "Parks Chevrolet" },
  { id: "ent_3", name: "Performance Auto Group" },
  { id: "ent_4", name: "Beaver County Auto" },
  { id: "ent_5", name: "Larry H. Miller Dealerships" },
  { id: "ent_6", name: "Hendrick Automotive Group" },
  { id: "ent_7", name: "AutoNation" },
  { id: "ent_8", name: "Penske Automotive Group" },
];

const TEAMS = [
  { id: "team_1", enterpriseId: "ent_1", name: "Covert Bee Cave GMC" },
  { id: "team_2", enterpriseId: "ent_1", name: "Covert Chevrolet Hutto" },
  { id: "team_3", enterpriseId: "ent_1", name: "Covert Ford Austin" },
  { id: "team_4", enterpriseId: "ent_2", name: "Parks Chevrolet Charlotte" },
  { id: "team_5", enterpriseId: "ent_2", name: "Parks Chevrolet Kernersville" },
  { id: "team_6", enterpriseId: "ent_3", name: "Performance GMC Cadillac" },
  { id: "team_7", enterpriseId: "ent_3", name: "Performance Toyota" },
  { id: "team_8", enterpriseId: "ent_4", name: "Beaver County Dodge Chrysler Jeep RAM" },
  { id: "team_9", enterpriseId: "ent_4", name: "Beaver County GMC Buick" },
  { id: "team_10", enterpriseId: "ent_5", name: "Larry H. Miller Toyota Murray" },
  { id: "team_11", enterpriseId: "ent_5", name: "Larry H. Miller Honda" },
  { id: "team_12", enterpriseId: "ent_6", name: "Hendrick Toyota Concord" },
  { id: "team_13", enterpriseId: "ent_6", name: "Hendrick BMW Charlotte" },
  { id: "team_14", enterpriseId: "ent_7", name: "AutoNation Chevrolet Pembroke Pines" },
  { id: "team_15", enterpriseId: "ent_7", name: "AutoNation Ford Tustin" },
  { id: "team_16", enterpriseId: "ent_8", name: "Penske Honda Ontario" },
  { id: "team_17", enterpriseId: "ent_8", name: "Penske Toyota West Covina" },
];

const TEAM_DATA = {
  team_1: {
    dealer: { teamName: "Covert Bee Cave GMC", enterpriseName: "Covert Auto Group", id: "57d31cab8", location: "Austin, Texas", plan: "Growth", billing: "Monthly", period: "Monthly Report", dateRange: "February 2026", totalInventory: 411 },
    usage: { vins: { requested: 188, fulfilled: 188, rate: 100, avgTime: "7h 06m", reqDelta: -16, fulDelta: -16, rateDelta: 0, timeDelta: 4 }, spins: { requested: 176, fulfilled: 176, rate: 100, avgTime: "0h 41m", reqDelta: -16, fulDelta: -16, rateDelta: 0, timeDelta: -10 }, videos: { requested: 0, fulfilled: 0, rate: 0, avgTime: null, reqDelta: 0, fulDelta: 0, rateDelta: 0, timeDelta: null } },
    engagement: { totalViews: 68900, viewsDelta: -4, engagements: 28802, engDelta: -3, engRate: 41.8, engRateDelta: 1.6, avgSession: "7.2s", sessionDelta: -8 },
    topVins: [
      { name: "Jeep Gladiator", vin: "1C6JJTAM7ML579651", views: 149, engagements: 14, engRate: "9.4%", avgSession: "7.3s" },
      { name: "Chevrolet Corvette", vin: "1G1YS2D63G5606602", views: 118, engagements: 70, engRate: "59.3%", avgSession: "9.4s" },
      { name: "GMC Sierra 1500", vin: "3GTP9EEL0MG201497", views: 100, engagements: 31, engRate: "31.0%", avgSession: "9.7s" },
      { name: "Chevrolet Silverado 1500", vin: "3GCUDHEL4PG205401", views: 83, engagements: 34, engRate: "41.0%", avgSession: "5.7s" },
      { name: "Buick Enclave", vin: "5GAERAKS1TJ280320", views: 76, engagements: 5, engRate: "6.6%", avgSession: "3.6s" },
      { name: "Chevrolet Silverado 1500", vin: "1GCPYCEF8MZ297462", views: 76, engagements: 40, engRate: "52.6%", avgSession: "5.5s" },
      { name: "Ford Expedition Max", vin: "1FMJK1JT5LEB02068", views: 65, engagements: 31, engRate: "47.7%", avgSession: "6.2s" },
      { name: "Jeep Wrangler", vin: "1C4HJXDN4JW240150", views: 62, engagements: 37, engRate: "59.7%", avgSession: "6.4s" },
    ],
    procTrends: {
      volume: [
        { w: "Sep'25", vins: 180, spins: 165, videos: 0 }, { w: "Oct'25", vins: 210, spins: 195, videos: 0 },
        { w: "Nov'25", vins: 195, spins: 180, videos: 0 }, { w: "Dec'25", vins: 160, spins: 148, videos: 0 },
        { w: "Jan'26", vins: 225, spins: 210, videos: 0 }, { w: "Feb'26", vins: 188, spins: 176, videos: 0 },
      ],
      fulfillmentRate: [
        { w: "Sep'25", rate: 96 }, { w: "Oct'25", rate: 98 }, { w: "Nov'25", rate: 99 },
        { w: "Dec'25", rate: 100 }, { w: "Jan'26", rate: 100 }, { w: "Feb'26", rate: 100 },
      ],
      avgTime: [
        { w: "Sep'25", hours: 12.4 }, { w: "Oct'25", hours: 9.8 }, { w: "Nov'25", hours: 8.2 },
        { w: "Dec'25", hours: 7.5 }, { w: "Jan'26", hours: 6.8 }, { w: "Feb'26", hours: 7.1 },
      ],
    },
    engTrends: {
      views: [
        { w: "Sep'25", views: 42800 }, { w: "Oct'25", views: 58200 }, { w: "Nov'25", views: 64500 },
        { w: "Dec'25", views: 52100 }, { w: "Jan'26", views: 71400 }, { w: "Feb'26", views: 68900 },
      ],
      engRate: [
        { w: "Sep'25", rate: 32.4 }, { w: "Oct'25", rate: 35.1 }, { w: "Nov'25", rate: 37.8 },
        { w: "Dec'25", rate: 36.5 }, { w: "Jan'26", rate: 40.2 }, { w: "Feb'26", rate: 41.8 },
      ],
    },
  },
  team_8: {
    dealer: { teamName: "Beaver County Dodge Chrysler Jeep RAM", enterpriseName: "Beaver County Auto", id: "bc_dodge_1", location: "Beaver Falls, PA", plan: "Starter", billing: "Monthly", period: "Monthly Report", dateRange: "February 2026", totalInventory: 185 },
    usage: { vins: { requested: 42, fulfilled: 42, rate: 100, avgTime: "5h 22m", reqDelta: 8, fulDelta: 8, rateDelta: 0, timeDelta: -12 }, spins: { requested: 30, fulfilled: 28, rate: 93, avgTime: "1h 10m", reqDelta: 5, fulDelta: 3, rateDelta: -2, timeDelta: 6 }, videos: { requested: 0, fulfilled: 0, rate: 0, avgTime: null, reqDelta: 0, fulDelta: 0, rateDelta: 0, timeDelta: null } },
    engagement: { totalViews: 52, viewsDelta: 12, engagements: 3, engDelta: -8, engRate: 5.8, engRateDelta: -2.1, avgSession: "2.1s", sessionDelta: -4 },
    topVins: [],
    procTrends: {
      volume: [
        { w: "Sep'25", vins: 0, spins: 0, videos: 0 }, { w: "Oct'25", vins: 0, spins: 0, videos: 0 },
        { w: "Nov'25", vins: 0, spins: 0, videos: 0 }, { w: "Dec'25", vins: 20, spins: 15, videos: 0 },
        { w: "Jan'26", vins: 35, spins: 25, videos: 0 }, { w: "Feb'26", vins: 42, spins: 30, videos: 0 },
      ],
      fulfillmentRate: [
        { w: "Sep'25", rate: null }, { w: "Oct'25", rate: null }, { w: "Nov'25", rate: null },
        { w: "Dec'25", rate: 95 }, { w: "Jan'26", rate: 97 }, { w: "Feb'26", rate: 100 },
      ],
      avgTime: [
        { w: "Sep'25", hours: null }, { w: "Oct'25", hours: null }, { w: "Nov'25", hours: null },
        { w: "Dec'25", hours: 10.2 }, { w: "Jan'26", hours: 6.5 }, { w: "Feb'26", hours: 5.4 },
      ],
    },
    engTrends: {
      views: [
        { w: "Sep'25", views: null }, { w: "Oct'25", views: null }, { w: "Nov'25", views: null },
        { w: "Dec'25", views: 18 }, { w: "Jan'26", views: 38 }, { w: "Feb'26", views: 52 },
      ],
      engRate: [
        { w: "Sep'25", rate: null }, { w: "Oct'25", rate: null }, { w: "Nov'25", rate: null },
        { w: "Dec'25", rate: 8.2 }, { w: "Jan'26", rate: 7.1 }, { w: "Feb'26", rate: 5.8 },
      ],
    },
  },
};

// Default fallback for teams without specific data
function getDefaultTeamData(team, enterprise) {
  return {
    dealer: { teamName: team.name, enterpriseName: enterprise.name, id: team.id, location: "—", plan: "—", billing: "Monthly", period: "Monthly Report", dateRange: "February 2026", totalInventory: 0 },
    usage: { vins: { requested: 0, fulfilled: 0, rate: 0, avgTime: null, reqDelta: null, fulDelta: null, rateDelta: null, timeDelta: null }, spins: { requested: 0, fulfilled: 0, rate: 0, avgTime: null, reqDelta: null, fulDelta: null, rateDelta: null, timeDelta: null }, videos: { requested: 0, fulfilled: 0, rate: 0, avgTime: null, reqDelta: null, fulDelta: null, rateDelta: null, timeDelta: null } },
    engagement: { totalViews: 0, viewsDelta: null, engagements: 0, engDelta: null, engRate: 0, engRateDelta: null, avgSession: "0s", sessionDelta: null },
    topVins: [],
    procTrends: { volume: [], fulfillmentRate: [], avgTime: [] },
    engTrends: { views: [], engRate: [] },
  };
}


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

/* FIX 3: Story banner conditional copy — three tiers */
function getStoryBanner(totalFulfilled, engagement, topVins) {
  const { totalViews, engRate, avgSession } = engagement;
  const topVin = topVins?.[0];
  const topVinName = topVin?.name || "";
  const topVinEngRate = topVin?.engRate || "";

  if (totalViews >= 1000 && engRate >= 25) {
    // STRONG
    return (
      <>
        Your <strong style={{ fontStyle: "normal" }}>{totalFulfilled} VINs</strong> processed this month generated{" "}
        <strong style={{ fontStyle: "normal" }}>{fmt(totalViews)} views</strong> with a{" "}
        <strong style={{ fontStyle: "normal" }}>{engRate}% engagement rate</strong> and{" "}
        <strong style={{ fontStyle: "normal" }}>{avgSession} avg session</strong> — buyers are spending real time with your content.
        {topVin && <> Your {topVinName} listing hit <strong style={{ fontStyle: "normal" }}>{topVinEngRate} engagement</strong>.</>}
      </>
    );
  } else if (totalViews < 100 || engRate < 10) {
    // EARLY / LOW — don't overclaim
    return (
      <>
        Your <strong style={{ fontStyle: "normal" }}>{totalFulfilled} VINs</strong> were processed and delivered this month.
        As your listings build visibility, engagement metrics will grow here.
      </>
    );
  } else {
    // MID — factual, no hype
    return (
      <>
        Your <strong style={{ fontStyle: "normal" }}>{totalFulfilled} VINs</strong> processed this month generated{" "}
        <strong style={{ fontStyle: "normal" }}>{fmt(totalViews)} views</strong> with a{" "}
        <strong style={{ fontStyle: "normal" }}>{engRate}% engagement rate</strong> and{" "}
        <strong style={{ fontStyle: "normal" }}>{avgSession} avg session</strong>.
      </>
    );
  }
}


/* ═══ Components ═══ */

function FadeIn({ children, delay = 0 }) {
  const [v, setV] = useState(false);
  useEffect(() => { const t = setTimeout(() => setV(true), delay); return () => clearTimeout(t); }, [delay]);
  return <div style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(16px)", transition: "all 0.5s cubic-bezier(0.16,1,0.3,1)" }}>{children}</div>;
}

function SectionHead({ num, title, desc }) {
  return (
    <div data-section style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, padding: "40px 0 18px", borderBottom: "1.5px solid " + C.ink, marginBottom: 28 }}>
      <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 500, letterSpacing: "0.2em", color: C.accent, textTransform: "uppercase" }}>{num}</span>
      <h2 style={{ fontFamily: font, fontSize: "clamp(18px,2.5vw,26px)", fontWeight: 700 }}>{title}</h2>
      {desc && <span style={{ fontStyle: "italic", color: C.muted, fontSize: 13, marginLeft: "auto", maxWidth: 300, textAlign: "right", lineHeight: 1.5 }}>{desc}</span>}
    </div>
  );
}


/* ══ FIX 1: Searchable Combobox ══ */
function SearchableCombobox({ label, options, value, onChange, placeholder = "Search..." }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const filtered = useMemo(() => {
    if (!query) return options;
    const q = query.toLowerCase();
    return options.filter(o => o.name.toLowerCase().includes(q));
  }, [options, query]);

  const selectedLabel = options.find(o => o.id === value)?.name || "";

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} style={{ position: "relative", flex: "1 1 0", minWidth: 220 }}>
      <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>{label}</div>
      <div
        onClick={() => { setOpen(true); setQuery(""); setTimeout(() => inputRef.current?.focus(), 0); }}
        style={{
          fontFamily: font, fontSize: 14, fontWeight: 600, color: C.ink,
          background: "#fff", border: "1.5px solid " + (open ? C.accent : C.rule),
          borderRadius: 6, padding: "10px 14px", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          transition: "border-color 0.15s",
        }}
      >
        {open ? (
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={placeholder}
            style={{
              border: "none", outline: "none", background: "transparent",
              fontFamily: font, fontSize: 14, fontWeight: 600, color: C.ink,
              width: "100%",
            }}
          />
        ) : (
          <span style={{ color: selectedLabel ? C.ink : C.grey }}>{selectedLabel || placeholder}</span>
        )}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginLeft: 8, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      {open && (
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100,
          marginTop: 4, background: "#fff", border: "1.5px solid " + C.rule,
          borderRadius: 6, boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
          maxHeight: 240, overflowY: "auto",
        }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "14px 16px", fontFamily: font, fontSize: 13, color: C.grey, textAlign: "center" }}>
              No results found
            </div>
          ) : (
            filtered.map(opt => (
              <div
                key={opt.id}
                onClick={() => { onChange(opt.id); setOpen(false); setQuery(""); }}
                style={{
                  padding: "10px 16px", fontFamily: font, fontSize: 13, fontWeight: 500,
                  cursor: "pointer", color: opt.id === value ? C.accent : C.ink,
                  background: opt.id === value ? C.accentPale : "transparent",
                  transition: "background 0.1s",
                }}
                onMouseEnter={e => { if (opt.id !== value) e.currentTarget.style.background = C.cream; }}
                onMouseLeave={e => { if (opt.id !== value) e.currentTarget.style.background = "transparent"; }}
              >
                {opt.name}
              </div>
            ))
          )}
        </div>
      )}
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
  return (
    <div style={{
      background: active ? C.paper : C.cream,
      border: "1px solid " + (active ? C.rule : "rgba(13,13,13,0.06)"),
      padding: "20px 20px 16px", flex: "1 1 0", minWidth: 160,
      opacity: active ? 1 : 0.55,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        {icon}
        <span style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: active ? C.ink : C.muted }}>{label}</span>
      </div>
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
    </div>
  );
}

/* ── FIX 4: Bar Chart — skip bars for zero/null/missing data ── */
function BarChart({ data, dataKey, color, height = 120, formatVal }) {
  const vals = data.map(d => d[dataKey]);
  const validVals = vals.filter(v => v !== null && v !== undefined && v > 0);
  const max = validVals.length > 0 ? Math.max(...validVals) : 1;

  return (
    <div className="chart-container">
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height }}>
        {data.map((d, i) => {
          const v = d[dataKey];
          const hasData = v !== null && v !== undefined && v > 0;
          const h = hasData ? Math.max(2, (v / max) * (height - 20)) : 0;
          const isCurrent = i === data.length - 1;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              {hasData && (
                <span style={{ fontFamily: mono, fontSize: 8, fontWeight: 600, color: isCurrent ? color : C.muted }}>
                  {formatVal ? formatVal(v) : (v > 999 ? fmt(v) : v)}
                </span>
              )}
              {hasData ? (
                <div style={{ width: "100%", height: h, background: color, borderRadius: "3px 3px 0 0", opacity: isCurrent ? 1 : 0.3 }} />
              ) : (
                <div style={{ height: height - 20 }} /> /* empty spacer */
              )}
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

/* ── FIX 4: Stacked Volume Chart — skip bars for zero/null/missing data ── */
function VolumeChart({ data, height = 120 }) {
  const validTotals = data.map(d => (d.vins || 0) + (d.spins || 0) + (d.videos || 0)).filter(t => t > 0);
  const maxTotal = validTotals.length > 0 ? Math.max(...validTotals) : 1;

  return (
    <div className="chart-container">
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height }}>
        {data.map((d, i) => {
          const total = (d.vins || 0) + (d.spins || 0) + (d.videos || 0);
          const hasData = total > 0;
          const h = hasData ? Math.max(2, (total / maxTotal) * (height - 20)) : 0;
          const pV = hasData ? (d.vins / total) * h : 0;
          const pS = hasData ? (d.spins / total) * h : 0;
          const pVid = hasData ? (d.videos / total) * h : 0;
          const isCurrent = i === data.length - 1;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              {hasData ? (
                <>
                  <span style={{ fontFamily: mono, fontSize: 8, fontWeight: 600, color: isCurrent ? C.ink : C.muted }}>{total}</span>
                  <div style={{ width: "100%", borderRadius: "3px 3px 0 0", overflow: "hidden", opacity: isCurrent ? 1 : 0.3 }}>
                    {pVid > 0 && <div style={{ height: pVid, background: C.green }} />}
                    {pS > 0 && <div style={{ height: pS, background: C.blue }} />}
                    {pV > 0 && <div style={{ height: pV, background: C.accent }} />}
                  </div>
                </>
              ) : (
                <div style={{ height: height - 20 }} /> /* empty spacer */
              )}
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

  /* FIX 1: Searchable dropdowns state */
  const [selectedEnterprise, setSelectedEnterprise] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("");
  const [showReport, setShowReport] = useState(false);

  /* FIX 7: Key Insights state */
  const [insight1, setInsight1] = useState("");
  const [insight2, setInsight2] = useState("");

  /* Filter teams by selected enterprise */
  const filteredTeams = useMemo(() => {
    if (!selectedEnterprise) return TEAMS;
    return TEAMS.filter(t => t.enterpriseId === selectedEnterprise);
  }, [selectedEnterprise]);

  /* Reset team when enterprise changes */
  useEffect(() => {
    setSelectedTeam("");
  }, [selectedEnterprise]);

  /* Get data for the selected team */
  const teamData = useMemo(() => {
    if (!selectedTeam) return null;
    if (TEAM_DATA[selectedTeam]) return TEAM_DATA[selectedTeam];
    const team = TEAMS.find(t => t.id === selectedTeam);
    const enterprise = ENTERPRISES.find(e => e.id === selectedEnterprise);
    if (!team || !enterprise) return null;
    return getDefaultTeamData(team, enterprise);
  }, [selectedTeam, selectedEnterprise]);

  const DEALER = teamData?.dealer;
  const USAGE = teamData?.usage;
  const ENGAGEMENT = teamData?.engagement;
  const TOP_VINS = teamData?.topVins || [];
  const PROC_TRENDS = teamData?.procTrends || { volume: [], fulfillmentRate: [], avgTime: [] };
  const ENG_TRENDS = teamData?.engTrends || { views: [], engRate: [] };

  const totalFulfilled = USAGE ? USAGE.vins.fulfilled + USAGE.spins.fulfilled + USAGE.videos.fulfilled : 0;

  const hasInsights = insight1.trim().length > 0 || insight2.trim().length > 0;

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
    pdf.save(`Spyne_Studio_Report_${(DEALER?.teamName || "Report").replace(/\s+/g, "_")}.pdf`);
  }

  /* ═══ GENERATOR PAGE — shown before report ═══ */
  if (!showReport) {
    return (
      <div style={{ minHeight: "100vh", background: C.paper, fontFamily: serif, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=DM+Mono:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
        `}</style>

        <div style={{ width: "100%", maxWidth: 580, padding: "40px 32px" }}>
          {/* Logo / Title */}
          <div style={{ marginBottom: 48 }}>
            <div style={{ fontFamily: font, fontSize: 13, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: C.accent, marginBottom: 8 }}>Spyne Studio AI</div>
            <h1 style={{ fontFamily: serif, fontSize: "clamp(24px,4vw,36px)", fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>Generate Impact Report</h1>
            <p style={{ fontFamily: font, fontSize: 14, color: C.muted, marginTop: 10, lineHeight: 1.6 }}>Select an enterprise and team to generate a monthly performance report.</p>
          </div>

          {/* FIX 1: Searchable Dropdowns */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 32 }}>
            <SearchableCombobox
              label="Enterprise"
              options={ENTERPRISES}
              value={selectedEnterprise}
              onChange={setSelectedEnterprise}
              placeholder="Search enterprises..."
            />
            <SearchableCombobox
              label="Team (Rooftop)"
              options={filteredTeams}
              value={selectedTeam}
              onChange={setSelectedTeam}
              placeholder="Search teams..."
            />
          </div>

          {/* FIX 7: Key Insights inputs */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, marginBottom: 10 }}>Key Insights (optional)</div>
            <textarea
              value={insight1}
              onChange={e => setInsight1(e.target.value)}
              placeholder="Insight 1 — e.g. 'Your Corvette listing outperformed category average by 3x'"
              style={{
                width: "100%", fontFamily: font, fontSize: 13, color: C.ink,
                background: "#fff", border: "1.5px solid " + C.rule, borderRadius: 6,
                padding: "10px 14px", resize: "vertical", minHeight: 60, marginBottom: 10,
                outline: "none",
              }}
              onFocus={e => e.target.style.borderColor = C.accent}
              onBlur={e => e.target.style.borderColor = C.rule}
            />
            <textarea
              value={insight2}
              onChange={e => setInsight2(e.target.value)}
              placeholder="Insight 2 — e.g. 'Consider adding 360 spins to top 10 VINs for higher engagement'"
              style={{
                width: "100%", fontFamily: font, fontSize: 13, color: C.ink,
                background: "#fff", border: "1.5px solid " + C.rule, borderRadius: 6,
                padding: "10px 14px", resize: "vertical", minHeight: 60,
                outline: "none",
              }}
              onFocus={e => e.target.style.borderColor = C.accent}
              onBlur={e => e.target.style.borderColor = C.rule}
            />
          </div>

          {/* Generate button */}
          <button
            disabled={!selectedTeam}
            onClick={() => setShowReport(true)}
            style={{
              fontFamily: mono, fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase",
              color: "#fff", background: selectedTeam ? C.ink : C.grey,
              border: "none", padding: "14px 32px", cursor: selectedTeam ? "pointer" : "not-allowed",
              width: "100%", borderRadius: 6, transition: "background 0.15s",
            }}
            onMouseEnter={e => { if (selectedTeam) e.currentTarget.style.background = C.accent; }}
            onMouseLeave={e => { if (selectedTeam) e.currentTarget.style.background = C.ink; }}
          >
            Generate Report
          </button>
        </div>
      </div>
    );
  }

  /* ═══ REPORT VIEW ═══ */
  return (
    <div ref={rootRef} style={{ minHeight: "100vh", background: C.paper, color: C.ink, fontFamily: serif }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=DM+Mono:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 0.4in;
          }
          section, [data-section] {
            break-inside: avoid;
          }
          .section-break {
            break-before: page;
          }
          body {
            width: 100% !important;
            max-width: 100% !important;
            overflow: hidden !important;
          }
          .no-print {
            display: none !important;
          }
          .chart-container {
            height: auto !important;
            max-height: 200px !important;
          }
          .vin-table span {
            font-size: 9px !important;
          }
          footer {
            break-inside: avoid;
            margin-top: auto;
          }
        }
      `}</style>

      {/* ══ FIX 2: HEADER — Rooftop name large, Enterprise name small ══ */}
      <header style={{ background: C.ink, color: C.paper, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg,transparent,transparent 59px,rgba(255,255,255,0.03) 59px,rgba(255,255,255,0.03) 60px)" }} />
        {/* Top row: Rooftop Name (large) + Inventory */}
        <div style={{ position: "relative", padding: "36px 56px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: font, fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>{DEALER.teamName}</div>
            <div style={{ fontFamily: mono, fontSize: 12, fontWeight: 300, color: "rgba(245,240,232,0.5)", marginTop: 6 }}>{DEALER.enterpriseName}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(245,240,232,0.4)" }}>Total Inventory</div>
            <div style={{ fontFamily: font, fontSize: 36, fontWeight: 800, color: C.paper, lineHeight: 1, letterSpacing: "-0.02em" }}>{DEALER.totalInventory}</div>
          </div>
        </div>
        {/* Metadata strip */}
        <div style={{ position: "relative", padding: "12px 56px", borderTop: "1px solid rgba(245,240,232,0.08)", display: "flex", gap: 32, flexWrap: "wrap" }}>
          {[
            { label: "Enterprise", value: DEALER.enterpriseName },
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

      {/* ══ FIX 3: STORY BANNER — Conditional Copy ══ */}
      <div style={{ background: C.accent, padding: "22px 56px" }}>
        <p style={{ fontFamily: serif, fontStyle: "italic", fontSize: "clamp(14px,1.8vw,17px)", color: C.paper, lineHeight: 1.65, maxWidth: 900 }}>
          {getStoryBanner(totalFulfilled, ENGAGEMENT, TOP_VINS)}
        </p>
      </div>

      <main style={{ padding: "0 56px 64px" }}>

        {/* ══════════════════════════════════════════════════════
            01 — KEY METRICS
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
                <KeyMetric dark label="Fulfillment Rate" value={USAGE.vins.rate + "%"} color={USAGE.vins.rate >= 95 ? C.green : C.ink} delta={USAGE.vins.rateDelta} />
                <KeyMetric dark label="Avg Turnaround" value={USAGE.vins.avgTime || "NA"} delta={USAGE.vins.timeDelta} />
              </div>
            </div>
            {/* Website Engagement */}
            <div style={{ border: "1.5px solid " + C.ink }}>
              <div style={{ background: C.ink, padding: "8px 20px" }}>
                <span style={{ fontFamily: mono, fontSize: 8, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,240,232,0.5)" }}>Website Engagement</span>
              </div>
              <div style={{ display: "flex", gap: 1, background: C.rule }}>
                <KeyMetric label="Total Views" value={fmt(ENGAGEMENT.totalViews)} delta={ENGAGEMENT.viewsDelta} />
                <KeyMetric label="Engagement Rate" value={ENGAGEMENT.engRate + "%"} color={ENGAGEMENT.engRate >= 25 ? C.green : C.ink} delta={ENGAGEMENT.engRateDelta} />
              </div>
            </div>
          </div>
        </FadeIn>


        {/* ══════════════════════════════════════════════════════
            02 — PROCESSING & DELIVERY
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
          {PROC_TRENDS.volume.length > 0 && (
            <>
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
            </>
          )}
        </FadeIn>


        {/* ══════════════════════════════════════════════════════
            03 — WEBSITE ENGAGEMENT
            FIX 5: Description changed to "Content that converts attention"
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
          {ENG_TRENDS.views.length > 0 && (
            <>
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
            </>
          )}

          {/* Top Performing VINs */}
          <div style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: C.ink, marginBottom: 12 }}>Top Performing VINs</div>
          {TOP_VINS.length > 0 ? (
            <div className="vin-table" style={{ border: "1.5px solid " + C.ink, marginBottom: 36 }}>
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


        {/* ══════════════════════════════════════════════════════
            FIX 7: 04 — KEY INSIGHTS (only if user entered insights)
        ══════════════════════════════════════════════════════ */}
        {hasInsights && (
          <>
            <SectionHead num="04" title="Key Insights" desc="Analyst observations" />
            <FadeIn delay={400}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 36 }}>
                {insight1.trim() && (
                  <div style={{ background: C.paper, border: "1.5px solid " + C.ink, padding: "20px 24px", borderRadius: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.accentPale, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                        <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: C.accent }}>1</span>
                      </div>
                      <p style={{ fontFamily: serif, fontSize: 14, color: C.ink, lineHeight: 1.65 }}>{insight1.trim()}</p>
                    </div>
                  </div>
                )}
                {insight2.trim() && (
                  <div style={{ background: C.paper, border: "1.5px solid " + C.ink, padding: "20px 24px", borderRadius: 0 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.accentPale, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                        <span style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: C.accent }}>2</span>
                      </div>
                      <p style={{ fontFamily: serif, fontSize: 14, color: C.ink, lineHeight: 1.65 }}>{insight2.trim()}</p>
                    </div>
                  </div>
                )}
              </div>
            </FadeIn>
          </>
        )}

      </main>

      {/* ══ FOOTER ══ */}
      <footer style={{ background: C.cream, borderTop: "1.5px solid " + C.rule, padding: "20px 56px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ fontFamily: font, fontWeight: 700, fontSize: 13, letterSpacing: "0.04em" }}>Spyne Studio AI · Monthly Value Report</div>
        <div style={{ fontFamily: mono, fontSize: 10, color: C.muted }}>{DEALER.dateRange} · {DEALER.teamName} · Questions? Reach your Spyne CSM</div>
      </footer>

      {/* ══ CONTROLS (no-print) ══ */}
      <div className="no-print" style={{ position: "fixed", bottom: 28, right: 28, zIndex: 1000, display: "flex", gap: 10 }}>
        <button onClick={() => setShowReport(false)} style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.ink, background: C.paper, border: "1.5px solid " + C.ink, padding: "12px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
          onMouseEnter={e => { e.currentTarget.style.background = C.cream; }}
          onMouseLeave={e => { e.currentTarget.style.background = C.paper; }}
        ><span style={{ fontSize: 14 }}>←</span> Back</button>
        <button onClick={handleDownload} style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#fff", background: C.ink, border: "none", padding: "12px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}
          onMouseEnter={e => e.currentTarget.style.background = C.accent}
          onMouseLeave={e => e.currentTarget.style.background = C.ink}
        ><span style={{ fontSize: 14 }}>↓</span> Download PDF</button>
      </div>
    </div>
  );
}
