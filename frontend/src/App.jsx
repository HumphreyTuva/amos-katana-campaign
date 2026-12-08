import { useEffect, useRef, useState } from "react";
import { get } from "./api";
import { PillarDialog, usePillars } from "./components/Pillars.jsx";
import { DonateForm, VolunteerForm, FeedbackForm } from "./components/Forms.jsx";
import Reveal from "./components/Reveal.jsx";
import { CONTACT, GIVE, SLOGANS, KINDS, CALL, STORY_FALLBACK, PLAN_FALLBACK } from "./config.js";
import heroWide from "./assets/hero-wide.png";
import heroTall from "./assets/hero-tall.png";
import road from "./assets/road.jpg";
import school from "./assets/school.jpg";
import clinic from "./assets/clinic.jpg";
import market from "./assets/market.jpg";
import story from "./assets/story.jpg";
import logo from "./assets/logo-mark.png";

const T = { en: { donate: "Donate Now", support: "Support the Campaign", vol: "Volunteer" }, sw: { donate: "Changia Sasa", support: "Changia Kampeni", vol: "Jitolee" } };
const NAV = [["top", "Home"], ["agenda", "My Agenda"], ["story", "My Story"], ["plan", "My Plan"], ["media", "Media"], ["news", "News"], ["donate", "Volunteer", "vol"], ["contact", "Contact"]];
const PILLAR_IMG = [{ src: story, pos: "50% 16%" }, { src: market, zoom: true }, { src: road }, { src: school }, { src: clinic }];
const ICONS = ["M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z", "M3 17l6-6 4 4 8-8M15 7h6v6", "M3 11l9-8 9 8v9H3z", "M3 8l9-4 9 4-9 4-9-4zM7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5", "M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"];
const paras = (t = "") => t.split("\n\n").map((x, i) => <p key={i}>{x}</p>);
const day = (d) => new Date(d).toLocaleDateString("en-KE", { dateStyle: "medium" });
const ytId = (u = "") => (u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
const thumbOf = (m) => m.thumb_url || (ytId(m.url) ? `https://img.youtube.com/vi/${ytId(m.url)}/hqdefault.jpg` : m.kind === "photo" ? m.url : "");
function useList(path) { const [d, setD] = useState(null); useEffect(() => { get(path).then(setD).catch(() => setD([])); }, [path]); return d; }

// Tap the logo 3 times quickly to open the team admin login (a shortcut, not a security measure)
function useTripleTap() {
  const t = useRef({ n: 0, last: 0 });
  return (e) => {
    const now = Date.now(); t.current.n = now - t.current.last < 700 ? t.current.n + 1 : 1; t.current.last = now;
    if (t.current.n >= 3) { t.current.n = 0; e.preventDefault(); location.assign("/manage"); }
  };
}
const Ic = ({ d, c = "w-6 h-6" }) => <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const H2 = ({ children, sub, center, light }) => (
  <Reveal><div className={center ? "text-center mb-8" : "mb-6"}>
    <h2 className={"text-3xl md:text-4xl font-extrabold " + (light ? "text-white" : "text-navy")}>{children}</h2>
    {sub && <p className={"mt-2 max-w-2xl " + (center ? "mx-auto " : "") + (light ? "text-blue-100" : "text-slate-600")}>{sub}</p>}
  </div></Reveal>
);

function Header({ lang, setLang, t }) {
  const [open, setOpen] = useState(false), [cur, setCur] = useState("top"), [prog, setProg] = useState(0), triple = useTripleTap();
  useEffect(() => {
    const f = () => {
      let c = "top"; NAV.forEach(([id]) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.4) c = id; }); if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) c = NAV[NAV.length - 1][0];
      setCur(c);
      const h = document.documentElement.scrollHeight - innerHeight; setProg(h > 0 ? scrollY / h : 0);
    };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [open]);
  const go = (e, id, tab) => { // unlock scroll first, then glide to the section
    e.preventDefault(); setOpen(false); document.body.style.overflow = "";
    if (tab) window.dispatchEvent(new CustomEvent("act-tab", { detail: tab }));
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
  };
  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="hidden md:flex items-center justify-between bg-navy text-white text-sm px-6 py-2">
          <span className="flex items-center gap-2"><Ic d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" c="w-4 h-4" /> Magarini Constituency, Kilifi County</span>
          <em className="font-semibold">Kijana Mpaka Bunge · Pamoja Tujenge Magarini</em>
          <a href="#donate" className="btn btn-light shine !min-h-0 py-1.5 text-sm">{t.donate}</a>
        </div>
        <div className="max-w-6xl mx-auto flex items-center gap-4 px-4 h-16">
          <a href="#top" onClick={triple} className="flex items-center gap-2 mr-auto select-none touch-manipulation" aria-label="Amos Katana, back to top">
            <img src={logo} alt="" className="h-11 w-auto" />
            <span className="leading-none"><b className="block text-lg font-extrabold text-navy">AMOS KATANA</b><small className="font-bold text-accent text-xs">MP MAGARINI 2027</small></span>
          </a>
          <nav className="hidden lg:flex gap-5" aria-label="Main">
            {NAV.map(([id, l, tab]) => <a key={id} href={"#" + (tab ? "volunteer" : id)} className={"py-1 text-[15px] font-semibold border-b-2 transition-colors " + (cur === id ? "border-accent text-navy" : "border-transparent text-slate-700 hover:text-navy hover:border-slate-300")}>{l}</a>)}
          </nav>
          <button onClick={() => setLang(lang === "en" ? "sw" : "en")} className="hidden lg:block h-9 px-3 rounded-full border border-slate-300 text-xs font-bold" aria-label="Switch language">{lang === "en" ? "SW" : "EN"}</button>
          <button className="lg:hidden grid place-items-center h-11 w-11 rounded-xl text-navy active:scale-90 transition" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          </button>
        </div>
        <div className="h-[3px] origin-left bg-accent" style={{ transform: `scaleX(${prog})` }} />
      </header>
      {/* mobile-only sidebar */}
      <div className={"lg:hidden fixed inset-0 z-50 " + (open ? "" : "pointer-events-none")} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={"absolute inset-0 bg-black/55 backdrop-blur-sm transition-opacity duration-300 " + (open ? "opacity-100" : "opacity-0")} />
        <aside role="dialog" aria-modal="true" aria-label="Menu" className={"absolute left-0 top-0 h-full w-[84%] max-w-xs flex flex-col bg-gradient-to-b from-navy to-deep text-white shadow-2xl transition-transform duration-300 ease-out " + (open ? "translate-x-0" : "-translate-x-full")} style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
          <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
            <span className="flex items-center gap-2"><img src={logo} alt="" className="h-9 w-auto" /><b className="font-extrabold">AMOS KATANA</b></span>
            <button onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="grid place-items-center h-10 w-10 rounded-full bg-white/10 text-xl active:scale-90 transition" aria-label="Close menu">×</button>
          </div>
          <nav className="flex-1 overflow-auto px-3 py-4" aria-label="Mobile">
            {NAV.map(([id, l, tab], i) => (
              <a key={id} href={"#" + (tab ? "volunteer" : id)} tabIndex={open ? 0 : -1} onClick={(e) => go(e, id, tab)}
                style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }}
                className={"flex items-center gap-3 rounded-xl px-4 py-3.5 text-lg font-bold transition duration-300 " + (open ? "opacity-100 translate-x-0 " : "opacity-0 -translate-x-4 ") + (cur === id ? "bg-white/15" : "hover:bg-white/10")}>
                <span className={"h-2 w-2 rounded-full " + (cur === id ? "bg-white" : "bg-white/30")} />{l}
              </a>))}
          </nav>
          <div className="p-5 grid gap-3 border-t border-white/10">
            <a href="#donate" tabIndex={open ? 0 : -1} onClick={(e) => go(e, "donate", "donate")} className="btn btn-light shine">♥ {t.donate}</a>
            <button onClick={() => setLang(lang === "en" ? "sw" : "en")} tabIndex={open ? 0 : -1} className="btn btn-line">{lang === "en" ? "Kiswahili" : "English"}</button>
          </div>
        </aside>
      </div>
    </>
  );
}


// A tap-to-reveal block: keeps long sections short until the visitor asks for them
function Disclosure({ label, children, center }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className={center ? "flex justify-center" : ""}>
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="btn btn-line !border-navy !text-navy hover:!bg-sky !bg-white shadow-sm justify-between gap-4 w-full sm:w-auto">
          {label}<span className={"text-2xl leading-none text-accent transition-transform duration-300 " + (open ? "rotate-45" : "")}>+</span>
        </button>
      </div>
      <div className={"grid transition-[grid-template-rows] duration-500 ease-out " + (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="min-h-0 overflow-hidden" style={{ visibility: open ? "visible" : "hidden", transition: "visibility 0s " + (open ? "0s" : ".5s") }}><div className="pt-5">{children}</div></div>
      </div>
    </div>
  );
}

function Hero({ t }) {
  return (
    <section id="top" className="relative isolate overflow-hidden md:min-h-[640px] md:flex md:items-center text-white md:text-navy bg-[#002c95] md:bg-transparent">
      <div className="relative h-[470px] md:absolute md:inset-0 md:-z-10 md:h-auto">
        <picture>
          <source media="(min-width:768px)" srcSet={heroWide} />
          <img src={heroTall} alt="Amos Katana, candidate for MP Magarini" fetchpriority="high" className="kb h-full w-full object-cover object-[50%_0%] md:object-[75%_30%]" />
        </picture>
        <div className="md:hidden absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#002c95] to-transparent" />
      </div>
      <div className="max-w-6xl mx-auto w-full px-5 pt-1 pb-24 md:py-24 relative">
        <div className="md:max-w-xl">
          <span className="rise inline-block rounded-full bg-white/90 px-4 py-1 text-sm font-extrabold uppercase tracking-wide text-navy" style={{ "--d": 0 }}>{SLOGANS[0]}</span>
          <h1 className="rise mt-3 text-4xl sm:text-5xl md:text-5xl lg:text-[3.2rem] font-extrabold italic leading-[1.05] tracking-tight md:[text-shadow:0_1px_10px_rgba(255,255,255,.65)]" style={{ "--d": 1 }}>
            Building an Empowered & Dignified Magarini
          </h1>
          <p className="rise mt-3 inline-block rounded-full text-2xl md:text-3xl font-extrabold italic text-gold md:bg-navy md:px-5 md:py-1" style={{ "--d": 2 }}>{SLOGANS[2]}</p>
          <div><a href="#donate" className="rise btn shine mt-6 bg-white text-navy shadow-lg md:bg-navy md:text-white md:hover:bg-brand" style={{ "--d": 3 }}>♥ {t.support}</a></div>
        </div>
      </div>
    </section>
  );
}

function Agenda({ pillars, open }) {
  return (
    <section id="agenda" className="max-w-6xl mx-auto px-4 py-16">
      <H2 center sub={<>Our agenda is to build an <b className="text-navy">Empowered & Dignified Magarini</b>, through five priority pillars.</>}>My Agenda</H2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-5">
        {pillars.slice(0, 5).map((p, i) => { const im = PILLAR_IMG[i] || PILLAR_IMG[2]; return (
          <Reveal key={p.id || i} delay={i * 100} className={"h-full " + (i < 3 ? "lg:col-span-2" : "lg:col-span-3") + (i === 4 ? " sm:col-span-2" : "")}>
            <button onClick={() => open(p)} className="lift w-full h-full text-left bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 flex flex-col">
              <div className="relative h-44 shrink-0">
                <div className="h-full w-full overflow-hidden"><img src={im.src} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: im.pos, ...(im.zoom && { transform: "scale(1.9)", transformOrigin: "8% 62%" }) }} /></div>
                <span className="absolute left-1/2 -bottom-6 -translate-x-1/2 grid place-items-center h-12 w-12 rounded-full bg-navy text-white ring-4 ring-white"><Ic d={ICONS[i % 5]} /></span>
              </div>
              <div className="px-5 pt-9 pb-5 text-center flex-1 flex flex-col">
                <small className="font-extrabold uppercase tracking-wider text-accent">Pillar {i + 1}</small>
                <h3 className="mt-1 text-lg font-extrabold text-navy leading-snug">{p.title}</h3>
                {p.summary && <p className="text-sm text-slate-600 mt-1">{p.summary}</p>}
                <b className="mt-auto pt-3 text-sm text-brand">Read more →</b>
              </div>
            </button>
          </Reveal>); })}
      </div>
    </section>
  );
}

function Call({ open }) {
  return (
    <section id="call" className="bg-navy text-white">
      <div className="max-w-6xl mx-auto px-5 py-16 grid md:grid-cols-2 gap-10 items-center">
        <Reveal from="left"><div>
          <h2 className="text-3xl md:text-4xl font-extrabold">{CALL.title}</h2>
          {CALL.lead.map((x) => <p key={x} className="mt-4 text-lg text-blue-100">{x}</p>)}
          <blockquote className="mt-5 border-l-4 border-white/70 pl-4 text-xl font-extrabold leading-snug">{CALL.quote}</blockquote>
          <p className="mt-5 font-bold italic text-gold">{CALL.closing}</p>
          <button onClick={() => open({ title: CALL.title, body: CALL.more })} className="btn btn-line mt-6">Read more</button>
        </div></Reveal>
        <Reveal from="right" delay={150}><img src={story} alt="Amos Katana at a community event" loading="lazy" className="rounded-3xl shadow-2xl w-full aspect-[4/3] object-cover object-[50%_22%]" /></Reveal>
      </div>
    </section>
  );
}

function Story() {
  const api = useList("story/"), items = api && api.length ? api : STORY_FALLBACK;
  return (
    <section id="story" className="max-w-3xl mx-auto px-4 py-14 text-center">
      <H2 center>My Story</H2>
      <Reveal><Disclosure center label="Who is Amos Katana?">
        <div className="grid gap-3 text-left">
          {items.map((c, i) => (
            <details key={c.id || i} className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 min-h-[56px] font-extrabold text-navy [&::-webkit-details-marker]:hidden">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm text-white">{i + 1}</span>{c.title}
                <span className="ml-auto text-2xl text-accent transition group-open:rotate-45">+</span>
              </summary>
              <div className="px-5 pb-5 text-slate-600 space-y-3">{c.body ? paras(c.body) : <p>This part of my story will be shared here soon.</p>}</div>
            </details>))}
        </div>
      </Disclosure></Reveal>
    </section>
  );
}

function Plan({ open }) {
  const api = useList("plan/"), items = api && api.length ? api : PLAN_FALLBACK;
  return (
    <section id="plan" className="bg-sky">
      <div className="max-w-6xl mx-auto px-4 py-14">
        <H2 center sub="Practical steps towards the change we want, beyond election day.">My Plan for Magarini</H2>
        <Reveal><Disclosure center label="See the plan">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((s, i) => (
              <div key={s.id || i} className="lift h-full rounded-2xl bg-white p-6 shadow-card border-t-4 border-brand flex flex-col">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-navy font-extrabold text-white">{i + 1}</span>
                <h3 className="mt-3 text-lg font-extrabold text-navy leading-snug">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 line-clamp-3">{s.body ? s.body.replace(/\n\n/g, " ") : "Details will be shared here soon."}</p>
                {s.body && <button onClick={() => open(s)} className="mt-auto pt-3 text-left text-sm font-bold text-brand">Read more →</button>}
              </div>))}
          </div>
        </Disclosure></Reveal>
      </div>
    </section>
  );
}

function Corner({ show, title, onClose, children }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; show ? !d.open && d.showModal() : d.open && d.close(); }, [show]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} className="!max-w-5xl">
      <div className="dh"><h3>{title}</h3><button onClick={onClose} aria-label="Close">×</button></div>
      <div className="max-h-[72vh] overflow-auto p-5">{children}</div>
    </dialog>
  );
}

function MediaCard({ m, onOpen }) {
  const th = thumbOf(m), play = !!ytId(m.url);
  return (
    <button onClick={() => onOpen(m)} className="lift block w-full text-left">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-navy to-brand">
        {th && <img src={th} alt="" loading="lazy" className="h-full w-full object-cover" />}
        {play && <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-white shadow-lg"><Ic d="M8 5l11 7-11 7z" /></span></span>}
        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-navy">{KINDS[m.kind] || m.kind}</span>
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-800">{m.title}</p>
    </button>
  );
}

function Media({ setDlg }) {
  const all = useList("media/"), [corner, setCorner] = useState(false), [kind, setKind] = useState("all");
  const feat = all ? (all.filter((m) => m.featured).length ? all.filter((m) => m.featured) : all).slice(0, 3) : [];
  const onOpen = (m) => {
    const id = ytId(m.url);
    if (id) setDlg({ title: m.title, node: <div className="aspect-video"><iframe className="h-full w-full rounded-xl" src={`https://www.youtube.com/embed/${id}?autoplay=1`} title={m.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div> });
    else if (m.kind === "photo") setDlg({ title: m.title, node: <img src={m.url} alt={m.title} className="w-full rounded-xl" /> });
    else window.open(m.url, "_blank", "noopener");
  };
  const kinds = [...new Set((all || []).map((m) => m.kind))], shown = (all || []).filter((m) => kind === "all" || m.kind === kind);
  return (
    <section id="media" className="max-w-6xl mx-auto px-4 py-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <H2 sub="Videos, speeches, interviews, photographs, press releases and blogs.">Media</H2>
        <button onClick={() => setCorner(true)} className="btn btn-line !border-navy !text-navy hover:!bg-sky mb-6">Open the Media Corner{all?.length ? ` (${all.length})` : ""}</button>
      </div>
      {feat.length ? <div className="grid gap-5 sm:grid-cols-3">{feat.map((m) => <Reveal key={m.id}><MediaCard m={m} onOpen={onOpen} /></Reveal>)}</div>
        : <div className="grid gap-5 sm:grid-cols-3">{[["Campaign videos", road], ["Speeches & interviews", school], ["Photos & press", clinic]].map(([t, im]) => (
          <div key={t}><div className="relative aspect-video overflow-hidden rounded-xl bg-navy"><img src={im} alt="" loading="lazy" className="h-full w-full object-cover opacity-70" /><span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-navy">Coming soon</span></div><p className="mt-2 text-sm font-semibold">{t}</p></div>))}</div>}
      <Corner show={corner} title="Media Corner" onClose={() => setCorner(false)}>
        <div className="mb-4 flex flex-wrap gap-2">
          {["all", ...kinds].map((k) => <button key={k} onClick={() => setKind(k)} className={"rounded-full px-4 py-1.5 text-sm font-bold " + (kind === k ? "bg-navy text-white" : "bg-sky text-navy")}>{k === "all" ? "All" : KINDS[k]}</button>)}
        </div>
        {shown.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((m) => <MediaCard key={m.id} m={m} onOpen={onOpen} />)}</div> : <p className="py-8 text-center text-slate-500">Nothing here yet. New media will appear as it is published.</p>}
      </Corner>
    </section>
  );
}

function News({ setDlg }) {
  const all = useList("news/"), [corner, setCorner] = useState(false), latest = (all || []).slice(0, 3);
  const open = (n) => setDlg({ title: n.title, body: n.body });
  const Card = ({ n }) => (
    <button onClick={() => open(n)} className="lift h-full w-full rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm">
      <small className="font-bold text-accent">{day(n.published)}</small>
      <h3 className="mt-1 text-lg font-extrabold leading-snug text-navy">{n.title}</h3>
      <p className="mt-2 text-sm text-slate-600 line-clamp-3">{n.body.replace(/\n\n/g, " ")}</p>
      <b className="mt-3 inline-block text-sm text-brand">Read →</b>
    </button>
  );
  return (
    <section id="news" className="bg-sky">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <H2 sub="Announcements, campaign activities and progress on our commitments.">News &amp; Updates</H2>
          {all?.length > 3 && <button onClick={() => setCorner(true)} className="btn btn-line !border-navy !text-navy hover:!bg-white mb-6">All updates ({all.length})</button>}
        </div>
        {latest.length ? <div className="grid gap-5 md:grid-cols-3">{latest.map((n) => <Reveal key={n.id} className="h-full"><Card n={n} /></Reveal>)}</div>
          : <p className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm">News and campaign updates will appear here.</p>}
        <Corner show={corner} title="News & Updates" onClose={() => setCorner(false)}><div className="grid gap-4 md:grid-cols-2">{(all || []).map((n) => <Card key={n.id} n={n} />)}</div></Corner>
      </div>
    </section>
  );
}

function CopyBtn({ text }) {
  const [ok, setOk] = useState(false);
  return <button onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); })} className="ml-2 rounded-lg bg-sky px-2.5 py-1 text-xs font-bold text-navy">{ok ? "Copied" : "Copy"}</button>;
}
function Support() {
  const [tab, setTab] = useState("donate"), b = GIVE.bank;
  useEffect(() => { const h = (e) => setTab(e.detail); window.addEventListener("act-tab", h); return () => window.removeEventListener("act-tab", h); }, []);
  const ways = [
    ["M-Pesa prompt", "Use the form and we’ll send a payment request to your phone.", "M5 4h14v16H5zM9 17h6"],
    ["Buy Goods Till", GIVE.till ? <span>Buy Goods Till Number: <b className="text-lg text-white">{GIVE.till}</b><CopyBtn text={GIVE.till} /></span> : "Till number will be shared here soon.", "M4 7h16v12H4zM8 7V5h8v2"],
    ["Bank transfer", b.account ? <span><b className="text-navy">{b.name}</b> · A/C {b.account}{b.branch ? ` · ${b.branch}` : ""}<CopyBtn text={b.account} /></span> : "Bank details will be shared here soon.", "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"],
    ["Give in kind", "T-shirts and merchandise, caps, posters, transport and logistics (vehicles), fuel and more. Call or WhatsApp us to arrange.", "M20 12v8H4v-8M2 7h20v5H2zM12 7v13"],
  ];
  return (
    <section id="support" className="bg-gradient-to-br from-navy to-deep text-white">
      <div className="max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-[1.1fr_.9fr] gap-10 items-start">
        <div>
          <H2 light sub="Every contribution is recorded and summarised in public financial reports. Give money, or give what you have.">Support the Campaign</H2>
          <ul className="grid gap-3">
            {ways.map(([t, d, ic]) => (
              <Reveal key={t}><li className="flex gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15"><Ic d={ic} /></span>
                <div><h3 className="font-extrabold">{t}</h3><p className="text-sm text-blue-100">{d}</p>
                  {t === "Give in kind" && <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener" className="btn btn-light !min-h-[40px] mt-3 px-4 text-sm">WhatsApp {CONTACT.phone}</a>}</div>
              </li></Reveal>))}
          </ul>
        </div>
        <Reveal from="right" delay={150}><div id="donate" className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
          <div role="tablist" className="grid grid-cols-2 bg-navy font-bold text-white">
            {[["donate", "Donate ♥"], ["vol", "Volunteer"]].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={"py-3.5 " + (tab === k ? "bg-white text-navy" : "")}>{l}</button>)}
          </div>
          <div className="p-5"><h3 className="mb-4 text-center text-xl font-extrabold text-navy">{tab === "donate" ? "Donate by M-Pesa" : "Join the Movement"}</h3>{tab === "donate" ? <DonateForm /> : <VolunteerForm />}</div>
        </div></Reveal>
      </div>
    </section>
  );
}

function Contact() {
  const rows = [["Call", CONTACT.phone, `tel:${CONTACT.phone}`, "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"],
    ["WhatsApp", CONTACT.phone, `https://wa.me/${CONTACT.whatsapp}`, "M4 5h16v11H9l-5 4z"], ["Email", CONTACT.email, `mailto:${CONTACT.email}`, "M3 6h18v12H3zM3 7l9 6 9-6"],
    ["Location", CONTACT.place, null, "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"]];
  return (
    <section id="contact" className="max-w-6xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-8 items-start">
      <div>
        <H2 sub="Questions, complaints and proposals go straight to the team.">Contact &amp; Community Feedback</H2>
        <Reveal><Disclosure label="Contact details">
          <ul className="grid gap-3">{rows.map(([l, v, href, ic]) => { const In = (
            <><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-white"><Ic d={ic} c="h-5 w-5" /></span><span><small className="block font-bold text-slate-500">{l}</small><b className="text-navy break-words">{v}</b></span></>);
            return <li key={l}>{href ? <a href={href} className="lift flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">{In}</a> : <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">{In}</div>}</li>; })}</ul>
        </Disclosure></Reveal>
      </div>
      <Reveal delay={120}><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"><FeedbackForm /></div></Reveal>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useState("en"), t = T[lang], pillars = usePillars(), [dlg, setDlg] = useState(null), triple = useTripleTap();
  useEffect(() => { // Donate / Volunteer links anywhere: pick the tab, then glide to the form
    const click = (e) => {
      const a = e.target.closest('a[href="#donate"],a[href="#volunteer"]'); if (!a) return;
      e.preventDefault(); window.dispatchEvent(new CustomEvent("act-tab", { detail: a.hash === "#volunteer" ? "vol" : "donate" }));
      requestAnimationFrame(() => document.getElementById("donate")?.scrollIntoView({ behavior: "smooth" }));
    };
    document.addEventListener("click", click); return () => document.removeEventListener("click", click);
  }, []);
  return (
    <>
      <Header lang={lang} setLang={setLang} t={t} />
      <main>
        <Hero t={t} />
        <Agenda pillars={pillars} open={setDlg} />
        <Call open={setDlg} />
        <Story />
        <Plan open={setDlg} />
        <Media setDlg={setDlg} />
        <News setDlg={setDlg} />
        <Support />
        <Contact />
      </main>
      <footer className="bg-deep text-blue-100 text-sm px-4 pt-10 pb-28 md:pb-10 text-center">
        <img src={logo} alt="" onClick={triple} draggable="false" className="h-12 w-auto mx-auto mb-2 select-none touch-manipulation" />
        <b className="text-white text-lg">AMOS KATANA</b><br />MP Magarini 2027
        <p className="mt-3"><a className="font-bold text-white hover:underline" href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</a> · <a className="font-bold text-white hover:underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
        <p className="opacity-70">{CONTACT.place}</p>
      </footer>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-2 gap-2.5 bg-navy/95 backdrop-blur px-4 pt-2.5" style={{ paddingBottom: "calc(10px + env(safe-area-inset-bottom))" }}>
        <a href="#donate" className="btn btn-light">♥ {t.donate}</a><a href="#volunteer" className="btn btn-line">{t.vol}</a>
      </div>
      <PillarDialog p={dlg} onClose={() => setDlg(null)} />
    </>
  );
}
