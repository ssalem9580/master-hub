import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";

export function MetricCard({ label, value, note, onClick }: { label: string; value: ReactNode; note?: string; onClick?: () => void }) {
  const content = <><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong>{note && <small>{note}</small>}{onClick && <ChevronRight className="metric-arrow" size={16} aria-hidden="true"/>}</>;
  return onClick ? <button type="button" className="metric-card interactive" onClick={onClick}>{content}</button> : <div className="metric-card">{content}</div>;
}
export function StatusPill({ status }: { status: string }) {
  return <span className={`status-pill ${status === "Live" ? "live" : status === "Offline" ? "offline" : "setup"}`}>{status}</span>;
}
export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-head"><h2>{title}</h2>{children}</div>;
}
export function ModuleNavigation({ parent = "/", label = "Master Hub" }: { parent?: string; label?: string }) {
  return <nav className="module-nav" aria-label="Workspace navigation"><Link href={parent}><ChevronLeft size={18} aria-hidden="true"/>{label}</Link>{parent!=="/"&&<Link href="/">Overview</Link>}</nav>;
}
