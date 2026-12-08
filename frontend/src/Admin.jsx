import { useCallback, useEffect, useState } from "react";

const BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://amoskatana.pythonanywhere.com" : "");
const tok = () => sessionStorage.getItem("adm_token");
async function call(path, method = "GET", body) {
  const r = await fetch(`${BASE}/api/admin/${path}`, { method, headers: { "Content-Type": "application/json", Authorization: `Token ${tok()}` }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { sessionStorage.removeItem("adm_token"); location.reload(); }
  if (!r.ok) { const e = await r.json().catch(() => ({})); const f = Object.entries(e)[0]; throw new Error(f ? `${f[0] === "detail" ? "" : f[0] + ": "}${[].concat(f[1])[0]}` : "Request failed"); }
  return r.status === 204 ? null : r.json();
}
const fmt = (d) => (d ? new Date(d).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" }) : "");
function csv(name, head, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[head, ...rows].map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" }));
  a.download = name + ".csv"; a.click();
}
const btn = "btn !min-h-[40px] px-4 text-sm";

/* ---------- login ---------- */
function Login({ onDone }) {
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch(`${BASE}/api/admin/login/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await r.json(); if (!r.ok) throw new Error(d.detail || "Could not sign in. Try again in a minute.");
      sessionStorage.setItem("adm_token", d.token); onDone(d);
    } catch (x) { setErr(x.message); } setBusy(false);
  };
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-navy to-deep p-4">
      <form onSubmit={submit} className="w-full max-w-sm grid gap-4 rounded-3xl bg-white p-7 shadow-2xl">
        <div><h1 className="text-2xl font-extrabold text-navy">Campaign admin</h1><p className="text-sm text-slate-500">Authorised team only.</p></div>
        <label>Username<input name="username" autoComplete="username" required autoFocus /></label>
        <label>Password
          <span className="relative block">
            <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="!pr-12" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
              className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-navy active:scale-90">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {show ? <><path d="M3 3l18 18" /><path d="M10.6 6.1A9.8 9.8 0 0112 6c5 0 8.5 4.5 9.5 6a15 15 0 01-3.2 3.7M6.6 6.7A15.3 15.3 0 002.5 12c1 1.5 4.5 6 9.5 6 1.5 0 2.800-.4 4-.9" /><path d="M9.9 9.9a3 3 0 004.2 4.2" /></>
                  : <><path d="M2.5 12C3.500 10.500 7 6 12 6s8.500 4.500 9.500 6c-1 1.500-4.500 6-9.500 6S3.500 13.500 2.500 12z" /><circle cx="12" cy="12" r="3" /></>}
              </svg>
            </button>
          </span>
        </label>
        {err && <div className="ok !bg-red-700" role="alert">{err}</div>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <a href="/" className="text-center text-sm font-bold text-brand hover:underline">← Back to the campaign site</a>
      </form>
    </div>
  );
}

function ChangePassword({ onChanged, onLogout }) {
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    const form = e.currentTarget, values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const d = await call("password/", "POST", values);
      sessionStorage.setItem("adm_token", d.token);
      form.reset();
      onChanged(d);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-navy to-deep p-4">
      <form onSubmit={submit} className="w-full max-w-md grid gap-4 rounded-3xl bg-white p-7 shadow-2xl">
        <div><p className="text-sm font-bold uppercase tracking-wide text-accent">One more step</p><h1 className="mt-1 text-2xl font-extrabold text-navy">Change your password</h1>
          <p className="mt-2 text-sm text-slate-600">Your administrator provided a temporary password. Choose a new password before continuing.</p></div>
        <label>Temporary password<input name="current_password" type="password" autoComplete="current-password" required autoFocus /></label>
        <label>New password<input name="new_password" type="password" autoComplete="new-password" minLength="8" required /></label>
        <label>Confirm new password<input name="confirm_password" type="password" autoComplete="new-password" minLength="8" required /></label>
        {err && <div className="ok !bg-red-700" role="alert">{err}</div>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Updating…" : "Set new password"}</button>
        <button type="button" onClick={onLogout} className="text-sm font-bold text-slate-500 hover:text-navy">Sign out</button>
      </form>
    </div>
  );
}

function AdminUsers() {
  const [admins, setAdmins] = useState(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [created, setCreated] = useState("");
  const load = useCallback(() => call("users/").then(setAdmins).catch((x) => setErr(x.message)), []);
  useEffect(() => { load(); }, [load]);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(""); setCreated("");
    const form = e.currentTarget, values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const d = await call("users/", "POST", values);
      setCreated(`Admin account “${d.username}” created. They must change this temporary password at first sign-in.`);
      form.reset();
      await load();
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <div className="grid gap-6">
      <div><h1 className="text-2xl font-extrabold text-navy">Admin accounts</h1>
        <p className="mt-1 text-sm text-slate-600">Create staff accounts for the campaign dashboard. New admins must replace their temporary password before using it.</p></div>
      <form onSubmit={submit} className="grid gap-4 rounded-2xl bg-white p-5 shadow-card sm:grid-cols-2">
        <label>Username<input name="username" autoComplete="off" maxLength="150" required /></label>
        <label>Temporary password<input name="default_password" type="password" autoComplete="new-password" minLength="8" required /></label>
        {err && <div className="ok !bg-red-700 sm:col-span-2" role="alert">{err}</div>}
        {created && <div className="ok sm:col-span-2" role="status">{created}</div>}
        <div className="sm:col-span-2"><button className="btn btn-primary" disabled={busy}>{busy ? "Creating…" : "Create admin"}</button></div>
      </form>
      <section className="overflow-x-auto rounded-2xl bg-white shadow-card">
        <h2 className="px-5 py-4 font-extrabold text-navy">Existing admins</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Username</th><th className="px-5 py-3">Password status</th></tr></thead>
          <tbody>{admins === null
            ? <tr><td colSpan="2" className="px-5 py-6 text-slate-500">Loading…</td></tr>
            : admins.length === 0
              ? <tr><td colSpan="2" className="px-5 py-6 text-slate-500">No admin accounts yet.</td></tr>
              : admins.map((admin) => <tr key={admin.username} className="border-t border-slate-100">
                <td className="px-5 py-3 font-semibold">{admin.username}</td>
                <td className="px-5 py-3">{admin.must_change_password ? "Temporary password — change required" : "Set"}</td>
              </tr>)}
          </tbody>
        </table>
      </section>
    </div>
  );
}

/* ---------- overview ---------- */
function Overview() {
  const [s, setS] = useState(null), [e, setE] = useState("");
  useEffect(() => { call("stats/").then(setS).catch((x) => setE(x.message)); }, []);
  if (e) return <div className="ok !bg-red-700">{e}</div>;
  if (!s) return <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />)}</div>;
  const max = Math.max(1, ...s.by_station.map((x) => x.n));
  const cards = [["Supporters", s.supporters], ["Volunteers", s.volunteers], ["Raised (KSh)", s.raised.toLocaleString()], ["Open feedback", s.feedback_open]];
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-extrabold text-navy">Overview</h1>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(([l, v]) => <div key={l} className="rounded-2xl bg-white p-5 shadow-card"><p className="text-sm font-semibold text-slate-500">{l}</p><p className="mt-1 text-4xl font-extrabold text-navy">{v}</p></div>)}
      </div>
      <div className="rounded-2xl bg-white p-5 shadow-card">
        <h2 className="font-extrabold text-navy mb-4">Supporters by polling station</h2>
        {s.by_station.length === 0 ? <p className="text-slate-500">No polling stations yet. Add a ward, then a polling station.</p> :
          <ul className="grid gap-3">{s.by_station.map((x, i) => (
            <li key={i}><div className="flex justify-between text-sm"><span className="font-semibold">{x.name} <span className="text-slate-500 font-normal">· {x.ward__name}</span></span><b>{x.n}</b></div>
              <div className="mt-1 h-2.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${(x.n / max) * 100}%` }} /></div></li>))}</ul>}
      </div>
    </div>
  );
}

/* ---------- generic table + form ---------- */
function Resource({ path, title, cols, fields = [], create = true, edit = true, del = true, rowExtra, hint }) {
  const [rows, setRows] = useState(null), [q, setQ] = useState(""), [form, setForm] = useState(null), [err, setErr] = useState(""), [opts, setOpts] = useState({}), [busy, setBusy] = useState(false);
  const load = useCallback(() => call(path + "/").then(setRows).catch((x) => setErr(x.message)), [path]);
  useEffect(() => {
    setRows(null); setForm(null); setErr(""); setQ(""); load();
    fields.filter((f) => f.type === "select" && f.src).forEach((f) => call(f.src + "/").then((d) => setOpts((o) => ({ ...o, [f.k]: d }))));
  }, [path]); // eslint-disable-line
  const set = (k, v) => setForm((f) => { const n = { ...f, [k]: v }; fields.forEach((x) => x.by && x.by[0] === k && (n[x.k] = "")); return n; });
  const optsFor = (f) => (f.choices ? f.choices.map(([id, label]) => ({ id, label })) : opts[f.k] || []).filter((o) => !f.by || !form[f.by[0]] || String(o[f.by[1]]) === String(form[f.by[0]]));
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    const body = {}; fields.forEach((f) => { const v = form[f.k]; body[f.k] = f.type === "checkbox" ? !!v : f.type === "select" ? v || null : f.type === "number" ? (f.opt && (v === "" || v == null) ? null : Number(v || 0)) : v ?? ""; });
    try { form.id ? await call(`${path}/${form.id}/`, "PATCH", body) : await call(`${path}/`, "POST", body); setForm(null); load(); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const remove = async (o) => { if (!confirm("Delete this record? This cannot be undone.")) return; try { await call(`${path}/${o.id}/`, "DELETE"); load(); } catch (x) { setErr(x.message); } };
  const shown = (rows || []).filter((o) => !q || JSON.stringify(Object.values(o)).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h1 className="text-2xl font-extrabold text-navy mr-auto">{title}{rows && <span className="ml-2 text-base font-semibold text-slate-400">{rows.length}</span>}</h1>
        <input aria-label="Search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="!w-44 !min-h-[40px]" />
        {rows?.length > 0 && <button className={btn + " border-2 border-navy text-navy"} onClick={() => csv(path, cols.map((c) => c.h), shown.map((o) => cols.map((c) => (c.t || c.r)(o))))}>Export CSV</button>}
        {create && <button className={btn + " btn-primary"} onClick={() => { setErr(""); setForm({}); }}>+ Add</button>}
      </div>
      {hint && <p className="mb-3 rounded-xl bg-sky px-4 py-2.5 text-sm text-slate-700">{hint}</p>}
      {err && <div className="ok !bg-red-700 mb-3" role="alert">{err}</div>}
      {form && (
        <form onSubmit={save} className="mb-5 grid gap-4 rounded-2xl bg-white p-5 shadow-card sm:grid-cols-2">
          {fields.map((f) => f.type === "checkbox" ? (
            <label key={f.k} className="ck sm:col-span-2 !text-sm !text-slate-800"><input type="checkbox" checked={!!form[f.k]} onChange={(e) => set(f.k, e.target.checked)} /><span>{f.label}</span></label>
          ) : (
            <label key={f.k} className={f.type === "textarea" ? "sm:col-span-2" : ""}>{f.label}{f.opt ? <span className="font-normal text-slate-400"> (optional)</span> : ""}
              {f.type === "select" ? (
                <select value={form[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} required={!f.opt}>
                  <option value="">Select…</option>{optsFor(f).map((o) => <option key={o.id} value={o.id}>{f.show ? f.show(o) : o.label}</option>)}
                </select>
              ) : f.type === "textarea" ? <textarea rows="5" value={form[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} />
                : <input type={f.type === "number" ? "number" : "text"} value={form[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} required={!f.opt && f.type !== "number"} />}
            </label>))}
          <div className="flex gap-3 sm:col-span-2">
            <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : form.id ? "Save changes" : "Add"}</button>
            <button type="button" className="btn border-2 border-slate-300 text-slate-700" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>)}
      <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{cols.map((c) => <th key={c.h} className="px-4 py-3 font-semibold whitespace-nowrap">{c.h}</th>)}<th /></tr></thead>
          <tbody>
            {rows === null ? [0, 1, 2, 3].map((i) => <tr key={i}><td colSpan={cols.length + 1} className="p-3"><div className="h-6 animate-pulse rounded bg-slate-100" /></td></tr>)
              : shown.length === 0 ? <tr><td colSpan={cols.length + 1} className="px-4 py-10 text-center text-slate-500">{q ? "Nothing matches your search." : create ? "Nothing here yet. Press “+ Add” to start." : "Nothing here yet."}</td></tr>
              : shown.map((o) => (
                <tr key={o.id} className="border-t border-slate-100 hover:bg-sky/60">
                  {cols.map((c) => <td key={c.h} className="px-4 py-3 align-top">{c.r(o)}</td>)}
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    {rowExtra?.(o, load, setErr)}
                    {edit && <button className="mr-3 font-bold text-brand" onClick={() => { setErr(""); setForm({ ...o }); }}>Edit</button>}
                    {del && <button className="font-bold text-red-600" onClick={() => remove(o)}>Delete</button>}
                  </td>
                </tr>))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const T = (k) => ({ h: k[0].toUpperCase() + k.slice(1), r: (o) => o[k] });
const VIEWS = {
  overview: { label: "Overview", el: () => <Overview /> },
  admins: { label: "Admin accounts", el: () => <AdminUsers /> },
  supporters: { label: "Supporters", el: () => (
    <Resource path="supporters" title="Supporters" hint="Only record people who agreed to be contacted. Consent is required and the time is stored automatically. National ID numbers are deliberately not stored."
      cols={[T("name"), T("phone"), { h: "Ward", r: (o) => o.ward }, { h: "Polling station", r: (o) => o.station_name }, { h: "Village", r: (o) => o.village_name }, { h: "Homestead", r: (o) => o.homestead_name }, { h: "Born", r: (o) => o.year_of_birth || "" }, { h: "Consent given", r: (o) => fmt(o.consent_at) }]}
      fields={[{ k: "name", label: "Full name" }, { k: "phone", label: "Phone (07XX…)" }, { k: "year_of_birth", label: "Year of birth", type: "number", opt: true },
        { k: "station", label: "Polling station", type: "select", src: "stations", show: (o) => `${o.name} (${o.ward_name})` },
        { k: "village", label: "Village", type: "select", src: "villages", opt: true, by: ["station", "station"], show: (o) => o.name },
        { k: "homestead", label: "Homestead", type: "select", src: "homesteads", opt: true, by: ["village", "village"], show: (o) => o.name },
        { k: "consent_source", label: "Where consent was given", opt: true },
        { k: "consent_given", label: "This person agreed to be recorded and contacted by the campaign (required)", type: "checkbox" }]} />) },
  wards: { label: "Wards", el: () => <Resource path="wards" title="Wards" cols={[T("name")]} fields={[{ k: "name", label: "Ward name" }]} /> },
  stations: { label: "Polling stations", el: () => (
    <Resource path="stations" title="Polling stations" cols={[{ h: "Ward", r: (o) => o.ward_name }, T("name"), T("code")]}
      fields={[{ k: "ward", label: "Ward", type: "select", src: "wards", show: (o) => o.name }, { k: "name", label: "Polling station" }, { k: "code", label: "Code", opt: true }]} />) },
  villages: { label: "Villages", el: () => (
    <Resource path="villages" title="Villages" cols={[{ h: "Polling station", r: (o) => o.station_name }, T("name")]}
      fields={[{ k: "station", label: "Polling station", type: "select", src: "stations", show: (o) => `${o.name} (${o.ward_name})` }, { k: "name", label: "Village name" }]} />) },
  homesteads: { label: "Homesteads", el: () => (
    <Resource path="homesteads" title="Homesteads" cols={[{ h: "Village", r: (o) => o.village_name }, T("name")]}
      fields={[{ k: "village", label: "Village", type: "select", src: "villages", show: (o) => o.name }, { k: "name", label: "Homestead" }]} />) },
  volunteers: { label: "Volunteers", el: () => (
    <Resource path="volunteers" title="Volunteers" create={false} edit={false}
      cols={[T("name"), T("phone"), T("ward"), { h: "Role", r: (o) => o.role }, { h: "Signed up", r: (o) => fmt(o.created) }]} />) },
  donations: { label: "Donations", el: () => (
    <Resource path="donations" title="Donations" create={false} edit={false} del={false}
      cols={[T("phone"), { h: "KSh", r: (o) => o.amount.toLocaleString() }, { h: "Status", r: (o) => <span className={"rounded-full px-2.5 py-0.5 text-xs font-bold " + (o.status === "paid" ? "bg-green-100 text-green-800" : o.status === "failed" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800")}>{o.status}</span>, t: (o) => o.status }, { h: "M-Pesa receipt", r: (o) => o.receipt }, { h: "Date", r: (o) => fmt(o.created) }]} />) },
  feedback: { label: "Feedback", el: () => (
    <Resource path="feedback" title="Feedback" create={false} edit={false}
      cols={[{ h: "Message", r: (o) => <p className="max-w-md whitespace-pre-wrap">{o.message}</p>, t: (o) => o.message }, T("contact"), { h: "Received", r: (o) => fmt(o.created) }, { h: "Handled", r: (o) => (o.handled ? "Yes" : "No") }]}
      rowExtra={(o, load, setErr) => <button className="mr-3 font-bold text-brand" onClick={() => call(`feedback/${o.id}/`, "PATCH", { handled: !o.handled }).then(load).catch((x) => setErr(x.message))}>{o.handled ? "Reopen" : "Mark handled"}</button>} />) },
  pillars: { label: "Pillars", el: () => (
    <Resource path="pillars" title="Manifesto pillars" hint="The five pillars, in order: 1 Restoring Power Back to the People, 2 Economic Transformation, 3 Right to a Dignified Life & Basic Amenities, 4 Quality Education & Skills Development, 5 Healthcare for All. Separate paragraphs with a blank line."
      cols={[{ h: "Order", r: (o) => o.order }, T("title"), T("summary")]}
      fields={[{ k: "title", label: "Title" }, { k: "summary", label: "One-line summary" }, { k: "body", label: "Full text", type: "textarea", opt: true }, { k: "order", label: "Order (1 = first)", type: "number" }]} />) },
  media: { label: "Media", el: () => (
    <Resource path="media" title="Media" hint="Paste a YouTube link (any form) for videos. Tick “Show on home page” for up to three featured items; everything else lives in the Media Corner."
      cols={[T("title"), { h: "Type", r: (o) => o.kind }, { h: "Featured", r: (o) => (o.featured ? "Yes" : "") , t: (o) => (o.featured ? "yes" : "") }, T("url")]}
      fields={[{ k: "title", label: "Title" },
        { k: "kind", label: "Type", type: "select", choices: [["video", "Campaign video"], ["documentary", "Documentary"], ["speech", "Public address / speech"], ["interview", "Interview"], ["community", "Community engagement"], ["photo", "Photograph"], ["press", "Press release"], ["blog", "Blog"]] },
        { k: "url", label: "Link (YouTube, image or page)" }, { k: "thumb_url", label: "Thumbnail image link", opt: true },
        { k: "featured", label: "Show on home page", type: "checkbox" }]} />) },
  news: { label: "News", el: () => (
    <Resource path="news" title="News & updates" hint="Separate paragraphs with a blank line. The newest three show on the home page."
      cols={[T("title"), { h: "Published", r: (o) => fmt(o.published) }]}
      fields={[{ k: "title", label: "Headline" }, { k: "body", label: "Story", type: "textarea" }]} />) },
  story: { label: "My Story", el: () => (
    <Resource path="story" title="My Story chapters" hint="Each chapter is a collapsible block on the site. Suggested: childhood and upbringing, education, profession, community involvement, political journey, why public office."
      cols={[{ h: "Order", r: (o) => o.order }, T("title")]}
      fields={[{ k: "title", label: "Chapter title" }, { k: "body", label: "Text", type: "textarea", opt: true }, { k: "order", label: "Order (1 = first)", type: "number" }]} />) },
  plan: { label: "My Plan", el: () => (
    <Resource path="plan" title="My Plan for Magarini" hint="Practical steps beyond election day: your role as MP, working with county and national government, timelines and partnerships, how progress is reported."
      cols={[{ h: "Order", r: (o) => o.order }, T("title")]}
      fields={[{ k: "title", label: "Step title" }, { k: "body", label: "Details", type: "textarea", opt: true }, { k: "order", label: "Order (1 = first)", type: "number" }]} />) },
};

export default function Admin() {
  const [token, setToken] = useState(tok()), [mustChange, setMustChange] = useState(false), [isSuperuser, setIsSuperuser] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(!!tok());
  const [sessionError, setSessionError] = useState(""), [sessionAttempt, setSessionAttempt] = useState(0);
  const [view, setView] = useState(location.hash.slice(1) in VIEWS ? location.hash.slice(1) : "overview");
  useEffect(() => { document.title = "Campaign admin"; const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); }, []);
  useEffect(() => { history.replaceState(null, "", "#" + view); }, [view]);
  useEffect(() => {
    if (!token) { setSessionLoading(false); return; }
    let active = true;
    call("session/").then((d) => {
      if (!active) return;
      setMustChange(d.must_change_password); setIsSuperuser(d.is_superuser); setSessionError(""); setSessionLoading(false);
    }).catch((x) => { if (active) { setSessionError(x.message); setSessionLoading(false); } });
    return () => { active = false; };
  }, [token, sessionAttempt]);
  const onLogin = (d) => {
    setToken(d.token); setMustChange(d.must_change_password); setIsSuperuser(d.is_superuser); setSessionError(""); setSessionLoading(false);
  };
  const out = async () => { try { await call("logout/", "POST"); } catch { /* ignore */ } sessionStorage.removeItem("adm_token"); setToken(null); setMustChange(false); setIsSuperuser(false); };
  const changedPassword = (d) => { setToken(d.token); setMustChange(false); setSessionError(""); setSessionLoading(false); };
  if (!token) return <Login onDone={onLogin} />;
  if (sessionLoading) return <div className="min-h-screen grid place-items-center bg-slate-50 text-sm font-semibold text-slate-500">Checking admin access…</div>;
  if (sessionError) return <div className="min-h-screen grid place-items-center bg-slate-50 p-4"><div className="grid max-w-md gap-4 rounded-2xl bg-white p-6 shadow-card">
    <p className="font-bold text-red-700" role="alert">Could not verify admin access: {sessionError}</p>
    <button className="btn btn-primary" onClick={() => { setSessionError(""); setSessionLoading(true); setSessionAttempt((n) => n + 1); }}>Try again</button>
    <button className="text-sm font-bold text-slate-500 hover:text-navy" onClick={out}>Sign out</button>
  </div></div>;
  if (mustChange) return <ChangePassword onChanged={changedPassword} onLogout={out} />;
  const keys = Object.keys(VIEWS).filter((key) => key !== "admins" || isSuperuser);
  const activeView = view === "admins" && !isSuperuser ? "overview" : view;
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-gradient-to-b from-navy to-deep text-white sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-white/10"><b className="text-lg font-extrabold">AMOS KATANA</b><p className="text-xs text-blue-200">Campaign admin</p></div>
        <nav className="flex-1 overflow-auto p-3 grid content-start gap-1" aria-label="Admin">
          {keys.map((k) => <button key={k} onClick={() => setView(k)} className={"rounded-xl px-4 py-2.5 text-left font-semibold transition " + (activeView === k ? "bg-white/15" : "hover:bg-white/10 text-blue-100")}>{VIEWS[k].label}</button>)}
        </nav>
        <div className="p-3 border-t border-white/10 grid gap-2"><a href="/" className="rounded-xl px-4 py-2 text-sm text-blue-200 hover:bg-white/10">View public site</a><button onClick={out} className="rounded-xl px-4 py-2 text-left text-sm font-bold text-gold hover:bg-white/10">Sign out</button></div>
      </aside>
      <div className="md:hidden sticky top-0 z-20 bg-navy text-white">
        <div className="flex items-center justify-between px-4 h-12"><b>Campaign admin</b><button onClick={out} className="text-sm font-bold text-gold">Sign out</button></div>
        <nav className="flex gap-1.5 overflow-x-auto px-3 pb-2.5" aria-label="Admin">{keys.map((k) => <button key={k} onClick={() => setView(k)} className={"shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold " + (activeView === k ? "bg-white text-navy" : "bg-white/10")}>{VIEWS[k].label}</button>)}</nav>
      </div>
      <main className="min-w-0 flex-1 p-4 md:p-8"><div key={activeView} className="rise mx-auto max-w-6xl">{VIEWS[activeView].el()}</div></main>
    </div>
  );
}
