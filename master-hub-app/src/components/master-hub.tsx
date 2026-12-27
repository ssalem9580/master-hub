"use client";

import { Activity, AlertTriangle, Calculator, CheckCircle2, ChevronRight, CircleDollarSign, Command, ExternalLink, FolderKanban, LayoutDashboard, Menu, Plus, Search, Target, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { MetricCard, StatusPill, SectionHeading } from "@/components/ui";
import { defaultHubState, HubState, HubTask, loadHubState, saveHubState, TaskLane } from "@/lib/hub-data";

type HubStatus = "Setup needed" | "Live" | "Development" | "Offline" | "Archived";
type HubItem = { name:string; url?:string; internal?:boolean; status:HubStatus; area:string; purpose:string; icon:React.ReactNode };
type HealthResult = { name:string; status:"Live"|"Offline"; httpStatus:number|null; checkedAt:string };

const statusOrder:HubStatus[]=["Live","Development","Setup needed","Offline","Archived"];
const hubDefinitions:HubItem[]=[
  {name:"Project Control Center",url:"/project-control",internal:true,status:"Live",area:"Admin · Governance",purpose:"Canonical project state, queue, decisions, requirements, risks, tests, releases and recovery.",icon:<FolderKanban size={18}/>},
  {name:"Field Diagnostic Hub",url:"/field-resource-hub",internal:true,status:"Live",area:"Work · Field Service",purpose:"Diagnostics, VAT audio guidance, repair packages and field troubleshooting.",icon:<Activity size={18}/>},
  {name:"Scope Templates",url:"/scope-templates",internal:true,status:"Live",area:"Work · Billing",purpose:"Reusable scope templates tied to device families, SubDevices and billed-work records.",icon:<FolderKanban size={18}/>},
  {name:"Finances Command Center",url:"/finances-command-center",internal:true,status:"Live",area:"Financial",purpose:"12-month rental stability, credit rebuilding, cash reserve protection and homeownership readiness.",icon:<CircleDollarSign size={18}/>},
  {name:"NTE Exceed/Quote Generator",url:"https://job-quote-calculator-tau.vercel.app",status:"Live",area:"Work · Quoting",purpose:"Create quotes and official NTE exceed forms.",icon:<Calculator size={18}/>},
  {name:"Billed Work Tracker",url:"https://billed-work-tracker-live.vercel.app",status:"Live",area:"Work · Billing",purpose:"Track billed work, payment status and reconciliation.",icon:<FolderKanban size={18}/>},
  {name:"Recovery Value Calculator",url:"https://recovery-value-calculator.vercel.app",status:"Offline",area:"Business · Recovery",purpose:"Calculate recovery values and deal economics.",icon:<CircleDollarSign size={18}/>},
  {name:"Private Client",url:"https://privateclient.samsalem0319.chatgpt.site/",status:"Live",area:"Personal",purpose:"Private-client workspace.",icon:<FolderKanban size={18}/>},
  {name:"Illinois Locksmith Exam Prep",url:"https://illinois-locksmith-exam-tutor.samsalem0319.chatgpt.site/",status:"Live",area:"Knowledge · Exam Prep",purpose:"Illinois locksmith licensing exam study and practice.",icon:<Target size={18}/>},
  {name:"Sam Hub",url:"https://sam-hub-six.vercel.app",status:"Live",area:"Admin · Registry",purpose:"Legacy app registry and management workspace.",icon:<LayoutDashboard size={18}/>},
];

function IconButton({label,children,onClick,className=""}:{label:string;children:React.ReactNode;onClick?:()=>void;className?:string}){return <button className={`icon-button ${className}`} aria-label={label} title={label} onClick={onClick}>{children}</button>}

export function MasterHub(){
  const [state,setState]=useState<HubState>(defaultHubState);
  const [ready,setReady]=useState(false),[menu,setMenu]=useState(false),[capture,setCapture]=useState(false);
  const [query,setQuery]=useState(""),[active,setActive]=useState<"Dashboard"|"Hub Directory"|"Action Center">("Dashboard"),[toast,setToast]=useState("");
  const [health,setHealth]=useState<Record<string,HubStatus>>({});
  const [healthNote,setHealthNote]=useState("Checking availability…");
  const searchRef=useRef<HTMLInputElement>(null);
  useEffect(()=>{const id=window.setTimeout(()=>{setState(loadHubState(window.localStorage));setReady(true)},0);return()=>window.clearTimeout(id)},[]);
  useEffect(()=>{if(ready)saveHubState(state,window.localStorage)},[ready,state]);
  useEffect(()=>{const fn=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();searchRef.current?.focus()}if(e.key==="Escape"){setCapture(false);setMenu(false)}};window.addEventListener("keydown",fn);return()=>window.removeEventListener("keydown",fn)},[]);
  useEffect(()=>{let cancelled=false;fetch("/api/hub-health",{cache:"no-store"}).then(response=>{if(!response.ok)throw new Error(`Health ${response.status}`);return response.json() as Promise<{results?:HealthResult[]}>}).then(payload=>{if(cancelled||!Array.isArray(payload.results))return;const next:Record<string,HubStatus>={};for(const result of payload.results){if(result?.name&&(result.status==="Live"||result.status==="Offline"))next[result.name]=result.status}setHealth(next);setHealthNote(Object.keys(next).length ? "Availability checked " + new Date().toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}) : "Availability not verified")}).catch(()=>{if(!cancelled)setHealthNote("Availability unavailable · configured status shown")});return()=>{cancelled=true}},[]);

  const hubs=useMemo(()=>hubDefinitions.map(h=>health[h.name]?{...h,status:health[h.name]}:h),[health]);
  const normalizedQuery=query.trim().toLowerCase();
  const filteredHubs=useMemo(()=>hubs.filter(h=>!normalizedQuery||`${h.name} ${h.area} ${h.status} ${h.purpose}`.toLowerCase().includes(normalizedQuery)),[hubs,normalizedQuery]);
  const filteredTasks=useMemo(()=>state.tasks.filter(t=>t.title.toLowerCase().includes(normalizedQuery)),[state.tasks,normalizedQuery]);
  const openTasks=state.tasks.filter(t=>!t.complete),setupHubs=hubs.filter(h=>h.status==="Setup needed"),liveHubs=hubs.filter(h=>h.status==="Live");
  const liveCount=liveHubs.length,setupCount=setupHubs.length;
  const offlineCount=hubs.filter(h=>h.status==="Offline").length;
  const [showAll,setShowAll]=useState(false);
  const dashboardHubs=normalizedQuery?filteredHubs:showAll?liveHubs:liveHubs.slice(0,4);
  const dashboardTasks=filteredTasks.filter(t=>!t.complete);
  const hubGroups=statusOrder.map(status=>({status,items:filteredHubs.filter(h=>h.status===status)})).filter(g=>g.items.length);
  const pinned=hubs.filter(h=>["Project Control Center","Field Diagnostic Hub","Scope Templates","Finances Command Center"].includes(h.name));

  const notify=(m:string)=>{setToast(m);window.setTimeout(()=>setToast(""),1800)};
  const go=(view:"Dashboard"|"Hub Directory"|"Action Center")=>{setActive(view);setMenu(false)};
  const openHub=(hub:HubItem)=>{if(!hub.url){setQuery(hub.name);go("Hub Directory");return;} if(hub.internal){window.location.assign(hub.url);return;} window.open(hub.url,"_blank","noopener")};
  const updateTask=(id:string,patch:Partial<HubTask>)=>setState(s=>({...s,tasks:s.tasks.map(t=>t.id===id?{...t,...patch}:t)}));
  const removeTask=(id:string)=>{if(window.confirm("Delete this action?")){setState(s=>({...s,tasks:s.tasks.filter(t=>t.id!==id)}));notify("Action deleted")}};
  const addTask=(title:string,lane:TaskLane,important:boolean)=>{setState(s=>({...s,tasks:[{id:crypto.randomUUID(),title,lane,important,complete:false,due:""},...s.tasks]}));setCapture(false);notify("Action added")};

  return <div className="app-shell">
    <button className={`scrim ${menu?"visible":""}`} aria-label="Close navigation" onClick={()=>setMenu(false)}/>
    <aside className={`sidebar ${menu?"open":""}`}>
      <div className="brand"><span className="brand-mark"><Command size={17}/></span><div><strong>MASTER HUB</strong><small>CONTROL CENTER</small></div><IconButton label="Close menu" className="mobile-close" onClick={()=>setMenu(false)}><X size={16}/></IconButton></div>
      <nav aria-label="Primary navigation">
        <div className="nav-group"><p>Navigate</p>
          <button aria-current={active==="Dashboard"?"page":undefined} className={`nav-item ${active==="Dashboard"?"active":""}`} onClick={()=>go("Dashboard")}><span className="nav-icon"><LayoutDashboard size={16}/></span><strong>Dashboard</strong></button>
          <button aria-current={active==="Hub Directory"?"page":undefined} className={`nav-item ${active==="Hub Directory"?"active":""}`} onClick={()=>go("Hub Directory")}><span className="nav-icon"><FolderKanban size={16}/></span><strong>Directory</strong><em>{hubs.length}</em></button>
          <button aria-current={active==="Action Center"?"page":undefined} className={`nav-item ${active==="Action Center"?"active":""}`} onClick={()=>go("Action Center")}><span className="nav-icon"><Target size={16}/></span><strong>Actions</strong>{openTasks.length>0&&<em>{openTasks.length}</em>}</button>
        </div>
        <div className="nav-group"><p>Core workspaces</p><div className="pinned-list">{pinned.map(h=><button key={h.name} className="pinned-item" onClick={()=>openHub(h)}><span>{h.icon}</span><strong>{h.name}</strong><ChevronRight size={13}/></button>)}</div></div>
        {setupCount>0&&<div className="nav-group"><p>Needs attention</p>{setupHubs.map(h=><button key={h.name} className="pinned-item warning" onClick={()=>openHub(h)}><span>{h.icon}</span><strong>{h.name}</strong><AlertTriangle size={13}/></button>)}</div>}
      </nav>
      <div className="sidebar-foot"><span className="system-dot"/><div><strong>{setupCount?`${setupCount} item${setupCount===1?"":"s"} need setup`:offlineCount?"Availability needs review":"Workspace ready"}</strong><small>{liveCount} live workspaces</small></div></div>
    </aside>

    <div className="main-wrap">
      <header className="topbar"><IconButton label="Open menu" className="menu-button" onClick={()=>setMenu(true)}><Menu size={20}/></IconButton><div className="search-wrap"><Search size={16}/><input aria-label="Search tools or actions" ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tools or actions"/>{query&&<IconButton label="Clear search" onClick={()=>setQuery("")}><X size={15}/></IconButton>}<kbd>Ctrl / ⌘ K</kbd></div><button className="capture-button" onClick={()=>setCapture(true)}><Plus size={15}/> Add action</button></header>
      <main>
        {active==="Dashboard"&&<>
          <section className="hero"><div><h1>Overview</h1><p>Your working system for tools, actions, diagnostics, finance, billing and project control.</p></div><div className="hero-state"><span className="system-dot"/><div><strong>{setupCount||offlineCount?"Review workspace status":"Workspace overview"}</strong><small>{healthNote}</small></div></div></section>
          <section className="stat-row" aria-label="Workspace summary"><MetricCard label="Live workspaces" value={liveCount} note="View reported status" onClick={()=>{setQuery("Live");go("Hub Directory")}}/><MetricCard label="Open actions" value={openTasks.length} note="Review your tasks" onClick={()=>{setQuery("");go("Action Center")}}/><MetricCard label="Setup needed" value={setupCount} note="Review setup" onClick={()=>{setQuery("Setup needed");go("Hub Directory")}}/><MetricCard label="Offline workspaces" value={offlineCount} note="Review availability" onClick={()=>{setQuery("Offline");go("Hub Directory")}}/></section>
          {setupCount>0&&<section className="attention-band"><div><AlertTriangle size={18}/><div><strong>Setup needed</strong><span>{setupCount} item{setupCount===1?"":"s"} require attention</span></div></div><button onClick={()=>{setQuery("Setup needed");go("Hub Directory")}}>Review <ChevronRight size={14}/></button></section>}
          <section className="dash-grid"><div className="section-block"><div className="section-head"><div><h2>Open actions</h2></div><button className="text-button" onClick={()=>setCapture(true)}>Add action</button></div><div className="task-list">{dashboardTasks.slice(0,7).map(t=><TaskRow key={t.id} task={t} update={p=>updateTask(t.id,p)} remove={()=>removeTask(t.id)}/>)}{dashboardTasks.length===0&&<Empty label={normalizedQuery?"No matching open actions":"No open actions"}/>}</div></div>
          <div className="section-block"><div className="section-head"><div><h2>System readiness</h2></div></div><div className="readiness-list"><div><span className="system-dot"/><div><strong>Project Operations</strong><small>Finalized · PROJECT-OPS-1.0</small></div></div><div><span className="system-dot"/><div><strong>Field Diagnostic Hub</strong><small>Live · setup flag removed</small></div></div><div><span className="system-dot"/><div><strong>Scope Templates</strong><small>Finalized section · grouped device catalog loaded</small></div></div><div><span className="system-dot"/><div><strong>Persistence</strong><small>Actions and supported tool data retain existing save behavior</small></div></div></div></div></section>
          <section className="section-block"><SectionHeading title={normalizedQuery?"Matching workspaces":"Workspaces"}><button className="text-button" onClick={()=>{setQuery("");go("Hub Directory")}}>Full directory <ChevronRight size={16}/></button></SectionHeading><div className="app-grid">{dashboardHubs.map(h=><HubCard key={h.name} hub={h} onOpen={()=>openHub(h)}/>)}{dashboardHubs.length===0&&<Empty label="No matching workspaces"/>}</div>{!normalizedQuery&&liveHubs.length>4&&<div className="workspace-more"><button className="text-button" onClick={()=>setShowAll(v=>!v)} aria-expanded={showAll}>{showAll?"Show fewer workspaces":`Show all ${liveHubs.length} live workspaces`}</button></div>}</section>
        </>}
        {active==="Hub Directory"&&<><section className="page-head"><div><span className="overline">DIRECTORY</span><h1>All workspaces</h1><p>Every finalized and active Master Hub destination in one place.</p></div><div className="health-strip"><span><i className="system-dot"/>{liveCount} live</span>{setupCount>0&&<span className="warn">{setupCount} setup</span>}</div></section><div className="directory-stack">{hubGroups.map(g=><section className="section-block" key={g.status}><div className="section-head"><div><span className="overline">{g.status.toUpperCase()}</span><h2>{g.status}</h2></div><strong className="count-badge">{g.items.length}</strong></div><div className="app-grid">{g.items.map(h=><HubCard key={h.name} hub={h} onOpen={()=>openHub(h)}/>)}</div></section>)}{hubGroups.length===0&&<Empty label="No matching workspaces"/>}</div></>}
        {active==="Action Center"&&<><section className="page-head"><div><h1>Action Center</h1><p>Work that needs a decision, update or completion.</p></div><button className="capture-button" onClick={()=>setCapture(true)}><Plus size={15}/> Add action</button></section><section className="section-block"><div className="section-head"><div><span className="overline">OPEN</span><h2>{filteredTasks.filter(t=>!t.complete).length} open actions</h2></div></div><div className="task-list">{filteredTasks.filter(t=>!t.complete).map(t=><TaskRow key={t.id} task={t} update={p=>updateTask(t.id,p)} remove={()=>removeTask(t.id)}/>)}{filteredTasks.filter(t=>!t.complete).length===0&&<Empty label="No open actions"/>}</div></section>{filteredTasks.some(t=>t.complete)&&<section className="section-block secondary-section"><div className="section-head"><div><span className="overline">COMPLETED</span><h2>Completed</h2></div></div><div className="task-list">{filteredTasks.filter(t=>t.complete).map(t=><TaskRow key={t.id} task={t} update={p=>updateTask(t.id,p)} remove={()=>removeTask(t.id)}/>)}</div></section>}</>}
      </main>
    </div>
    {capture&&<Capture onClose={()=>setCapture(false)} onAdd={addTask}/>} {toast&&<div className="toast" role="status">{toast}</div>}
  </div>
}

function HubCard({hub,onOpen}:{hub:HubItem;onOpen:()=>void}){return <button className="hub-card" onClick={onOpen}><span className="hub-icon">{hub.icon}</span><span className="hub-copy"><strong>{hub.name}</strong><small>{hub.area}</small><p>{hub.purpose}</p></span><StatusPill status={hub.status}/>{hub.url?(hub.internal?<ChevronRight size={15}/>:<ExternalLink size={15}/>):<AlertTriangle size={15}/>}</button>}
function Empty({label}:{label:string}){return <div className="empty-state"><CheckCircle2 size={18}/><strong>{label}</strong></div>}
function TaskRow({task,update,remove}:{task:HubTask;update:(p:Partial<HubTask>)=>void;remove:()=>void}){const [editing,setEditing]=useState(false),[title,setTitle]=useState(task.title);const save=()=>{const v=title.trim();if(v){update({title:v});setEditing(false)}};return <div className={`task-row ${task.complete?"complete":""}`}><input aria-label={`Complete ${task.title}`} type="checkbox" checked={task.complete} onChange={e=>update({complete:e.target.checked})}/><button className="starred" aria-pressed={task.important} title="Toggle importance" onClick={()=>update({important:!task.important})}>{task.important?"★":"☆"}</button><div className="task-copy">{editing?<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")save();if(e.key==="Escape")setEditing(false)}}/>:<button className="task-title" onClick={()=>setEditing(true)}>{task.title}</button>}</div><div className="row-actions">{editing&&<button onClick={save}>Save</button>}<button onClick={remove}>Delete</button></div></div>}
function Capture({onClose,onAdd}:{onClose:()=>void;onAdd:(title:string,lane:TaskLane,important:boolean)=>void}){const [title,setTitle]=useState(""),[important,setImportant]=useState(false);const dialogRef=useRef<HTMLDivElement>(null);useEffect(()=>{const origin=document.activeElement as HTMLElement|null;const node=dialogRef.current;const focusable=()=>Array.from(node?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),[href],[tabindex="0"]')||[]);const key=(e:KeyboardEvent)=>{if(e.key!=="Tab")return;const items=focusable();const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}};node?.addEventListener("keydown",key);return()=>{node?.removeEventListener("keydown",key);if(origin&&!node?.contains(origin))origin.focus()}},[]);const submit=(e:FormEvent)=>{e.preventDefault();const v=title.trim();if(v)onAdd(v,"D",important)};return <div className="modal-backdrop" onMouseDown={e=>{if(e.currentTarget===e.target)onClose()}}><div ref={dialogRef} className="modal" role="dialog" aria-modal="true" aria-labelledby="capture-heading"><div className="modal-heading"><div><span className="overline">ACTION CENTER</span><h2 id="capture-heading">Add action</h2></div><IconButton label="Close" onClick={onClose}><X size={16}/></IconButton></div><form onSubmit={submit}><label htmlFor="action-title">Action</label><input id="action-title" autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to be done?"/><label className="important-check"><input type="checkbox" checked={important} onChange={e=>setImportant(e.target.checked)}/> Important</label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Add action</button></div></form></div></div>}
