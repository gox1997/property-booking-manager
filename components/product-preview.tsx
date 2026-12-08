"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDownLeft, ArrowUpRight, CalendarDays, ChevronDown, CircleDollarSign, House, LayoutDashboard, Search, Users } from "lucide-react";

type View = "Dashboard" | "Properties" | "Bookings";
type PreviewImages = Partial<Record<View, string>>;
const views: View[] = ["Dashboard", "Properties", "Bookings"];

const sampleRows = [
  { guest: "Olivia Martin", initials: "OM", property: "The Willow House", dates: "Jun 12 – Jun 16", status: "Confirmed" },
  { guest: "Daniel Kim", initials: "DK", property: "Harbor View Loft", dates: "Jun 14 – Jun 18", status: "Checked in" },
  { guest: "Sophie Moore", initials: "SM", property: "The Garden Studio", dates: "Jun 18 – Jun 21", status: "Confirmed" },
];

function DashboardMockup({ view }: { view: View }) {
  const rows = view === "Properties"
    ? [
        { guest: "The Willow House", initials: "WH", property: "Portland, Oregon", dates: "$185 / night", status: "Occupied" },
        { guest: "Harbor View Loft", initials: "HL", property: "Portland, Oregon", dates: "$220 / night", status: "Occupied" },
        { guest: "The Garden Studio", initials: "GS", property: "Portland, Oregon", dates: "$145 / night", status: "Available" },
      ]
    : sampleRows;
  return (
    <div className="mock-app">
      <aside className="mock-sidebar" aria-label="Preview navigation">
        <div className="mock-logo"><span><House size={15} /></span> ProManage</div>
        <div className="mock-workspace">WORKSPACE</div>
        <div className={`mock-nav ${view === "Dashboard" ? "is-active" : ""}`}><LayoutDashboard size={15} /> Overview</div>
        <div className={`mock-nav ${view === "Bookings" ? "is-active" : ""}`}><CalendarDays size={15} /> Bookings</div>
        <div className={`mock-nav ${view === "Properties" ? "is-active" : ""}`}><House size={15} /> Properties</div>
        <div className="mock-nav"><Users size={15} /> Guests</div>
        <div className="mock-sidebar-note"><span>YOUR WORKSPACE</span><strong>Everything in its place.</strong><p>A little more room to focus on hosting.</p></div>
      </aside>
      <div className="mock-main">
        <div className="mock-topbar"><span>Workspace <span className="mock-slash">/</span> <strong>{view === "Dashboard" ? "Overview" : view}</strong></span><span className="mock-top-actions"><Search size={15} /><span className="mock-avatar">A</span></span></div>
        <div className="mock-content">
          <div className="mock-heading"><div><span className="mock-eyebrow">YOUR WORKSPACE</span><h3>{view === "Dashboard" ? "Good morning, Alex" : view}</h3><p>{view === "Dashboard" ? "Here's what's happening across your properties." : `A clear view of all your ${view.toLowerCase()}.`}</p></div><span className="mock-date"><CalendarDays size={14} /> June 2026 <ChevronDown size={13} /></span></div>
          <div className="mock-stats">
            {[
              { label: "Occupancy rate", value: "84%", detail: "+8% from last month", icon: House },
              { label: "Active guests", value: "12", detail: "Across 8 properties", icon: Users },
              { label: "Monthly revenue", value: "$8,420", detail: "+12% from last month", icon: CircleDollarSign },
              { label: "Upcoming check-ins", value: "4", detail: "In the next 7 days", icon: ArrowDownLeft },
            ].map(({ label, value, detail, icon: Icon }) => <div className="mock-stat" key={label}><div><span>{label}</span><Icon size={15} /></div><strong>{value}</strong><small>{detail}</small></div>)}
          </div>
          <div className="mock-table-card">
            <div className="mock-table-heading"><div><strong>{view === "Properties" ? "Your properties" : view === "Bookings" ? "Recent bookings" : "Upcoming check-ins"}</strong><p>{view === "Properties" ? "Your places, all in one place." : "A quick look at your upcoming reservations."}</p></div><span>View all <ArrowUpRight size={14} /></span></div>
            <div className="mock-table-scroll"><table><thead><tr><th>{view === "Properties" ? "PROPERTY" : "GUEST"}</th><th>{view === "Properties" ? "LOCATION" : "PROPERTY"}</th><th>{view === "Properties" ? "RATE" : "DATES"}</th><th>STATUS</th></tr></thead><tbody>{rows.map(row => <tr key={row.guest}><td><span className="mock-person"><span className="mock-initials">{row.initials}</span><strong>{row.guest}</strong></span></td><td>{row.property}</td><td>{row.dates}</td><td><span className="mock-status">{row.status}</span></td></tr>)}</tbody></table></div>
          </div>
          <div className="mock-bottom"><span><span className="mock-dot" /> All systems organized</span><span>Made for better hosting</span></div>
        </div>
      </div>
    </div>
  );
}

/** Pass screenshot paths such as /screenshots/dashboard.png to replace the mockups. */
export function ProductPreview({ images = {}, showTabs = true }: { images?: PreviewImages; showTabs?: boolean }) {
  const [view, setView] = useState<View>("Dashboard");
  return <div className="product-preview">
    {showTabs && <div className="preview-tabs" role="group" aria-label="Product preview views">{views.map(item => <button key={item} aria-pressed={view === item} aria-controls="preview-panel" onClick={() => setView(item)}>{item}</button>)}</div>}
    <div className="browser-frame" id={showTabs ? "preview-panel" : undefined}>
      <div className="browser-bar"><div className="browser-dots" aria-hidden="true"><i /><i /><i /></div><div className="browser-address">Illustrative preview / {view.toLowerCase()}</div><span className="browser-spacer" /></div>
      {images[view] ? <Image src={images[view]!} alt={`${view} product screenshot`} width={1600} height={900} className="preview-image" /> : <DashboardMockup view={view} />}
    </div>
  </div>;
}
