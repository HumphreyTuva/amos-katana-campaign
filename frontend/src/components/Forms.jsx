import { useState } from "react";
import { useForm } from "../api";

const Status = ({ s, ok }) => (
  <>
    {s.state === "ok" && <div className="ok" role="status">{ok}</div>}
    {s.state === "err" && <div className="ok !bg-red-700" role="alert">{s.error}</div>}
  </>
);

export function DonateForm() {
  const [amt, setAmt] = useState(500), s = useForm("donations/");
  return (
    <form className="grid gap-3.5" onSubmit={(e) => s.submit(e, { amount: amt })} noValidate>
      <label>Amount (KSh)
        <span className="am">{[100, 500, 1000, 5000].map((a) =>
          <button type="button" key={a} aria-pressed={amt === a} onClick={() => setAmt(a)}>{a.toLocaleString()}</button>)}</span>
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
