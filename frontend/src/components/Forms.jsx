import { useEffect, useState } from "react";
import { get, useForm } from "../api";

const Status = ({ s, ok }) => (
  <>
    {s.state === "ok" && <div className="ok" role="status">{ok}</div>}
    {s.state === "err" && <div className="ok !bg-red-700" role="alert">{s.error}</div>}
  </>
);

// After the M-Pesa prompt is sent, wait for Safaricom's confirmation and show a thank-you (or a clear failure)
function DonationStatus({ token, amount, onAgain }) {
  const [st, setSt] = useState({ status: "pending" }), [slow, setSlow] = useState(false);
  useEffect(() => {
    let stop = false, tries = 0;
    const tick = async () => {
      if (stop) return; tries++;
      try { const d = await get(`donations/status/?t=${encodeURIComponent(token)}`); if (stop) return; setSt(d); if (d.status !== "pending") return; } catch { /* keep trying */ }
      if (tries >= 40) { setSlow(true); return; } // about two minutes
      setTimeout(tick, 3000);
    };
    tick(); return () => { stop = true; };
  }, [token]);
  const money = `KSh ${Number(st.amount || amount).toLocaleString()}`;
  if (st.status === "paid") return (
    <div className="grid gap-3 py-4 text-center" role="status">
      <span className="rise mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-600 text-white"><svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg></span>
      <h4 className="text-2xl font-extrabold text-navy">Asante sana! Thank you!</h4>
      <p className="text-slate-700">Your contribution of <b>{money}</b> to the Amos Katana campaign has been received.</p>
      {st.receipt && <p className="text-sm text-slate-500">M-Pesa receipt: <b className="text-navy">{st.receipt}</b></p>}
      <p className="font-bold italic text-brand">Pamoja Tujenge Magarini</p>
      <button type="button" onClick={onAgain} className="btn border-2 border-navy text-navy mt-1">Give again</button>
    </div>);
  if (st.status === "failed") return (
    <div className="grid gap-3 py-4 text-center" role="alert">
      <h4 className="text-xl font-extrabold text-navy">Payment not completed</h4>
      <p className="text-slate-600">The payment was cancelled or did not go through, and nothing was taken from you. You can try again.</p>
      <button type="button" onClick={onAgain} className="btn btn-primary">Try again</button>
    </div>);
  return (
    <div className="grid gap-3 py-4 text-center" role="status" aria-live="polite">
      {!slow && <span className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-sky border-t-brand" />}
      <h4 className="text-xl font-extrabold text-navy">{slow ? "Still waiting for confirmation" : "Check your phone"}</h4>
      <p className="text-slate-600">{slow ? "We have not heard back from M-Pesa yet. If you paid, it will show once Safaricom confirms. Please do not pay twice." : `Enter your M-Pesa PIN to complete ${money}.`}</p>
      {slow && <button type="button" onClick={onAgain} className="btn border-2 border-navy text-navy">Start again</button>}
    </div>);
}

export function DonateForm() {
  const [amt, setAmt] = useState(500), [other, setOther] = useState(""), s = useForm("donations/");
  if (s.state === "ok" && s.data?.token) return <DonationStatus token={s.data.token} amount={s.data.amount} onAgain={s.reset} />;
  return (
    <form className="grid gap-3.5" onSubmit={(e) => s.submit(e, { amount: other ? Number(other) : amt })} noValidate>
      <label>Amount (KSh)
        <span className="am">{[100, 500, 1000, 5000].map((a) =>
          <button type="button" key={a} aria-pressed={!other && amt === a} onClick={() => { setAmt(a); setOther(""); }}>{a.toLocaleString()}</button>)}</span>
      </label>
      <label>Or enter another amount
        <input type="number" inputMode="numeric" min="1" step="1" placeholder="e.g. 50" value={other} onChange={(e) => setOther(e.target.value.replace(/\D/g, ""))} />
      </label>
      <label>M-Pesa phone number<input name="phone" type="tel" inputMode="numeric" placeholder="07XX XXX XXX" autoComplete="tel" required /></label>
      <button className="btn btn-primary w-full" disabled={s.state === "busy"}>{s.state === "busy" ? "Sending…" : "Send M-Pesa prompt"}</button>
      <p className="text-xs text-slate-500">Every contribution is recorded and summarised in public financial reports.</p>
      <Status s={s} ok="Prompt sent. Enter your M-Pesa PIN on your phone." />
    </form>
  );
}

export function VolunteerForm() {
  const s = useForm("volunteers/");
  return (
    <form className="grid gap-3.5" onSubmit={(e) => s.submit(e, { consent: e.currentTarget.consent.checked })} noValidate>
      <label>Full name<input name="name" autoComplete="name" required /></label>
      <label>Phone number<input name="phone" type="tel" inputMode="numeric" autoComplete="tel" required /></label>
      <label>Ward<input name="ward" required /></label>
      <label>I want to be a
        <select name="role">
          <option value="agent">Campaign agent</option><option value="mobiliser">Community mobiliser</option>
          <option value="media">Media volunteer</option><option value="research">Research and policy volunteer</option>
          <option value="event">Event volunteer</option>
        </select>
      </label>
      <label className="ck"><input name="consent" type="checkbox" required /><span>I agree the campaign may store my name and phone number to contact me. I can ask for deletion at any time.</span></label>
      <button className="btn btn-primary w-full" disabled={s.state === "busy"}>Sign me up</button>
      <Status s={s} ok="Thank you. A coordinator will contact you." />
    </form>
  );
}

export function FeedbackForm() {
  const s = useForm("feedback/");
  return (
    <form className="grid gap-3.5" onSubmit={s.submit} noValidate>
      <label>Your message<textarea name="message" rows="4" required placeholder="What should we know?" /></label>
      <label>Phone or email (optional)<input name="contact" /></label>
      <button className="btn btn-primary w-full" disabled={s.state === "busy"}>Send message</button>
      <Status s={s} ok="Message received. Asante." />
    </form>
  );
}
