import { useEffect, useRef, useState } from "react";
import { get } from "../api";

export const FALLBACK = [
  { title: "Restoring Power Back to the People", summary: "Power belongs to the people. Leadership must listen.", body: "Power belongs to the people. Under Article 1 of the Constitution, leadership is a responsibility delegated by the people, not ownership of them or their resources.\n\nBring back the baraza. The MP sits with wananchi in their villages to set development priorities, monitor projects and question delays or poor workmanship.\n\nTransparency. Public project budgets, regular inspection meetings, progress reports and open channels for complaints and proposals." },
  { title: "Economic Transformation", summary: "An economy that works for the people of Magarini." },
  { title: "Right to a Dignified Life & Basic Amenities", summary: "Dignity and basic amenities for every home." },
  { title: "Quality Education & Skills Development", summary: "Quality education and skills for real life." },
  { title: "Healthcare for All", summary: "Quality healthcare within reach of every family." },
];
export function usePillars() {
  const [list, setList] = useState(FALLBACK);
  useEffect(() => { get("pillars/").then((d) => d.length && setList(d)).catch(() => {}); }, []);
  return list;
}
export function PillarDialog({ p, onClose }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; p ? !d.open && d.showModal() : d.open && d.close(); }, [p]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="dh"><h3>{p?.title}</h3><button onClick={onClose} aria-label="Close">×</button></div>
      <div className="db">{p && (p.node ? p.node : p.body ? p.body.split("\n\n").map((t, i) => <p key={i}>{t}</p>) : <p>The full text will be shared here soon.</p>)}</div>
    </dialog>
  );
}
