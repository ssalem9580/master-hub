import Link from "next/link";
import { ModuleNavigation } from "@/components/ui";

const card:React.CSSProperties={display:"grid",gap:8,padding:18,border:"1px solid var(--line)",borderRadius:12,background:"var(--panel)",color:"var(--text)",textDecoration:"none"};

export default function FieldResourceHubPage(){
  return <main className="module-page" style={{minHeight:"100vh",background:"var(--bg)",color:"var(--text)",padding:24}}>
    <div style={{maxWidth:1200,margin:"0 auto",display:"grid",gap:18}}>
      <ModuleNavigation/><header><div style={{fontSize:11,letterSpacing:".14em",color:"var(--muted)",fontWeight:800}}>MASTER HUB · FIELD SERVICE</div><h1 style={{margin:"7px 0",fontSize:30}}>Field Resource Hub</h1><p style={{margin:0,color:"var(--muted)"}}>Diagnostics, troubleshooting resources and repeatable repair packages.</p></header>
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,280px),1fr))",gap:12}}>
        <Link href="/field-diagnostic-hub" style={card}><strong>Field Diagnostic Hub</strong><span style={{fontSize:12,color:"var(--muted)"}}>Clean equipment hierarchy with VAT Department → Pneumatic Tubes / Drawers and interactive field diagnostics.</span><span style={{fontSize:11,color:"var(--accent)"}}>Open diagnostics →</span></Link>
        <Link href="/repair-packages" style={card}><strong>Repair Packages & Rebuild Kits</strong><span style={{fontSize:12,color:"var(--muted)"}}>Compile parts, build complete repair packages, run Package Assistant coverage checks and copy a costed parts table.</span><span style={{fontSize:11,color:"var(--accent)"}}>Open repair packages →</span></Link>
      </section>
      <section style={{padding:16,border:"1px solid var(--line)",borderRadius:12,background:"var(--panel)"}}><strong style={{fontSize:13}}>Repair-package workflow</strong><p style={{margin:"8px 0 0",fontSize:12,color:"var(--muted)",lineHeight:1.55}}>Import your parts library → describe the machine and failure → use Package Assistant to identify missing related component families → review actual library matches → save the package → copy Part Name / Part # / Compatible With / Cost with the running total.</p></section>

    </div>
  </main>;
}
