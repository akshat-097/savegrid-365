import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus, PiggyBank, Trash2, Pencil, Check, X, Sparkles, Dice5, History,
  Settings, Trophy, Flame, CalendarDays, ChevronDown, RotateCcw, Moon,
  Sun, WalletCards, Target, TrendingUp, AlertTriangle, Download, Upload
} from "lucide-react";
import "./styles.css";

const MAX = 365;
const TOTAL_GOAL = MAX * (MAX + 1) / 2;
const STORAGE = "savegrid365:v1";

const todayISO = () => new Date().toISOString().slice(0,10);
const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);

function makePiggy(name="My First Piggy Bank") {
  return {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
    entries: [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return { piggies:[makePiggy()], activeId:null, theme:"dark" };
    const s = JSON.parse(raw);
    if (!Array.isArray(s.piggies) || !s.piggies.length) s.piggies=[makePiggy()];
    if (!s.activeId) s.activeId=s.piggies[0].id;
    return s;
  } catch {
    return { piggies:[makePiggy()], activeId:null, theme:"dark" };
  }
}

function App() {
  const [state,setState] = useState(loadState);
  const [view,setView] = useState("dashboard");
  const [modal,setModal] = useState(null);
  const [toast,setToast] = useState("");
  const [dark,setDark] = useState(state.theme !== "light");
  const [search,setSearch] = useState("");

  useEffect(()=>localStorage.setItem(STORAGE,JSON.stringify(state)),[state]);
  useEffect(()=>document.documentElement.dataset.theme=dark?"dark":"light",[dark]);
  useEffect(()=>{
    if (!toast) return;
    const t=setTimeout(()=>setToast(""),2600); return ()=>clearTimeout(t);
  },[toast]);

  const active = state.piggies.find(p=>p.id===state.activeId) || state.piggies[0];
  const completed = new Set(active.entries.map(e=>e.number));
  const totalSaved = active.entries.reduce((a,e)=>a+e.number,0);
  const count = active.entries.length;
  const pct = count/MAX*100;
  const remaining = TOTAL_GOAL-totalSaved;

  function updatePiggy(id, fn) {
    setState(s=>({...s,piggies:s.piggies.map(p=>p.id===id?fn(p):p)}));
  }

  function addEntry(number, date=todayISO()) {
    if (!number || number<1 || number>MAX || completed.has(number)) return;
    updatePiggy(active.id,p=>({...p,entries:[...p.entries,{id:crypto.randomUUID(),number,date,createdAt:new Date().toISOString()}]}));
    setModal(null);
    setToast(`₹${number} saved — #${number} completed`);
  }

  function deleteEntry(id) {
    updatePiggy(active.id,p=>({...p,entries:p.entries.filter(e=>e.id!==id)}));
    setToast("Saving removed. That number is available again.");
  }

  function renamePiggy(id,name) {
    if (!name.trim()) return;
    updatePiggy(id,p=>({...p,name:name.trim()}));
    setModal(null); setToast("Piggy bank renamed.");
  }

  function createPiggy(name) {
    const p=makePiggy(name);
    setState(s=>({...s,piggies:[...s.piggies,p],activeId:p.id}));
    setModal(null); setToast("New piggy bank created.");
  }

  function removePiggy(id) {
    if (state.piggies.length===1) { setToast("Keep at least one piggy bank."); return; }
    const next=state.piggies.filter(p=>p.id!==id);
    setState(s=>({...s,piggies:next,activeId:state.activeId===id?next[0].id:state.activeId}));
    setModal(null); setToast("Piggy bank deleted.");
  }

  function randomPick() {
    const available=[];
    for(let i=1;i<=MAX;i++) if(!completed.has(i)) available.push(i);
    if(!available.length){setToast("This piggy bank is complete! 🎉");return;}
    const n=available[Math.floor(Math.random()*available.length)];
    setModal({type:"save",prefill:n});
  }

  function exportData() {
    const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
    a.download="savegrid-365-backup.json"; a.click(); URL.revokeObjectURL(a.href);
    setToast("Backup downloaded.");
  }

  function importData(e) {
    const file=e.target.files?.[0]; if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>{
      try {
        const s=JSON.parse(reader.result);
        if(!Array.isArray(s.piggies)) throw Error();
        setState(s); setDark(s.theme!=="light"); setToast("Backup restored.");
      } catch { setToast("That backup file is not valid."); }
    }; reader.readAsText(file);
    e.target.value="";
  }

  const filteredEntries=useMemo(()=>{
    const q=search.trim().toLowerCase();
    return [...active.entries].sort((a,b)=>b.date.localeCompare(a.date)).filter(e=>!q || String(e.number).includes(q)||e.date.includes(q));
  },[active.entries,search]);

  return <div className="app">
    <header className="topbar">
      <div className="brand" onClick={()=>setView("dashboard")}>
        <div className="brand-icon"><PiggyBank size={23}/></div>
        <div><b>SaveGrid</b><span>365</span></div>
      </div>
      <div className="top-actions">
        <button className="icon-btn" title="Toggle theme" onClick={()=>{setDark(v=>!v);setState(s=>({...s,theme:dark?"dark":"light"}))}}>
          {dark?<Sun size={18}/>:<Moon size={18}/>}
        </button>
        <button className="icon-btn" title="Settings" onClick={()=>setView("settings")}><Settings size={18}/></button>
      </div>
    </header>

    <main className="shell">
      <aside className="sidebar">
        <div className="sidebar-title">PIGGY BANKS <button className="mini-add" onClick={()=>setModal({type:"new"})}><Plus size={15}/></button></div>
        <div className="piggy-list">
          {state.piggies.map(p=>{
            const saved=p.entries.reduce((a,e)=>a+e.number,0);
            return <button key={p.id} className={`piggy-item ${p.id===active.id?"active":""}`} onClick={()=>{setState(s=>({...s,activeId:p.id}));setView("dashboard")}}>
              <span className="piggy-emoji">🐷</span>
              <span className="piggy-info"><b>{p.name}</b><small>{p.entries.length}/365 · {money(saved)}</small></span>
            </button>
          })}
        </div>
        <button className="new-piggy" onClick={()=>setModal({type:"new"})}><Plus size={17}/> New piggy bank</button>
        <div className="sidebar-bottom">
          <div className="total-card"><Trophy size={17}/><div><small>Maximum challenge</small><b>{money(TOTAL_GOAL)}</b></div></div>
          <p>Every number 1–365 can be completed once per piggy bank.</p>
        </div>
      </aside>

      <section className="content">
        <div className="mobile-piggy">
          <select value={active.id} onChange={e=>setState(s=>({...s,activeId:e.target.value}))}>
            {state.piggies.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <nav className="tabs">
          <button className={view==="dashboard"?"selected":""} onClick={()=>setView("dashboard")}><Target size={16}/> Challenge</button>
          <button className={view==="history"?"selected":""} onClick={()=>setView("history")}><History size={16}/> History</button>
          <button className={view==="settings"?"selected":""} onClick={()=>setView("settings")}><Settings size={16}/> Settings</button>
        </nav>

        {view==="dashboard" && <Dashboard active={active} completed={completed} totalSaved={totalSaved} count={count} pct={pct} remaining={remaining} onSave={n=>setModal({type:"save",prefill:n})} onRandom={randomPick} onRename={()=>setModal({type:"rename",piggy:active})} />}
        {view==="history" && <HistoryView entries={filteredEntries} search={search} setSearch={setSearch} onDelete={deleteEntry}/>}
        {view==="settings" && <SettingsView active={active} onRename={()=>setModal({type:"rename",piggy:active})} onDelete={()=>setModal({type:"delete",piggy:active})} onExport={exportData} onImport={importData} />}
      </section>
    </main>

    {modal && <Modal modal={modal} onClose={()=>setModal(null)} onSave={addEntry} onCreate={createPiggy} onRename={renamePiggy} onDelete={()=>removePiggy(modal.piggy.id)} completed={completed}/>}
    {toast && <div className="toast"><Check size={17}/>{toast}</div>}
  </div>
}

function Dashboard({active,completed,totalSaved,count,pct,remaining,onSave,onRandom,onRename}) {
  const todayDone = active.entries.some(e => e.date === todayISO());
  const streak = calculateStreak(active.entries);
  const avg = count ? totalSaved / count : 0;
  const available = MAX - count;
 async function shareProgress() {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;

  const ctx = canvas.getContext("2d");

  // Background
  const bg = ctx.createLinearGradient(0, 0, 1080, 1350);
  bg.addColorStop(0, "#020617");
  bg.addColorStop(0.55, "#07101c");
  bg.addColorStop(1, "#020617");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Green glow
  const glow = ctx.createRadialGradient(850, 120, 20, 850, 120, 500);
  glow.addColorStop(0, "rgba(57,255,104,0.18)");
  glow.addColorStop(1, "rgba(57,255,104,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 700);

  // Top accent
  const accent = ctx.createLinearGradient(0, 0, 1080, 0);
  accent.addColorStop(0, "#39ff68");
  accent.addColorStop(0.5, "#38bdf8");
  accent.addColorStop(1, "#a78bfa");

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1080, 8);

  // Brand
  ctx.fillStyle = "#39ff68";
  ctx.font = "bold 42px Arial";
  ctx.fillText("SaveGrid 365", 80, 110);

  ctx.fillStyle = "#64748b";
  ctx.font = "24px Arial";
  ctx.fillText(active.name, 80, 150);

  // Title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 52px Arial";
  ctx.fillText("My Savings Progress", 80, 255);

  // Main amount
  ctx.fillStyle = "#39ff68";
  ctx.font = "bold 100px Arial";
  ctx.fillText(money(totalSaved), 80, 390);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "26px Arial";
  ctx.fillText("saved", 85, 435);

  // Stats cards
  const cards = [
    {
      x: 80,
      title: "NUMBERS",
      value: `${count} / 365`,
    },
    {
      x: 385,
      title: "COMPLETE",
      value: `${pct.toFixed(1)}%`,
    },
    {
      x: 690,
      title: "STREAK",
      value: `🔥 ${streak} days`,
    },
  ];

  cards.forEach(card => {
    ctx.fillStyle = "#07101c";
    ctx.strokeStyle = "#172337";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(card.x, 520, 280, 170, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#64748b";
    ctx.font = "bold 18px Arial";
    ctx.fillText(card.title, card.x + 25, 560);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 32px Arial";
    ctx.fillText(card.value, card.x + 25, 620);
  });

  // Remaining
  ctx.fillStyle = "#07101c";
  ctx.strokeStyle = "rgba(57,255,104,0.2)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.roundRect(80, 735, 920, 130, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "24px Arial";
  ctx.fillText("Still to save", 115, 785);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 38px Arial";
  ctx.fillText(money(remaining), 115, 835);

  // Challenge message
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 38px Arial";
  ctx.fillText("Can you complete ₹66,795?", 80, 1000);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "25px Arial";
  ctx.fillText(
    "Pick a number. Save that amount. Complete all 365.",
    80,
    1050
  );

  // Footer
  ctx.fillStyle = "#172337";
  ctx.fillRect(80, 1130, 920, 2);

  ctx.fillStyle = "#39ff68";
  ctx.font = "bold 26px Arial";
  ctx.fillText("SAVEGRID 365", 80, 1190);

  ctx.fillStyle = "#64748b";
  ctx.font = "22px Arial";
  ctx.fillText("savegrid-365.github.io/savegrid-365", 80, 1230);

  // Create image
  canvas.toBlob(async blob => {
    if (!blob) return;

    const file = new File(
      [blob],
      "savegrid-365-progress.png",
      { type: "image/png" }
    );

    try {
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "My SaveGrid 365 Progress",
          text: "🎯 My SaveGrid 365 savings progress",
          files: [file],
        });

        return;
      }

      // Desktop fallback
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download = "savegrid-365-progress.png";
      a.click();

      URL.revokeObjectURL(url);

      alert("Progress card downloaded!");
    } catch (error) {
      console.log("Share cancelled:", error);
    }
  }, "image/png");
}

  const ranges = Array.from({ length: 15 }, (_, i) => ({
    start: i * 25 + 1,
    end: Math.min((i + 1) * 25, MAX),
  }));

  const [selectedRange, setSelectedRange] = useState(0);

  const currentRange = ranges[selectedRange];

  const numbers = Array.from(
    { length: currentRange.end - currentRange.start + 1 },
    (_, i) => currentRange.start + i
  );

  return (
    <div className="dashboard">

      <div className="hero">
        <div className="hero-info">
          <div className="eyebrow">CURRENT PIGGY BANK</div>

          <h1>
            {active.name}
            <button className="inline-edit" onClick={onRename}>
              <Pencil size={15}/>
            </button>
          </h1>

          <p>
            Pick any unused number. Save that amount somewhere.
            The app tracks the rest.
          </p>

          <button className="primary big" onClick={() => onSave(null)}>
            <Plus size={19}/>
            Save money
          </button>
          <button className="secondary share-progress-btn" onClick={shareProgress}>
  <Sparkles size={17}/>
  Share Progress
</button>
        </div>

        <div className="hero-summary">
          <div className="hero-total">
            <span>TOTAL SAVED</span>
            <strong>{money(totalSaved)}</strong>
            <small>of {money(TOTAL_GOAL)}</small>
          </div>

          <div
            className="hero-ring"
            style={{
              "--progress": `${pct * 3.6}deg`
            }}
          >
            <div className="hero-ring-inner">
              <strong>{pct.toFixed(1)}%</strong>
              <span>Complete</span>
            </div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <Stat
          icon={<WalletCards/>}
          label="Saved so far"
          value={money(totalSaved)}
          sub={`of ${money(TOTAL_GOAL)}`}
        />

        <Stat
          icon={<Target/>}
          label="Numbers completed"
          value={`${count} / ${MAX}`}
          sub={`${pct.toFixed(1)}% complete`}
        />

        <Stat
          icon={<Flame/>}
          label="Saving streak"
          value={`${streak} day${streak === 1 ? "" : "s"}`}
          sub={todayDone ? "Saved today ✓" : "Not saved today"}
        />

        <Stat
          icon={<TrendingUp/>}
          label="Average saving"
          value={money(avg)}
          sub={`${available} numbers remaining`}
        />
      </div>

      <div className="progress-card">
        <div className="progress-head">
          <div>
            <b>Challenge progress</b>
            <span>{money(remaining)} remaining</span>
          </div>

          <strong>{pct.toFixed(1)}%</strong>
        </div>

        <div className="progress">
          <i style={{ width: `${pct}%` }}/>
        </div>

        <div className="progress-foot">
          <span>{count} completed</span>
          <span>Goal: {money(TOTAL_GOAL)}</span>
        </div>
      </div>
      {count < MAX && (
  <div className="suggestion-card">
    <div className="suggestion-icon">
      <Target size={20}/>
    </div>

    <div className="suggestion-content">
      <span className="eyebrow">TODAY'S SUGGESTION</span>

      <h3>Try saving ₹{getDailySuggestion(completed)}</h3>

      <p>
        Number #{getDailySuggestion(completed)} is still available.
        A small saving today keeps your challenge moving.
      </p>
    </div>

    <button
      className="primary suggestion-button"
      onClick={() => onSave(getDailySuggestion(completed))}
    >
      Save ₹{getDailySuggestion(completed)}
    </button>
  </div>
)}
    

      <div className="section-head">
        <div>
          <h2>Choose your saving</h2>
          <p>
            Pick a number from the range below. Completed numbers are locked.
          </p>
        </div>

        <button className="secondary" onClick={onRandom}>
          <Dice5 size={17}/>
          Lucky pick
        </button>
      </div>

      <div className="range-selector">
        {ranges.map((range, index) => {
          const rangeCompleted = numbersCompletedInRange(
            range.start,
            range.end,
            completed
          );

          return (
            <button
              key={range.start}
              className={`range-chip ${
                selectedRange === index ? "active" : ""
              }`}
              onClick={() => setSelectedRange(index)}
            >
              <span>
                {range.start}–{range.end}
              </span>

              <small>
                {rangeCompleted}/{range.end - range.start + 1}
              </small>
            </button>
          );
        })}
      </div>

      <div className="active-range-head">
        <div>
          <span className="eyebrow">CURRENT RANGE</span>
          <h3>
            {currentRange.start}–{currentRange.end}
          </h3>
        </div>

        <span className="range-progress">
          {numbers.filter(n => completed.has(n)).length}/{numbers.length} saved
        </span>
      </div>

      <div className="number-grid grouped-number-grid">
        {numbers.map(n => {
          const done = completed.has(n);

          return (
            <button
              key={n}
              disabled={done}
              className={`number ${done ? "done" : ""}`}
              onClick={() => onSave(n)}
              title={
                done
                  ? `₹${n} already saved`
                  : `Save ₹${n}`
              }
            >
              {done ? <Check size={18}/> : n}
            </button>
          );
        })}
      </div>
      {/* Achievements */}
<div className="achievements-section">
  <div className="section-head achievement-head">
    <div>
      <div className="eyebrow">YOUR MILESTONES</div>
      <h2>Achievements</h2>
      <p>Keep saving and unlock new milestones.</p>
    </div>
  </div>

  <div className="achievement-grid">

    <Achievement
      icon="🌱"
      title="First Step"
      description="Complete your first number"
      unlocked={count >= 1}
    />

    <Achievement
      icon="💯"
      title="₹100 Saved"
      description="Save at least ₹100"
      unlocked={totalSaved >= 100}
    />

    <Achievement
      icon="🎯"
      title="25 Numbers"
      description="Complete 25 numbers"
      unlocked={count >= 25}
    />

    <Achievement
      icon="🔥"
      title="7 Day Streak"
      description="Save for 7 consecutive days"
      unlocked={streak >= 7}
    />

    <Achievement
      icon="💎"
      title="100 Numbers"
      description="Complete 100 numbers"
      unlocked={count >= 100}
    />

    <Achievement
      icon="👑"
      title="Challenge Complete"
      description="Complete all 365 numbers"
      unlocked={count === MAX}
    />

  </div>
</div>
      {count === MAX && (
        <div className="complete-banner">
          <Sparkles/>

          <div>
            <b>Challenge complete!</b>
            <span>
              You saved the full {money(TOTAL_GOAL)} across all 365 numbers.
            </span>
          </div>

          <Trophy/>
        </div>
      )}

    </div>
  );
}


function numbersCompletedInRange(start, end, completed) {
  let total = 0;

  for (let n = start; n <= end; n++) {
    if (completed.has(n)) total++;
  }


  return total;
}
function getDailySuggestion(completed) {
  const available = [];

  for (let n = 1; n <= MAX; n++) {
    if (!completed.has(n)) {
      available.push(n);
    }
  }

  if (!available.length) return null;

  const today = new Date();

  const daySeed =
    today.getFullYear() * 1000 +
    today.getMonth() * 50 +
    today.getDate();

  return available[daySeed % available.length];
}

function Achievement({icon,title,description,unlocked}) {
  return (
    <div className={`achievement ${unlocked ? "unlocked" : "locked"}`}>
      <div className="achievement-icon">
        {unlocked ? icon : "🔒"}
      </div>

      <div>
        <b>{title}</b>
        <span>{description}</span>
      </div>

      {unlocked && <Check size={17}/>}
    </div>
  );
}
function Stat({icon,label,value,sub}) {
  return <div className="stat"><div className="stat-icon">{React.cloneElement(icon,{size:18})}</div><div><small>{label}</small><b>{value}</b><span>{sub}</span></div></div>
}

function HistoryView({entries,search,setSearch,onDelete}) {
  const total = entries.reduce((a,e) => a + e.number, 0);
  const count = entries.length;

  const largest = entries.length
    ? Math.max(...entries.map(e => e.number))
    : 0;

  const smallest = entries.length
    ? Math.min(...entries.map(e => e.number))
    : 0;

  const average = count ? Math.round(total / count) : 0;

  return (
    <div className="history">

      <div className="page-head">
        <div>
          <div className="eyebrow">YOUR JOURNAL</div>
          <h1>Saving history</h1>
          <p>Every saving you've recorded in this piggy bank.</p>
        </div>

        <div className="history-total">
          {money(total)} shown
        </div>
      </div>


      <div className="history-stats">

        <div className="history-stat">
          <span>Saved</span>
          <b>{money(total)}</b>
        </div>

        <div className="history-stat">
          <span>Savings</span>
          <b>{count}</b>
        </div>

        <div className="history-stat">
          <span>Largest</span>
          <b>{largest ? money(largest) : "₹0"}</b>
        </div>

        <div className="history-stat">
          <span>Average</span>
          <b>{average ? money(average) : "₹0"}</b>
        </div>

      </div>


      <input
        className="search"
        placeholder="Search by amount or date…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />


      {!entries.length ? (
        <div className="empty">
          <History size={36}/>
          <h3>No savings yet</h3>
          <p>
            Pick a number from the Challenge tab to start your history.
          </p>
        </div>
      ) : (

        <div className="history-list">

          {entries.map(e => (
            <div className="history-row" key={e.id}>

              <div className="history-number">
                #{e.number}
              </div>

              <div className="history-main">
                <b>{money(e.number)}</b>

                <span>
                  {new Date(e.date + "T12:00:00").toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric"
                    }
                  )}
                </span>
              </div>

              <button
                className="danger-ghost"
                onClick={() => onDelete(e.id)}
                title="Remove saving"
              >
                <Trash2 size={17}/>
              </button>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}
function SettingsView({active,onRename,onDelete,onExport,onImport}) {
  return <div className="settings-page">
    <div className="page-head"><div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Manage this piggy bank and your local data.</p></div></div>
    <div className="settings-card">
      <div className="setting"><div><b>{active.name}</b><span>Rename this piggy bank.</span></div><button className="secondary" onClick={onRename}><Pencil size={16}/> Rename</button></div>
      <div className="setting"><div><b>Backup your data</b><span>Export a JSON backup you can keep safely.</span></div><button className="secondary" onClick={onExport}><Download size={16}/> Export</button></div>
      <div className="setting"><div><b>Restore backup</b><span>Import a previously exported SaveGrid backup.</span></div><label className="secondary file-btn"><Upload size={16}/> Import<input type="file" accept=".json,application/json" onChange={onImport}/></label></div>
      <div className="setting danger-setting"><div><b>Delete piggy bank</b><span>Removes this piggy bank and all its entries.</span></div><button className="danger" onClick={onDelete}><Trash2 size={16}/> Delete</button></div>
    </div>
    <div className="info-card"><AlertTriangle size={18}/><div><b>Privacy first</b><p>Your savings records are stored locally in this browser. There is no payment integration and no money moves through SaveGrid.</p></div></div>
  </div>
}

function Modal({modal,onClose,onSave,onCreate,onRename,onDelete,completed}) {
  const [value,setValue]=useState(modal.prefill||"");
  const [name,setName]=useState(modal.piggy?.name||"");
  const [date,setDate]=useState(todayISO());
  const [error,setError]=useState("");

  if(modal.type==="save") {
    const n=Number(value);
    const valid=n>=1&&n<=MAX&&Number.isInteger(n)&&!completed.has(n);
    return <Overlay onClose={onClose}><div className="modal"><div className="modal-icon"><PiggyBank/></div><h2>{modal.prefill ? "Lucky pick!" : "Enter number"}</h2>

<p>
  {modal.prefill
    ? `Your randomly selected unused number is ₹${modal.prefill}.`
    : "Enter any unused challenge number from ₹1 to ₹365."}
</p>

<label className="field-label">Challenge number</label><div className="amount-input"><span>₹</span><input autoFocus type="number" min="1" max="365" value={value} onChange={e=>setValue(e.target.value)} placeholder="122"/></div>
      <label className="field-label">Date</label><input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
      {value && !valid && <div className="error">Enter an unused whole number from 1 to 365.</div>}
      <div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={!valid} onClick={()=>onSave(n,date)}>Confirm saving</button></div>
    </div></Overlay>
  }

  if(modal.type==="new") return <Overlay onClose={onClose}><div className="modal"><div className="modal-icon"><Plus/></div><h2>New piggy bank</h2><p>Each piggy bank has its own independent 1–365 challenge.</p><label className="field-label">Name</label><input autoFocus className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. New Laptop"/><div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={!name.trim()} onClick={()=>onCreate(name)}>Create piggy bank</button></div></div></Overlay>

  if(modal.type==="rename") return <Overlay onClose={onClose}><div className="modal"><div className="modal-icon"><Pencil/></div><h2>Rename piggy bank</h2><label className="field-label">Name</label><input autoFocus className="input" value={name} onChange={e=>setName(e.target.value)}/><div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={!name.trim()} onClick={()=>onRename(modal.piggy.id,name)}>Save name</button></div></div></Overlay>

  if(modal.type==="delete") return <Overlay onClose={onClose}><div className="modal"><div className="modal-icon danger-icon"><Trash2/></div><h2>Delete this piggy bank?</h2><p>This will permanently remove <b>{modal.piggy.name}</b> and all {modal.piggy.entries.length} savings records from this browser.</p><div className="modal-actions"><button className="secondary" onClick={onClose}>Keep it</button><button className="danger" onClick={onDelete}>Yes, delete</button></div></div></Overlay>
}

function Overlay({children,onClose}) {
  return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>{children}</div>
}

function calculateStreak(entries) {
  const dates=new Set(entries.map(e=>e.date));
  let d=new Date(); d.setHours(0,0,0,0); let streak=0;
  while(dates.has(d.toISOString().slice(0,10))){streak++;d.setDate(d.getDate()-1)}
  return streak;
}

if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/savegrid-365/sw.js").catch(() => {}));
createRoot(document.getElementById("root")).render(<App/>);
