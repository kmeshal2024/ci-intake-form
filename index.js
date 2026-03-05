import { useState, useRef } from "react";

const FIELDS = [
  { id: "companyName", label: "Company Name", type: "input", required: true, placeholder: "Acme Corp" },
  { id: "websiteUrl", label: "Website URL", type: "input", required: true, placeholder: "https://acme.com" },
  { id: "description", label: "What You Sell", type: "textarea", required: true, placeholder: "One sentence: what you sell and to whom." },
  { id: "industry", label: "Industry / Market", type: "input", required: true, placeholder: "e.g. B2B HR software for mid-market" },
  { id: "targetCustomer", label: "Target Customer", type: "textarea", required: true, placeholder: "Be specific: their role, company size, main pain points" },
  { id: "competitors", label: "Known Competitors", type: "textarea", required: false, placeholder: "List up to 5 — I will discover more regardless" },
  {
    id: "purpose", label: "Primary Purpose of This Report", type: "select", required: true,
    options: ["Select purpose", "Investor Fundraising", "Product Roadmap", "Marketing Repositioning", "Board Presentation", "General Strategy"]
  },
  {
    id: "region", label: "Region", type: "select", required: true,
    options: ["Select region", "Global", "North America", "Europe", "Middle East & Africa", "Asia-Pacific", "Latin America"]
  },
];

const LABELS = {
  companyName: "Company Name",
  websiteUrl: "Website URL",
  description: "What You Sell",
  industry: "Industry / Market",
  targetCustomer: "Target Customer",
  competitors: "Known Competitors",
  purpose: "Primary Purpose",
  region: "Region",
};

export default function IntakeForm() {
  const [values, setValues] = useState({
    companyName: "", websiteUrl: "", description: "",
    industry: "", targetCustomer: "", competitors: "",
    purpose: "", region: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const formRef = useRef(null);

  const validate = () => {
    const newErrors = {};
    FIELDS.forEach(f => {
      if (f.required) {
        const val = values[f.id]?.trim();
        if (!val || (f.type === "select" && (val === "" || val.startsWith("Select")))) {
          newErrors[f.id] = "This field is required";
        }
      }
    });
    return newErrors;
  };

  const handleChange = (id, val) => {
    setValues(v => ({ ...v, [id]: val }));
    if (errors[id]) setErrors(e => { const n = { ...e }; delete n[id]; return n; });
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstErrId = FIELDS.find(f => errs[f.id])?.id;
      if (firstErrId && typeof document !== "undefined") {
        document.getElementById(`field-${firstErrId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    setSubmitted(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildCopyText = () => {
    return FIELDS.map(f => {
      const val = values[f.id]?.trim() || "(not provided)";
      return `${LABELS[f.id].toUpperCase()}\n${val}`;
    }).join("\n\n");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildCopyText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const el = document.createElement("textarea");
      el.value = buildCopyText();
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { background: #09090B; color: #E8E8E8; font-family: 'Space Mono', 'Courier New', monospace; min-height: 100vh; }
        :root {
          --gold: #F5C842; --gold-dim: rgba(245,200,66,0.12); --gold-border: rgba(245,200,66,0.35);
          --surface: #111114; --surface2: #18181C; --bg: #09090B;
          --text: #E8E8E8; --muted: #6B6B6B; --error: #FF5C5C;
        }
        .wrapper { min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 48px 20px 80px; position: relative; overflow: hidden; }
        .grid-bg { position: fixed; inset: 0; background-image: linear-gradient(rgba(245,200,66,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(245,200,66,0.03) 1px, transparent 1px); background-size: 48px 48px; pointer-events: none; z-index: 0; }
        .glow { position: fixed; top: -200px; left: 50%; transform: translateX(-50%); width: 800px; height: 400px; background: radial-gradient(ellipse, rgba(245,200,66,0.06) 0%, transparent 70%); pointer-events: none; z-index: 0; }
        .container { position: relative; z-index: 1; width: 100%; max-width: 680px; }
        .header { text-align: left; margin-bottom: 48px; padding-bottom: 32px; border-bottom: 1px solid rgba(245,200,66,0.15); }
        .eyebrow { font-size: 10px; letter-spacing: 0.3em; color: var(--gold); font-weight: 700; margin-bottom: 16px; text-transform: uppercase; display: flex; align-items: center; gap: 12px; }
        .eyebrow::before { content: ''; display: block; width: 24px; height: 1px; background: var(--gold); }
        .main-title { font-size: clamp(26px, 5vw, 42px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; color: #FFFFFF; margin-bottom: 10px; }
        .main-title span { color: var(--gold); }
        .subtitle { font-size: 12px; color: var(--muted); letter-spacing: 0.15em; text-transform: uppercase; }
        .form-card { background: var(--surface); border: 1px solid rgba(255,255,255,0.06); border-radius: 2px; padding: 40px; display: flex; flex-direction: column; gap: 28px; }
        .field-group { display: flex; flex-direction: column; gap: 8px; }
        .field-label { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--muted); font-weight: 700; display: flex; align-items: center; justify-content: space-between; }
        .required-mark { color: var(--gold); margin-left: 4px; }
        .optional-mark { font-size: 9px; color: #3a3a3a; letter-spacing: 0.1em; font-weight: 400; }
        .field-input, .field-textarea, .field-select { background: var(--surface2); border: 1px solid rgba(255,255,255,0.07); border-radius: 2px; color: var(--text); font-family: 'Space Mono', monospace; font-size: 13px; padding: 14px 16px; outline: none; width: 100%; transition: border-color 0.15s, background 0.15s, box-shadow 0.15s; appearance: none; -webkit-appearance: none; }
        .field-input::placeholder, .field-textarea::placeholder { color: #3D3D3D; font-style: italic; }
        .field-textarea { resize: vertical; min-height: 80px; line-height: 1.6; }
        .field-select { cursor: pointer; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23F5C842' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 16px center; padding-right: 40px; }
        .field-select option { background: #1a1a1e; color: var(--text); }
        .field-input:focus, .field-textarea:focus, .field-select:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(245,200,66,0.08); background: #14141A; }
        .field-input.error, .field-textarea.error, .field-select.error { border-color: var(--error); box-shadow: 0 0 0 3px rgba(255,92,92,0.08); }
        .error-msg { font-size: 10px; color: var(--error); letter-spacing: 0.05em; display: flex; align-items: center; gap: 6px; }
        .divider { height: 1px; background: rgba(255,255,255,0.05); }
        .submit-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding-top: 8px; }
        .form-meta { font-size: 10px; color: #3D3D3D; letter-spacing: 0.05em; }
        .submit-btn { background: var(--gold); color: #0a0a0a; border: none; padding: 14px 28px; font-family: 'Space Mono', monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; cursor: pointer; border-radius: 2px; transition: all 0.15s; white-space: nowrap; }
        .submit-btn:hover { background: #ffd55a; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(245,200,66,0.25); }
        .submit-btn:active { transform: translateY(0); }
        .footer-brand { margin-top: 32px; text-align: center; font-size: 9px; letter-spacing: 0.3em; text-transform: uppercase; color: #2e2e2e; }
        .confirm-wrapper { position: relative; z-index: 1; width: 100%; max-width: 680px; animation: fadeUp 0.4s ease; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .confirm-header { margin-bottom: 32px; }
        .confirm-icon { width: 48px; height: 48px; border: 1px solid var(--gold); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; color: var(--gold); font-size: 20px; }
        .confirm-title { font-size: clamp(20px, 4vw, 30px); font-weight: 700; color: #fff; margin-bottom: 10px; line-height: 1.2; }
        .confirm-title span { color: var(--gold); }
        .confirm-sub { font-size: 12px; color: var(--muted); line-height: 1.7; max-width: 480px; }
        .summary-card { background: var(--surface); border: 1px solid rgba(245,200,66,0.15); border-radius: 2px; padding: 32px; margin-bottom: 24px; }
        .summary-heading { font-size: 9px; letter-spacing: 0.3em; color: var(--gold); text-transform: uppercase; font-weight: 700; margin-bottom: 24px; display: flex; align-items: center; gap: 10px; }
        .summary-heading::after { content: ''; flex: 1; height: 1px; background: rgba(245,200,66,0.15); }
        .summary-row { display: grid; grid-template-columns: 160px 1fr; gap: 8px 16px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 12px; align-items: start; }
        .summary-row:last-child { border-bottom: none; }
        .summary-key { color: var(--muted); font-size: 9px; letter-spacing: 0.15em; text-transform: uppercase; padding-top: 2px; }
        .summary-val { color: var(--text); line-height: 1.6; word-break: break-word; }
        .summary-val.empty { color: #333; font-style: italic; }
        .actions-row { display: flex; gap: 12px; flex-wrap: wrap; }
        .copy-btn { background: transparent; border: 1px solid var(--gold-border); color: var(--gold); padding: 12px 22px; font-family: 'Space Mono', monospace; font-size: 10px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; cursor: pointer; border-radius: 2px; transition: all 0.15s; display: flex; align-items: center; gap: 8px; }
        .copy-btn:hover { background: var(--gold-dim); border-color: var(--gold); }
        .copy-btn.copied { color: #5BDF8A; border-color: rgba(91,223,138,0.4); background: rgba(91,223,138,0.06); }
        .new-btn { background: transparent; border: 1px solid rgba(255,255,255,0.08); color: var(--muted); padding: 12px 22px; font-family: 'Space Mono', monospace; font-size: 10px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; cursor: pointer; border-radius: 2px; transition: all 0.15s; }
        .new-btn:hover { border-color: rgba(255,255,255,0.2); color: var(--text); }
        @media (max-width: 520px) { .form-card { padding: 24px 20px; } .summary-row { grid-template-columns: 1fr; gap: 4px; } .submit-row { flex-direction: column; align-items: stretch; } .submit-btn { text-align: center; } }
      `}</style>
      <div className="wrapper">
        <div className="grid-bg" />
        <div className="glow" />

        {!submitted ? (
          <div className="container" ref={formRef}>
            <div className="header">
              <div className="eyebrow">Client Brief</div>
              <h1 className="main-title">COMPETITIVE<br /><span>INTELLIGENCE</span></h1>
              <div className="subtitle">Client Intake Form</div>
            </div>

            <div className="form-card">
              {FIELDS.map((field, i) => (
                <div key={field.id}>
                  <div className="field-group" id={`field-${field.id}`}>
                    <label className="field-label" htmlFor={field.id}>
                      <span>{field.label}{field.required && <span className="required-mark">*</span>}</span>
                      {!field.required && <span className="optional-mark">Optional</span>}
                    </label>
                    {field.type === "input" && (
                      <input id={field.id} className={`field-input${errors[field.id] ? " error" : ""}`} type="text" placeholder={field.placeholder} value={values[field.id]} onChange={e => handleChange(field.id, e.target.value)} />
                    )}
                    {field.type === "textarea" && (
                      <textarea id={field.id} className={`field-textarea${errors[field.id] ? " error" : ""}`} placeholder={field.placeholder} value={values[field.id]} onChange={e => handleChange(field.id, e.target.value)} rows={3} />
                    )}
                    {field.type === "select" && (
                      <select id={field.id} className={`field-select${errors[field.id] ? " error" : ""}`} value={values[field.id]} onChange={e => handleChange(field.id, e.target.value)}>
                        {field.options.map(opt => (
                          <option key={opt} value={opt.startsWith("Select") ? "" : opt}>{opt}</option>
                        ))}
                      </select>
                    )}
                    {errors[field.id] && <div className="error-msg"><span>▲</span> {errors[field.id]}</div>}
                  </div>
                  {i < FIELDS.length - 1 && <div style={{ marginTop: 28 }} />}
                </div>
              ))}
              <div className="divider" />
              <div className="submit-row">
                <div className="form-meta">* Required fields</div>
                <button className="submit-btn" onClick={handleSubmit}>SUBMIT BRIEF →</button>
              </div>
            </div>
            <div className="footer-brand">Powered by AI Competitive Intelligence Service</div>
          </div>
        ) : (
          <div className="confirm-wrapper">
            <div className="confirm-header">
              <div className="confirm-icon">✓</div>
              <h1 className="confirm-title">Brief <span>Received.</span></h1>
              <p className="confirm-sub">Thank you — your brief has been received. Expect your report within the agreed timeframe.</p>
            </div>
            <div className="summary-card">
              <div className="summary-heading">Submission Summary</div>
              {FIELDS.map(field => (
                <div className="summary-row" key={field.id}>
                  <div className="summary-key">{LABELS[field.id]}</div>
                  <div className={`summary-val${!values[field.id]?.trim() ? " empty" : ""}`}>{values[field.id]?.trim() || "—"}</div>
                </div>
              ))}
            </div>
            <div className="actions-row">
              <button className={`copy-btn${copied ? " copied" : ""}`} onClick={handleCopy}>{copied ? "✓ Copied!" : "⎘ Copy Your Answers"}</button>
              <button className="new-btn" onClick={() => { setValues({ companyName:"",websiteUrl:"",description:"",industry:"",targetCustomer:"",competitors:"",purpose:"",region:"" }); setErrors({}); setSubmitted(false); }}>← New Brief</button>
            </div>
            <div className="footer-brand" style={{ marginTop: 32, textAlign: "left" }}>Powered by AI Competitive Intelligence Service</div>
          </div>
        )}
      </div>
    </>
  );
}
