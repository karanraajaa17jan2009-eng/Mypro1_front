import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/attendance`;
const statuses = ["Present", "Absent", "Late", "Excused"];
const demoRecords = [
  { _id: "1", studentId: "ST-1024", name: "Aarav Mehta", course: "Computer Science", year: "Year 2", status: "Present", time: "09:02 AM", avatar: "AM" },
  { _id: "2", studentId: "ST-1025", name: "Sofia Williams", course: "Information Systems", year: "Year 3", status: "Present", time: "09:05 AM", avatar: "SW" },
  { _id: "3", studentId: "ST-1026", name: "Liam Chen", course: "Computer Science", year: "Year 1", status: "Late", time: "09:17 AM", avatar: "LC" },
  { _id: "4", studentId: "ST-1027", name: "Maya Patel", course: "Data Analytics", year: "Year 2", status: "Absent", time: "—", avatar: "MP" },
  { _id: "5", studentId: "ST-1028", name: "Noah Johnson", course: "Software Engineering", year: "Year 4", status: "Present", time: "08:58 AM", avatar: "NJ" },
  { _id: "6", studentId: "ST-1029", name: "Olivia Brown", course: "Information Systems", year: "Year 3", status: "Excused", time: "—", avatar: "OB" },
];
const today = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
const initials = (name) => name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

function App() {
  const [records, setRecords] = useState(demoRecords);
  const [activeNav, setActiveNav] = useState("Overview");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All students");
  const [modal, setModal] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [notice, setNotice] = useState("Connected to demo data");

  useEffect(() => {
    let mounted = true;
    fetch(API_URL)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => {
        if (!mounted) return;
        if (Array.isArray(data) && data.length) setRecords(data);
        setNotice(Array.isArray(data) && data.length ? "Live database connected" : "Live database connected · add your first student");
      })
      .catch(() => mounted && setNotice("Demo mode · start server for live sync"));

    return () => { mounted = false; };
  }, []);

  const filteredRecords = useMemo(() => records.filter((record) => {
    const matchesSearch = `${record.name} ${record.studentId} ${record.course}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filter === "All students" || record.status === filter);
  }), [records, search, filter]);

  const totals = useMemo(() => ({
    present: records.filter((record) => record.status === "Present").length,
    absent: records.filter((record) => record.status === "Absent").length,
    late: records.filter((record) => record.status === "Late").length,
  }), [records]);

  const saveRecord = async (record, successMessage) => {
    setRecords((current) => current.map((item) => item._id === record._id ? record : item));
    try {
      const response = await fetch(`${API_URL}/${record._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record) });
      if (!response.ok) throw new Error();
      setNotice(successMessage);
    } catch { setNotice("Saved locally · server unavailable"); }
  };

  const updateStatus = (record, status) => {
    setOpenMenu(null);
    saveRecord({ ...record, status, time: status === "Present" || status === "Late" ? "09:00 AM" : "—" }, "Attendance status updated");
  };

  const submitStudent = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const student = { studentId: form.get("studentId"), name: form.get("name"), course: form.get("course"), year: form.get("year"), status: modal?.type === "edit" ? modal.record.status : "Present", time: modal?.type === "edit" ? modal.record.time : "09:00 AM" };
    if (modal?.type === "edit") {
      await saveRecord({ ...modal.record, ...student, avatar: initials(student.name) }, "Student details updated");
    } else {
      try {
        const response = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(student) });
        if (!response.ok) throw new Error();
        const savedStudent = await response.json();
        setRecords((current) => [{ ...savedStudent, avatar: initials(student.name) }, ...current]);
        setNotice("Student added to live database");
      } catch { setRecords((current) => [{ ...student, _id: crypto.randomUUID(), avatar: initials(student.name) }, ...current]); setNotice("Student added locally · server unavailable"); }
    }
    setModal(null);
  };

  const deleteStudent = async (record) => {
    if (!window.confirm(`Delete ${record.name}'s student record? This cannot be undone.`)) return;
    setRecords((current) => current.filter((item) => item._id !== record._id));
    try {
      const response = await fetch(`${API_URL}/${record._id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setNotice("Student deleted from the database");
    } catch { setNotice("Deleted locally · server unavailable"); }
    setOpenMenu(null);
  };

  const exportCsv = () => {
    const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const csv = ["Student ID,Name,Course,Year,Status", ...records.map((record) => [record.studentId, record.name, record.course, record.year, record.status].map(escape).join(","))].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "attendance-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setNotice("Attendance report exported");
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">A</div><div><strong>attendly</strong><small>Campus workspace</small></div></div>
      <div className="workspace-label">MAIN MENU</div>
      <nav>{["Overview", "Attendance", "Students", "Reports"].map((item) => <button key={item} className={activeNav === item ? "nav-item active" : "nav-item"} onClick={() => { setActiveNav(item); setNotice(`${item} workspace selected`); }}><span className={`nav-icon icon-${item.toLowerCase()}`} />{item}</button>)}</nav>
      <div className="sidebar-bottom"><div className="workspace-label">MANAGE</div><button className={activeNav === "Settings" ? "nav-item active" : "nav-item"} onClick={() => { setActiveNav("Settings"); setNotice("Settings are managed by your administrator"); }}><span className="nav-icon icon-settings" />Settings</button><div className="help-card"><span className="help-icon">?</span><strong>Need a hand?</strong><p>Visit our help center</p><button onClick={() => setNotice("Support request started · contact your administrator")}>Get support <span>↗</span></button></div><button className="profile profile-button" onClick={() => setNotice("Signed in as Jordan Davis · Administrator")}><div className="profile-avatar">JD</div><div><strong>Jordan Davis</strong><small>Administrator</small></div><span className="more">•••</span></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{activeNav}</strong></div><div className="top-actions"><button className="icon-button notification" aria-label="Notifications" onClick={() => setNotice("You are all caught up")}><span />♢</button><button className="top-profile" onClick={() => setNotice("Signed in as Jordan Davis · Administrator")}><div className="profile-avatar">JD</div><span>Jordan Davis</span><b>⌄</b></button></div></header>
      <div className="content-wrap">
        <section className="welcome-row"><div><p className="eyebrow">{today} <span className="live-dot" /> {notice}</p><h1>Good morning, Jordan <span>✦</span></h1><p className="subtitle">Here&apos;s what&apos;s happening with attendance today.</p></div><button className="primary-button" onClick={() => setModal({ type: "add" })}><span>＋</span> Add student</button></section>
        <section className="stat-grid"><div className="stat-card accent"><div className="stat-top"><span>Attendance rate</span><span className="trend positive">↑ 4.2%</span></div><strong>{records.length ? Math.round((totals.present / records.length) * 100) : 0}%</strong><div className="mini-chart"><i /><i /><i /><i /><i /><i /><i /></div><small>Compared to last week</small></div><div className="stat-card"><div className="stat-top"><span>Present today</span><span className="stat-icon present-icon">✓</span></div><strong>{totals.present}</strong><small><b className="green-text">{records.length ? Math.round(totals.present / records.length * 100) : 0}%</b> of total students</small><div className="progress"><span style={{ width: `${records.length ? totals.present / records.length * 100 : 0}%` }} /></div></div><div className="stat-card"><div className="stat-top"><span>Absent today</span><span className="stat-icon absent-icon">×</span></div><strong>{totals.absent}</strong><small><b className="red-text">Needs attention</b> follow up required</small><div className="progress red"><span style={{ width: `${records.length ? totals.absent / records.length * 100 : 0}%` }} /></div></div><div className="stat-card"><div className="stat-top"><span>Late arrivals</span><span className="stat-icon late-icon">◷</span></div><strong>{totals.late}</strong><small><b className="amber-text">Today</b> so far</small><div className="progress amber"><span style={{ width: `${records.length ? totals.late / records.length * 100 : 0}%` }} /></div></div></section>
        <section className="attendance-section"><div className="section-head"><div><h2>Today&apos;s attendance</h2><p>Track and manage student presence in real time.</p></div><div className="section-actions"><button className="outline-button" onClick={exportCsv}>⇩ Export</button></div></div><div className="toolbar"><div className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students..." /></div><div className="filter-pills">{["All students", ...statuses].map((item) => <button key={item} className={filter === item ? "selected" : ""} onClick={() => setFilter(item)}>{item}{item === "All students" && <em>{records.length}</em>}</button>)}</div><button className="date-button" onClick={() => setNotice("Showing attendance for today")}>▣ Today <span>⌄</span></button></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>YEAR</th><th>CHECK-IN</th><th>STATUS</th><th aria-label="Actions" /></tr></thead><tbody>{filteredRecords.map((record) => <tr key={record._id}><td><div className="student-cell"><div className="student-avatar">{record.avatar || initials(record.name)}</div><div><strong>{record.name}</strong><small>{record.studentId}</small></div></div></td><td>{record.course}</td><td>{record.year}</td><td className={record.time === "—" ? "muted" : ""}>{record.time}</td><td><div className="status-wrap"><button className={`status ${record.status.toLowerCase()}`} onClick={() => setOpenMenu(openMenu === record._id ? null : record._id)}><i />{record.status}<span>⌄</span></button>{openMenu === record._id && <div className="status-menu">{statuses.map((status) => <button key={status} onClick={() => updateStatus(record, status)}>{status}</button>)}</div>}</div></td><td><div className="row-actions"><button className="row-more" aria-label={`Actions for ${record.name}`} onClick={() => setOpenMenu(openMenu === `actions-${record._id}` ? null : `actions-${record._id}`)}>•••</button>{openMenu === `actions-${record._id}` && <div className="action-menu"><button onClick={() => { setModal({ type: "edit", record }); setOpenMenu(null); }}>Edit student</button><button className="danger-action" onClick={() => deleteStudent(record)}>Delete student</button></div>}</div></td></tr>)}</tbody></table>{!filteredRecords.length && <div className="empty-state">No students match your search.</div>}</div><div className="table-footer"><span>Showing <b>{filteredRecords.length}</b> of <b>{records.length}</b> students</span></div></section>
        <p className="footer-note">Attendance data is automatically saved and synced across your campus workspace <span>•</span> Last synced just now</p>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}><form className="modal" onSubmit={submitStudent}><button type="button" className="modal-close" aria-label="Close dialog" onClick={() => setModal(null)}>×</button><p className="eyebrow">{modal.type === "edit" ? "EDIT RECORD" : "NEW RECORD"}</p><h2>{modal.type === "edit" ? "Edit student" : "Add a student"}</h2><p className="modal-copy">{modal.type === "edit" ? "Update this student's profile details." : "Create a student record and mark them present for today."}</p><label>Student ID<input name="studentId" defaultValue={modal.record?.studentId} placeholder="ST-1030" required /></label><label>Full name<input name="name" defaultValue={modal.record?.name} placeholder="e.g. Taylor Morgan" required /></label><label>Course<input name="course" defaultValue={modal.record?.course} placeholder="Computer Science" required /></label><label>Year<select name="year" defaultValue={modal.record?.year || "Year 1"}><option>Year 1</option><option>Year 2</option><option>Year 3</option><option>Year 4</option></select></label><button className="primary-button modal-submit">{modal.type === "edit" ? "Save changes" : "Add student"} <span>→</span></button></form></div>}
  </div>;
}

export default App;
