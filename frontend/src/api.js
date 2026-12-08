import { useState } from "react";
const BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://amoskatana.pythonanywhere.com" : "");
export async function get(path) { const r = await fetch(`${BASE}/api/${path}`); if (!r.ok) throw new Error("Request failed"); return r.json(); }
export async function post(path, data) {
  const r = await fetch(`${BASE}/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    const first = Object.values(e)[0];
    throw new Error((Array.isArray(first) ? first[0] : first) || "Something went wrong. Please try again.");
  }
  return r.json();
}
export function useForm(path) {
  const [state, setState] = useState("idle"), [error, setError] = useState(""), [data, setData] = useState(null);
  const submit = async (e, extra = {}) => {
    e.preventDefault(); const f = e.currentTarget;
    if (!f.checkValidity()) return f.reportValidity();
    setState("busy"); setError("");
    try { setData(await post(path, { ...Object.fromEntries(new FormData(f)), ...extra })); setState("ok"); f.reset(); }
    catch (x) { setError(x.message); setState("err"); }
  };
  return { state, error, data, submit, reset: () => { setState("idle"); setData(null); } };
}
