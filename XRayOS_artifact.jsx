import { useState, useRef, useEffect, useReducer } from "react";

const getTime = () => new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
const getDate = () => new Date().toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

function generateCanvasImage(seed, w = 300, h = 220) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  const rng = (n) => { let x = Math.sin(seed * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  const themes = [["#0d1b2a","#1b4f72","#2e86ab"],["#1a0a0a","#6b1e1e","#e74c3c"],["#0a1a0a","#1e6b3a","#27ae60"],["#1a1a0a","#6b5e1e","#f39c12"],["#1a0a1a","#5e1e6b","#9b59b6"],["#0a1a1a","#1e5e6b","#1abc9c"]];
  const th = themes[seed % themes.length];
  const g = ctx.createLinearGradient(0,0,w,h);
  g.addColorStop(0,th[0]); g.addColorStop(.5,th[1]); g.addColorStop(1,th[2]);
  ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
  for (let i=0;i<8;i++) { ctx.globalAlpha=0.15+rng(i)*0.25; ctx.fillStyle=th[2]; ctx.beginPath(); ctx.arc(rng(i*2)*w,rng(i*3)*h,20+rng(i*4)*80,0,Math.PI*2); ctx.fill(); }
  ctx.globalAlpha=1;
  return canvas.toDataURL("image/jpeg",0.85);
}

const I = ({ n, s=22, c="currentColor" }) => ({
  folder:  <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z"/></svg>,
  file:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  edit:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  save:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  camera:  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  gallery: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>,
  calc:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><circle cx="8" cy="12" r="1" fill={c}/><circle cx="12" cy="12" r="1" fill={c}/><circle cx="16" cy="12" r="1" fill={c}/><circle cx="8" cy="16" r="1" fill={c}/><circle cx="12" cy="16" r="1" fill={c}/><rect x="14" y="14" width="4" height="4" rx="0.5" fill={c} stroke="none"/></svg>,
  task:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  settings:<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l-.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  back:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>,
  trash:   <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>,
  close:   <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  chevron: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
  flip:    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 .49-3.95"/></svg>,
}[n] || null);

// ── Filesystem ──
const INIT_FS = {
  root:      { id:"root",      type:"dir",  name:"XRay",         children:["docs","photos","downloads","trash"], parent:null },
  docs:      { id:"docs",      type:"dir",  name:"Документи",    children:["readme","notes"], parent:"root" },
  photos:    { id:"photos",    type:"dir",  name:"Фотографії",   children:["img1","img2","img3"], parent:"root" },
  downloads: { id:"downloads", type:"dir",  name:"Завантаження", children:[], parent:"root" },
  trash:     { id:"trash",     type:"dir",  name:"Кошик",        children:[], parent:"root" },
  readme:    { id:"readme",    type:"file", name:"readme.txt",   content:"Ласкаво просимо до XRay OS!\n\nВерсія 2.0 — Cyan Edition\n\nМожливості:\n• Файловий менеджер\n• Текстовий редактор\n• Камера (реальна!)\n• Галерея\n• Калькулятор\n• Термінал", parent:"docs" },
  notes:     { id:"notes",     type:"file", name:"notes.txt",    content:"📝 Нотатки:\n\nЦей файл можна редагувати!\nВідкрий у текстовому редакторі.", parent:"docs" },
  img1:      { id:"img1",      type:"image",name:"захід.jpg",    seed:2, parent:"photos" },
  img2:      { id:"img2",      type:"image",name:"місто.jpg",    seed:5, parent:"photos" },
  img3:      { id:"img3",      type:"image",name:"природа.jpg",  seed:3, parent:"photos" },
};

function fsReducer(state, action) {
  switch (action.type) {
    case "CREATE_FILE": { const id=uid(); return { ...state, [action.parent]:{ ...state[action.parent], children:[...state[action.parent].children,id] }, [id]:{ id, type:"file", name:action.name, content:"", parent:action.parent } }; }
    case "CREATE_DIR":  { const id=uid(); return { ...state, [action.parent]:{ ...state[action.parent], children:[...state[action.parent].children,id] }, [id]:{ id, type:"dir",  name:action.name, children:[], parent:action.parent } }; }
    case "ADD_IMAGE":   { const id=uid(); return { ...state, [action.parent]:{ ...state[action.parent], children:[...state[action.parent].children,id] }, [id]:{ id, type:"image", name:action.name, dataUrl:action.dataUrl, parent:action.parent } }; }
    case "WRITE":   return { ...state, [action.id]:{ ...state[action.id], content:action.content } };
    case "RENAME":  return { ...state, [action.id]:{ ...state[action.id], name:action.name } };
    case "DELETE":  { const node=state[action.id]; if(!node) return state; const next={ ...state, [node.parent]:{ ...state[node.parent], children:state[node.parent].children.filter(c=>c!==action.id) } }; delete next[action.id]; return next; }
    default: return state;
  }
}

// ── CAMERA ──
function Camera({ onCapture }) {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [ready,    setReady]    = useState(false);
  const [captured, setCaptured] = useState(null);
  const [error,    setError]    = useState(null);
  const [flash,    setFlash]    = useState(false);
  const [facing,   setFacing]   = useState("environment");
  const [starting, setStarting] = useState(false);

  const startCamera = async (face) => {
    setStarting(true);
    streamRef.current?.getTracks().forEach(t => t.stop());
    setReady(false); setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: face }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => { setReady(true); setStarting(false); };
      }
    } catch (e) {
      setStarting(false);
      if (e.name === "NotAllowedError" || e.name === "PermissionDeniedError")
        setError("blocked");
      else if (e.name === "NotFoundError")
        setError("nofound");
      else
        setError(e.message);
    }
  };

  useEffect(() => {
    startCamera(facing);
    return () => streamRef.current?.getTracks().forEach(t => t.stop());
  }, []);

  const flip = () => {
    const next = facing === "environment" ? "user" : "environment";
    setFacing(next); startCamera(next);
  };

  const shoot = () => {
    if (!videoRef.current || !canvasRef.current || !ready) return;
    const v = videoRef.current, c = canvasRef.current;
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    setCaptured(c.toDataURL("image/jpeg", 0.92));
    setFlash(true); setTimeout(() => setFlash(false), 150);
  };

  if (error === "blocked") return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16, padding:28, background:"#000", height:"100%" }}>
      <div style={{ fontSize:52 }}>📷</div>
      <div style={{ color:"#00d4ff", fontSize:16, fontWeight:700, textAlign:"center" }}>Потрібен доступ до камери</div>
      <div style={{ background:"#0d2030", borderRadius:14, padding:16, width:"100%" }}>
        <div style={{ color:"#7fcfdf", fontSize:13, lineHeight:2 }}>
          <div>📱 <b style={{color:"#00d4ff"}}>iPhone/Safari:</b></div>
          <div style={{paddingLeft:20, color:"#5a8090"}}>Налаштування → Safari → Камера → Дозволити</div>
          <div style={{marginTop:8}}>🤖 <b style={{color:"#00d4ff"}}>Android/Chrome:</b></div>
          <div style={{paddingLeft:20, color:"#5a8090"}}>Торкніться 🔒 в адресному рядку → Камера → Дозволити</div>
          <div style={{marginTop:8}}>💻 <b style={{color:"#00d4ff"}}>Комп'ютер:</b></div>
          <div style={{paddingLeft:20, color:"#5a8090"}}>Клікніть 🔒 або 📷 поруч з адресою → Дозволити камеру</div>
        </div>
      </div>
      <button onClick={() => startCamera(facing)} style={{ background:"#00d4ff", border:"none", borderRadius:12, color:"#000", fontWeight:700, fontSize:14, padding:"12px 28px", cursor:"pointer" }}>
        🔄 Спробувати знову
      </button>
    </div>
  );

  if (error === "nofound") return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:14, padding:28, background:"#000", height:"100%" }}>
      <div style={{ fontSize:48 }}>🚫</div>
      <div style={{ color:"#f87171", fontSize:15, textAlign:"center" }}>Камера не знайдена</div>
      <div style={{ color:"#5a8090", fontSize:13, textAlign:"center" }}>Переконайтесь що камера підключена і не використовується іншим додатком</div>
    </div>
  );

  if (error) return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:14, padding:28, background:"#000", height:"100%" }}>
      <div style={{ fontSize:48 }}>⚠️</div>
      <div style={{ color:"#f87171", fontSize:14, textAlign:"center" }}>{error}</div>
      <button onClick={() => startCamera(facing)} style={{ background:"#00d4ff", border:"none", borderRadius:10, color:"#000", fontWeight:700, fontSize:13, padding:"10px 24px", cursor:"pointer" }}>Спробувати знову</button>
    </div>
  );

  if (captured) return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#000" }}>
      <img src={captured} alt="preview" style={{ flex:1, objectFit:"contain" }}/>
      <div style={{ display:"flex", gap:12, padding:"14px 16px", background:"rgba(0,0,0,0.9)" }}>
        <button onClick={() => setCaptured(null)} style={{ flex:1, background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:12, color:"#ccc", fontSize:14, padding:"11px", cursor:"pointer" }}>🗑 Відмінити</button>
        <button onClick={() => { onCapture(captured); setCaptured(null); }} style={{ flex:2, background:"#00d4ff", border:"none", borderRadius:12, color:"#000", fontWeight:700, fontSize:14, padding:"11px", cursor:"pointer" }}>💾 Зберегти</button>
      </div>
    </div>
  );

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#000", position:"relative" }}>
      <style>{`@keyframes flashAnim{0%{opacity:.9}100%{opacity:0}}`}</style>
      {flash && <div style={{ position:"absolute", inset:0, background:"#fff", zIndex:50, animation:"flashAnim .15s forwards", pointerEvents:"none" }}/>}
      <canvas ref={canvasRef} style={{ display:"none" }}/>

      {/* Video */}
      <div style={{ flex:1, position:"relative", overflow:"hidden" }}>
        <video ref={videoRef} autoPlay playsInline muted style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>

        {/* Loading overlay */}
        {(starting || !ready) && !error && (
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.7)" }}>
            <div style={{ color:"#00d4ff", fontSize:14 }}>Вмикаю камеру...</div>
          </div>
        )}

        {/* Corner brackets */}
        {ready && (
          <div style={{ position:"absolute", inset:0, pointerEvents:"none" }}>
            {[{top:"15%",left:"8%",borderTop:"2px solid #00d4ff",borderLeft:"2px solid #00d4ff"},{top:"15%",right:"8%",borderTop:"2px solid #00d4ff",borderRight:"2px solid #00d4ff"},{bottom:"28%",left:"8%",borderBottom:"2px solid #00d4ff",borderLeft:"2px solid #00d4ff"},{bottom:"28%",right:"8%",borderBottom:"2px solid #00d4ff",borderRight:"2px solid #00d4ff"}].map((style,i)=>(
              <div key={i} style={{ position:"absolute", width:26, height:26, ...style }}/>
            ))}
            <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-110%)", width:24, height:24 }}>
              <div style={{ position:"absolute", top:"50%", left:0, right:0, height:1, background:"rgba(0,212,255,0.6)", transform:"translateY(-50%)" }}/>
              <div style={{ position:"absolute", top:0, bottom:0, left:"50%", width:1, background:"rgba(0,212,255,0.6)", transform:"translateX(-50%)" }}/>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ padding:"16px 0 24px", display:"flex", alignItems:"center", justifyContent:"space-around", background:"rgba(0,0,0,0.85)", flexShrink:0 }}>
        <button onClick={flip} style={{ width:48, height:48, borderRadius:"50%", background:"rgba(255,255,255,0.1)", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <I n="flip" s={22} c="#fff"/>
        </button>
        <button onClick={shoot} disabled={!ready}
          style={{ width:74, height:74, borderRadius:"50%", border:"3px solid #00d4ff", background:"transparent", cursor:ready?"pointer":"not-allowed", padding:5, boxShadow:ready?"0 0 24px rgba(0,212,255,0.5)":"none", transition:"all .2s" }}
          onTouchStart={e=>{ if(ready){ e.currentTarget.style.transform="scale(0.9)"; }}}
          onTouchEnd={e=>e.currentTarget.style.transform=""}>
          <div style={{ width:"100%", height:"100%", borderRadius:"50%", background:ready?"#00d4ff":"#222", transition:"background .2s" }}/>
        </button>
        <div style={{ width:48 }}/>
      </div>
    </div>
  );
}

// ── GALLERY ──
function Gallery({ fs }) {
  const [viewing, setViewing] = useState(null);
  const images = Object.values(fs).filter(n => n.type === "image");
  const getUrl = (n) => n.dataUrl || generateCanvasImage(n.seed||1);
  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#080c10" }}>
      {viewing ? (
        <div style={{ flex:1, display:"flex", flexDirection:"column" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", background:"rgba(0,0,0,0.6)", flexShrink:0 }}>
            <button onClick={()=>setViewing(null)} style={{ background:"none", border:"none", cursor:"pointer" }}><I n="back" s={22} c="#00d4ff"/></button>
            <span style={{ color:"#e0f7ff", fontSize:15 }}>{viewing.name}</span>
          </div>
          <img src={getUrl(viewing)} alt={viewing.name} style={{ flex:1, objectFit:"contain", background:"#000" }}/>
        </div>
      ) : (
        <>
          <div style={{ padding:"12px 14px 6px" }}>
            <div style={{ color:"#e0f7ff", fontSize:18, fontWeight:600 }}>Галерея</div>
            <div style={{ color:"#3a6070", fontSize:12 }}>{images.length} фото</div>
          </div>
          {images.length === 0 ? (
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
              <div style={{ fontSize:52 }}>🖼</div>
              <div style={{ color:"#2a5060", fontSize:14 }}>Немає фотографій</div>
              <div style={{ color:"#1a3040", fontSize:12 }}>Зробіть фото у Камері</div>
            </div>
          ) : (
            <div style={{ flex:1, overflowY:"auto", padding:"0 8px 8px" }}>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:3 }}>
                {images.map(img=>(
                  <div key={img.id} onClick={()=>setViewing(img)} style={{ aspectRatio:"1", overflow:"hidden", borderRadius:4, cursor:"pointer" }}>
                    <img src={getUrl(img)} alt={img.name} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── FILE MANAGER ──
function FileManager({ fs, dispatch, onOpenInEditor }) {
  const [stack,setStack]=useState(["root"]);
  const [viewing,setViewing]=useState(null);
  const [creating,setCreating]=useState(null);
  const [newName,setNewName]=useState("");
  const curId=stack[stack.length-1], current=fs[curId];
  const children=current?.children?.map(id=>fs[id]).filter(Boolean)||[];
  const back=()=>{ if(viewing){setViewing(null);return;} if(stack.length>1)setStack(stack.slice(0,-1)); };
  const open=(node)=>{ if(node.type==="dir")setStack([...stack,node.id]); else setViewing(node); };
  const confirm=()=>{ const name=newName.trim(); if(!name)return; dispatch({type:creating==="file"?"CREATE_FILE":"CREATE_DIR",parent:curId,name:creating==="file"&&!name.includes(".")?name+".txt":name}); setCreating(null);setNewName(""); };
  const getUrl=(n)=>n.dataUrl||generateCanvasImage(n.seed||1,280,180);
  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#080c10" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", borderBottom:"1px solid #0d2030", flexShrink:0 }}>
        <button onClick={back} style={{ background:"none", border:"none", cursor:"pointer", opacity:stack.length>1||viewing?1:0.25 }}><I n="back" s={20} c="#00d4ff"/></button>
        <div style={{ flex:1, color:"#3a8fa8", fontSize:12, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{viewing?viewing.name:stack.map(id=>fs[id]?.name||"?").join(" › ")}</div>
        {!viewing&&<div style={{ display:"flex", gap:6 }}>
          <button onClick={()=>{setCreating("file");setNewName("");}} style={{ background:"rgba(0,212,255,0.1)", border:"1px solid rgba(0,212,255,0.35)", borderRadius:8, padding:"4px 10px", cursor:"pointer", color:"#00d4ff", fontSize:12 }}>+ Файл</button>
          <button onClick={()=>{setCreating("dir");setNewName("");}}  style={{ background:"rgba(246,173,85,0.1)", border:"1px solid rgba(246,173,85,0.35)", borderRadius:8, padding:"4px 10px", cursor:"pointer", color:"#f6ad55", fontSize:12 }}>+ Папка</button>
        </div>}
      </div>
      {creating&&(
        <div style={{ display:"flex", gap:8, alignItems:"center", padding:"10px 14px", background:"#0d2030", borderBottom:"1px solid #0d3050", flexShrink:0 }}>
          <span>{creating==="file"?"📄":"📁"}</span>
          <input autoFocus value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")confirm();if(e.key==="Escape")setCreating(null);}} placeholder={creating==="file"?"назва.txt":"Нова папка"} style={{ flex:1, background:"#080c10", border:"1px solid #00d4ff", borderRadius:8, padding:"6px 10px", color:"#e0f7ff", fontSize:13, outline:"none" }}/>
          <button onClick={confirm} style={{ background:"#00d4ff", border:"none", borderRadius:8, padding:"6px 12px", color:"#000", fontWeight:700, cursor:"pointer" }}>✓</button>
          <button onClick={()=>setCreating(null)} style={{ background:"none", border:"none", cursor:"pointer" }}><I n="close" s={16} c="#555"/></button>
        </div>
      )}
      <div style={{ flex:1, overflowY:"auto", padding:12 }}>
        {viewing?(
          <div>
            {viewing.type==="image"?<img src={getUrl(viewing)} alt={viewing.name} style={{ width:"100%", borderRadius:12, marginBottom:12 }}/>:(
              <>
                <div style={{ background:"#0d2030", borderRadius:12, padding:16, color:"#a0ccd8", fontSize:13, fontFamily:"monospace", whiteSpace:"pre-wrap", lineHeight:1.9, border:"1px solid #0d3050", marginBottom:12 }}>{viewing.content||"(порожній файл)"}</div>
                <button onClick={()=>onOpenInEditor&&onOpenInEditor(viewing.id)} style={{ width:"100%", background:"rgba(0,212,255,0.12)", border:"1px solid rgba(0,212,255,0.4)", borderRadius:12, color:"#00d4ff", fontWeight:700, fontSize:14, padding:"12px", cursor:"pointer" }}>✏️ Редагувати</button>
              </>
            )}
          </div>
        ):children.length===0?(
          <div style={{ textAlign:"center", color:"#1a3040", marginTop:50, fontSize:14 }}>Порожня папка</div>
        ):children.map(node=>(
          <div key={node.id} onClick={()=>open(node)} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 12px", borderRadius:10, marginBottom:4, background:"#0d1820", border:"1px solid #0d2030", cursor:"pointer" }}
            onTouchStart={e=>e.currentTarget.style.background="#0d2838"} onTouchEnd={e=>e.currentTarget.style.background="#0d1820"}>
            {node.type==="image"?<div style={{ width:38, height:38, borderRadius:6, overflow:"hidden", flexShrink:0 }}><img src={getUrl(node)} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }}/></div>:<I n={node.type==="dir"?"folder":"file"} s={28} c={node.type==="dir"?"#f6ad55":"#90cdf4"}/>}
            <div style={{ flex:1 }}>
              <div style={{ color:"#cce8f0", fontSize:14 }}>{node.name}</div>
              <div style={{ color:"#1a4050", fontSize:11 }}>{node.type==="dir"?`${node.children?.length||0} елем.`:node.type==="image"?"зображення":`${(node.content||"").length} симв.`}</div>
            </div>
            {node.type==="dir"&&<I n="chevron" s={16} c="#1a4050"/>}
            <button onClick={e=>{e.stopPropagation();dispatch({type:"DELETE",id:node.id});}} style={{ background:"none", border:"none", cursor:"pointer", padding:4, opacity:0.35 }}><I n="trash" s={16} c="#f87171"/></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── TEXT EDITOR ──
function TextEditor({ fs, dispatch, openFileId }) {
  const [fileId,setFileId]=useState(openFileId||null);
  const [content,setContent]=useState("");
  const [fname,setFname]=useState("");
  const [saved,setSaved]=useState(true);
  const [picking,setPicking]=useState(!openFileId);
  const textFiles=Object.values(fs).filter(n=>n.type==="file");
  useEffect(()=>{ if(openFileId&&fs[openFileId]){ setFileId(openFileId); setContent(fs[openFileId].content||""); setFname(fs[openFileId].name); setPicking(false); setSaved(true); } },[openFileId]);
  const openFile=(id)=>{ setFileId(id); setContent(fs[id].content||""); setFname(fs[id].name); setPicking(false); setSaved(true); };
  const save=()=>{ if(!fileId)return; dispatch({type:"WRITE",id:fileId,content}); setSaved(true); };
  const newFile=()=>{ const id=uid(),name=`новий_${Date.now().toString(36)}.txt`; dispatch({type:"CREATE_FILE",parent:"docs",name}); setTimeout(()=>{ setFileId(id); setContent(""); setFname(name); setPicking(false); setSaved(true); },50); };
  const words=content.trim()?content.trim().split(/\s+/).length:0;
  if(picking)return(
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#030810" }}>
      <div style={{ padding:"14px 16px", borderBottom:"1px solid #0d2030" }}>
        <div style={{ color:"#00d4ff", fontSize:16, fontWeight:700 }}>Текстовий редактор</div>
        <div style={{ color:"#2a5060", fontSize:12, marginTop:2 }}>Виберіть або створіть файл</div>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:12 }}>
        <button onClick={newFile} style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"13px 14px", borderRadius:12, background:"rgba(0,212,255,0.08)", border:"1px dashed rgba(0,212,255,0.4)", cursor:"pointer", marginBottom:10 }}>
          <span style={{ fontSize:22 }}>➕</span><span style={{ color:"#00d4ff", fontSize:14 }}>Новий файл</span>
        </button>
        {textFiles.map(f=>(
          <div key={f.id} onClick={()=>openFile(f.id)} style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 14px", borderRadius:12, marginBottom:4, background:"#0d1820", border:"1px solid #0d2030", cursor:"pointer" }}
            onTouchStart={e=>e.currentTarget.style.background="#0d2838"} onTouchEnd={e=>e.currentTarget.style.background="#0d1820"}>
            <I n="file" s={24} c="#90cdf4"/>
            <div><div style={{ color:"#cce8f0", fontSize:14 }}>{f.name}</div><div style={{ color:"#2a5060", fontSize:11 }}>{(f.content||"").length} символів</div></div>
          </div>
        ))}
      </div>
    </div>
  );
  return(
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#030810" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px", borderBottom:"1px solid #0d2030", flexShrink:0 }}>
        <button onClick={()=>setPicking(true)} style={{ background:"none", border:"none", cursor:"pointer" }}><I n="back" s={18} c="#00d4ff"/></button>
        <input value={fname} onChange={e=>{setFname(e.target.value);setSaved(false);}} onBlur={()=>fileId&&dispatch({type:"RENAME",id:fileId,name:fname})} style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#e0f7ff", fontSize:14 }}/>
        <div style={{ display:"flex", gap:6, alignItems:"center" }}>
          {!saved&&<span style={{ color:"#f6ad55", fontSize:11 }}>●</span>}
          <button onClick={save} style={{ background:"#00d4ff", border:"none", borderRadius:10, padding:"6px 14px", color:"#000", fontWeight:700, fontSize:13, cursor:"pointer" }}>Зберегти</button>
        </div>
      </div>
      <textarea value={content} onChange={e=>{setContent(e.target.value);setSaved(false);}} placeholder="Починайте друкувати..." style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#c8e6ef", fontSize:15, fontFamily:"'Courier New',monospace", padding:16, lineHeight:1.8, resize:"none", caretColor:"#00d4ff" }}/>
      <div style={{ display:"flex", gap:16, padding:"6px 14px", borderTop:"1px solid #0d2030", background:"rgba(0,5,10,0.5)" }}>
        <span style={{ color:"#1a4050", fontSize:11 }}>Слів: {words}</span>
        <span style={{ color:"#1a4050", fontSize:11 }}>Симв.: {content.length}</span>
        <span style={{ color:saved?"#1a6050":"#f6ad55", fontSize:11, marginLeft:"auto" }}>{saved?"✓ Збережено":"● Не збережено"}</span>
      </div>
    </div>
  );
}

// ── TERMINAL ──
function Terminal() {
  const [lines,setLines]=useState([{t:"sys",v:"XRay OS v2.0 — Terminal"},{t:"sys",v:"─────────────────────────"},{t:"out",v:"Введіть 'help'"}]);
  const [input,setInput]=useState("");
  const endRef=useRef(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[lines]);
  const run=(cmd)=>{
    const p=cmd.trim().split(/\s+/),c=p[0];
    const add=(v,t="out")=>setLines(l=>[...l,{t,v}]);
    add(`$ ${cmd}`,"in");
    ({help:()=>["help — довідка","clear — очистити","ls — файли","pwd — шлях","date — дата","whoami — юзер","ps — процеси","uname — система","echo <текст>"].forEach(x=>add("  "+x)),clear:()=>setLines([]),ls:()=>["📁 docs/","📁 photos/","📁 downloads/"].forEach(f=>add("  "+f)),pwd:()=>add("/home/xray"),date:()=>add(new Date().toLocaleString("uk-UA")),whoami:()=>add("xray"),uname:()=>add("XRay OS 2.0 React/JSX ARM64"),ps:()=>{add("  PID  ПРОЦЕС      CPU   MEM");["1  init        0.0%  4MB","2  xray-ui     1.2% 96MB","3  terminal    0.1% 12MB"].forEach(x=>add("  "+x));},echo:()=>add(p.slice(1).join(" ")),"":(()=>{})}[c]||(()=>add(`xray: ${c}: не знайдено`,"err")))();
  };
  return(
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#03080d", fontFamily:"monospace", fontSize:13 }}>
      <div style={{ flex:1, overflowY:"auto", padding:"10px 12px" }}>
        {lines.map((l,i)=><div key={i} style={{ color:l.t==="in"?"#00d4ff":l.t==="err"?"#ff6b6b":l.t==="sys"?"#1a5565":"#7fcfdf", lineHeight:1.8, whiteSpace:"pre-wrap" }}>{l.v}</div>)}
        <div ref={endRef}/>
      </div>
      <div style={{ display:"flex", gap:6, padding:"6px 10px", overflowX:"auto", borderTop:"1px solid #0d2030" }}>
        {["ls","ps","date","clear","help"].map(s=><button key={s} onClick={()=>run(s)} style={{ flexShrink:0, background:"#0d2030", border:"1px solid #0d3550", borderRadius:8, color:"#00d4ff", fontSize:12, padding:"5px 12px", cursor:"pointer" }}>{s}</button>)}
      </div>
      <div style={{ display:"flex", alignItems:"center", borderTop:"1px solid #0d2030", padding:"8px 12px", gap:8 }}>
        <span style={{ color:"#00d4ff" }}>$</span>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){run(input);setInput("");}}} placeholder="команда..." style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#7fcfdf", fontFamily:"monospace", fontSize:13 }}/>
        <button onClick={()=>{run(input);setInput("");}} style={{ background:"#00d4ff", border:"none", borderRadius:8, color:"#000", padding:"6px 14px", cursor:"pointer", fontWeight:700, fontSize:13 }}>↵</button>
      </div>
    </div>
  );
}

// ── TASK MANAGER ──
function TaskManager() {
  const [procs,setProcs]=useState(()=>["xray-init","xray-ui","xray-kernel","chrome","files","camera","audio"].map((n,i)=>({pid:i+1,name:n,cpu:+(Math.random()*18).toFixed(1),mem:Math.floor(Math.random()*200+8),state:Math.random()>.15?"running":"sleep"})));
  useEffect(()=>{const t=setInterval(()=>setProcs(ps=>ps.map(p=>({...p,cpu:p.state==="running"?+(Math.random()*20).toFixed(1):0}))),2000);return()=>clearInterval(t);},[]);
  const kill=(pid)=>setProcs(ps=>ps.filter(p=>p.pid!==pid));
  const tCPU=procs.reduce((s,p)=>s+p.cpu,0).toFixed(1),tMEM=procs.reduce((s,p)=>s+p.mem,0);
  return(
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#080c10" }}>
      <div style={{ display:"flex", gap:8, padding:12, borderBottom:"1px solid #0d2030" }}>
        {[["CPU",tCPU+"%","#00d4ff"],["ПАМ'ЯТЬ",tMEM+"MB","#f6ad55"],["ПРОЦ.",procs.length,"#68d391"]].map(([l,v,c])=>(
          <div key={l} style={{ flex:1, background:"#0d1820", borderRadius:10, padding:"8px 10px", textAlign:"center", border:"1px solid #0d2030" }}>
            <div style={{ color:"#1a4050", fontSize:10, letterSpacing:1 }}>{l}</div>
            <div style={{ color:c, fontSize:18, fontWeight:700 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"8px 10px" }}>
        {procs.map(p=>(
          <div key={p.pid} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10, marginBottom:4, background:"#0d1820", border:"1px solid #0d2030" }}>
            <div style={{ flex:1 }}>
              <div style={{ color:"#7fcfdf", fontSize:13, fontFamily:"monospace" }}>{p.name}</div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4 }}>
                <div style={{ width:60, height:3, background:"#0d2030", borderRadius:2 }}><div style={{ height:"100%", borderRadius:2, background:"#00d4ff", width:`${Math.min(p.cpu*5,100)}%`, transition:"width .6s", boxShadow:"0 0 5px #00d4ff" }}/></div>
                <span style={{ color:"#1a4050", fontSize:11 }}>{p.cpu}% · {p.mem}MB</span>
              </div>
            </div>
            <span style={{ fontSize:10, padding:"2px 8px", borderRadius:20, background:p.state==="running"?"rgba(0,212,255,0.1)":"rgba(42,80,96,0.15)", color:p.state==="running"?"#00d4ff":"#2a5060" }}>{p.state}</span>
            {p.pid>2&&<button onClick={()=>kill(p.pid)} style={{ background:"rgba(248,113,113,0.1)", border:"1px solid rgba(248,113,113,0.2)", borderRadius:8, color:"#f87171", fontSize:12, padding:"4px 10px", cursor:"pointer" }}>✕</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CALCULATOR ──
function Calculator() {
  const [disp,setDisp]=useState("0");const [prev,setPrev]=useState(null);const [op,setOp]=useState(null);const [fresh,setFresh]=useState(true);
  const press=(v)=>{
    if(v==="C"){setDisp("0");setPrev(null);setOp(null);setFresh(true);return;}
    if(v==="±"){setDisp(d=>d.startsWith("-")?d.slice(1):"-"+d);return;}
    if(v==="%"){setDisp(d=>String(parseFloat(d)/100));return;}
    if(["+","−","×","÷"].includes(v)){setPrev(parseFloat(disp));setOp(v);setFresh(true);return;}
    if(v==="="){if(op&&prev!==null){const cur=parseFloat(disp),ops={"+":prev+cur,"−":prev-cur,"×":prev*cur,"÷":prev/cur},r=ops[op];setDisp(String(Number.isFinite(r)?+r.toFixed(10):"Помилка"));setPrev(null);setOp(null);setFresh(true);}return;}
    if(v==="."){if(fresh){setDisp("0.");setFresh(false);return;}if(!disp.includes("."))setDisp(d=>d+".");return;}
    if(fresh){setDisp(v);setFresh(false);}else setDisp(d=>d==="0"?v:d.length<12?d+v:d);
  };
  const isOp=(v)=>["+","−","×","÷","="].includes(v),isFn=(v)=>["C","±","%"].includes(v);
  return(
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:"#030810" }}>
      <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"flex-end", alignItems:"flex-end", padding:"20px 20px 10px" }}>
        {op&&<div style={{ color:"#00d4ff", fontSize:16, opacity:.6 }}>{prev} {op}</div>}
        <div style={{ color:"#e0f7ff", fontSize:disp.length>9?30:50, fontWeight:200, letterSpacing:-2 }}>{disp}</div>
      </div>
      <div style={{ padding:"0 10px 10px" }}>
        {[["C","±","%","÷"],["7","8","9","×"],["4","5","6","−"],["1","2","3","+"],[["0","wide"],".","="]].map((row,ri)=>(
          <div key={ri} style={{ display:"flex", gap:8, marginBottom:8 }}>
            {row.map(item=>{ const v=Array.isArray(item)?item[0]:item,wide=Array.isArray(item)&&item[1]==="wide"; return(
              <button key={v} onClick={()=>press(v)} style={{ flex:wide?2:1, height:62, borderRadius:16, fontSize:20, fontWeight:400, border:"none", cursor:"pointer", background:isOp(v)?"#00d4ff":isFn(v)?"#1a3040":"#101820", color:isOp(v)?"#000":isFn(v)?"#00d4ff":"#e0f7ff", boxShadow:isOp(v)?"0 0 14px rgba(0,212,255,0.4)":"none" }}
                onTouchStart={e=>{e.currentTarget.style.transform="scale(0.93)";e.currentTarget.style.opacity=".8";}} onTouchEnd={e=>{e.currentTarget.style.transform="";e.currentTarget.style.opacity="1";}}>{v}</button>
            );})}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SETTINGS ──
function Settings({ onWallpaper }) {
  const [vol,setVol]=useState(70);const [bright,setBright]=useState(85);
  const walls=[["050d1a,#0d3050,#0d5070","XRay"],["0f0c29,#302b63,#24243e","Фіолет"],["0f2027,#203a43,#2c5364","Океан"],["1a0a0a,#6b1e1e,#c0392b","Червоний"],["0a1a0a,#1e6b3a,#27ae60","Ліс"],["200122,#6f0000","Кров"]];
  const Sec=({title,children})=>(<div style={{ marginBottom:18 }}><div style={{ color:"#00d4ff", fontSize:10, fontWeight:700, letterSpacing:2, marginBottom:8, paddingLeft:4 }}>{title}</div><div style={{ background:"#0d1820", borderRadius:14, overflow:"hidden", border:"1px solid #0d2030" }}>{children}</div></div>);
  const Row=({label,children,last})=>(<div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"13px 16px", borderBottom:last?"none":"1px solid rgba(0,212,255,0.06)" }}><span style={{ color:"#7fcfdf", fontSize:14 }}>{label}</span>{children}</div>);
  return(
    <div style={{ height:"100%", overflowY:"auto", padding:"12px 14px", background:"#080c10" }}>
      <Sec title="ШПАЛЕРИ"><div style={{ padding:12, display:"flex", gap:8, flexWrap:"wrap" }}>{walls.map(([g,name])=>(<div key={name} onClick={()=>onWallpaper(g)} style={{ textAlign:"center" }}><div style={{ width:52, height:34, borderRadius:8, background:`linear-gradient(135deg,#${g})`, cursor:"pointer", border:"2px solid rgba(0,212,255,0.2)", marginBottom:3 }}/><div style={{ color:"#2a5060", fontSize:10 }}>{name}</div></div>))}</div></Sec>
      <Sec title="ЗВУК ТА ЯСКРАВІСТЬ">
        <Row label={`🔊 Гучність ${vol}%`}><input type="range" min={0} max={100} value={vol} onChange={e=>setVol(+e.target.value)} style={{ width:110, accentColor:"#00d4ff" }}/></Row>
        <Row label={`☀️ Яскравість ${bright}%`} last><input type="range" min={10} max={100} value={bright} onChange={e=>setBright(+e.target.value)} style={{ width:110, accentColor:"#f6ad55" }}/></Row>
      </Sec>
      <Sec title="ПРО СИСТЕМУ">{[["Система","XRay OS 2.0"],["Ядро","React 18 / JSX"],["Версія","Cyan Edition"],["Архітектура","ARM64"],["Пам'ять","8 GB"],["Диск","256 GB NVMe"]].map(([k,v],i,a)=>(<Row key={k} label={k} last={i===a.length-1}><span style={{ color:"#2a5060", fontSize:13 }}>{v}</span></Row>))}</Sec>
    </div>
  );
}

// ── APP REGISTRY ──
const APPS = { files:{title:"Файли",emoji:"📁"}, editor:{title:"Редактор",emoji:"✏️"}, terminal:{title:"Термінал",emoji:"⌨️"}, gallery:{title:"Галерея",emoji:"🖼"}, camera:{title:"Камера",emoji:"📷"}, calc:{title:"Калькул.",emoji:"🔢"}, tasks:{title:"Процеси",emoji:"📊"}, settings:{title:"Налашт.",emoji:"⚙️"} };
const DOCK_APPS = ["files","editor","camera","calc"];
const HOME_APPS = ["files","editor","terminal","gallery","camera","calc","tasks","settings"];

// ── LOCK SCREEN ──
function LockScreen({ onUnlock }) {
  const [t,setT]=useState(getTime()),[d,setD]=useState(getDate());
  useEffect(()=>{ const i=setInterval(()=>{setT(getTime());setD(getDate());},5000); return()=>clearInterval(i); },[]);
  return(
    <div onClick={onUnlock} style={{ height:"100%", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"space-between", padding:"70px 20px 60px", cursor:"pointer", background:"rgba(0,0,0,0.35)", backdropFilter:"blur(8px)" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:76, fontWeight:100, color:"#e0f7ff", letterSpacing:-3, textShadow:"0 0 40px rgba(0,212,255,0.5)" }}>{t}</div>
        <div style={{ color:"#00d4ff", fontSize:13, marginTop:4, letterSpacing:2, textTransform:"uppercase", opacity:.8 }}>{d}</div>
      </div>
      <div style={{ width:"70%", textAlign:"center" }}>
        <div style={{ height:1, background:"linear-gradient(90deg,transparent,#00d4ff,transparent)", marginBottom:16, boxShadow:"0 0 8px #00d4ff" }}/>
        <div style={{ color:"rgba(0,212,255,0.6)", fontSize:12, letterSpacing:3, textTransform:"uppercase" }}>Торкніться ▲</div>
      </div>
    </div>
  );
}

// ── MAIN ──
export default function XRayOS() {
  const [fs,dispatch]=useReducer(fsReducer,INIT_FS);
  const [locked,setLocked]=useState(true);
  const [activeApp,setActiveApp]=useState(null);
  const [editorFileId,setEditorFileId]=useState(null);
  const [wallpaper,setWallpaper]=useState("050d1a,#0d3050,#0d5070");
  const [time,setTime]=useState(getTime());
  const [notif,setNotif]=useState(null);
  useEffect(()=>{ const t=setInterval(()=>setTime(getTime()),5000); return()=>clearInterval(t); },[]);
  const toast=(msg)=>{ setNotif(msg); setTimeout(()=>setNotif(null),2800); };
  const handleCapture=(dataUrl)=>{ const ts=new Date().toLocaleTimeString("uk-UA",{hour:"2-digit",minute:"2-digit"}).replace(":","_"); dispatch({type:"ADD_IMAGE",parent:"photos",name:`фото_${ts}.jpg`,dataUrl}); toast("📸 Фото збережено в галерею!"); setActiveApp("gallery"); };
  const openInEditor=(fileId)=>{ setEditorFileId(fileId); setActiveApp("editor"); };
  const go=(id)=>{ setEditorFileId(null); setActiveApp(id); };
  const renderApp=()=>{ switch(activeApp){ case "files": return <FileManager fs={fs} dispatch={dispatch} onOpenInEditor={openInEditor}/>; case "editor": return <TextEditor fs={fs} dispatch={dispatch} openFileId={editorFileId}/>; case "terminal": return <Terminal/>; case "gallery": return <Gallery fs={fs}/>; case "camera": return <Camera onCapture={handleCapture}/>; case "calc": return <Calculator/>; case "tasks": return <TaskManager/>; case "settings": return <Settings onWallpaper={setWallpaper}/>; default: return null; } };
  return(
    <div style={{ width:"100%", height:"100vh", position:"relative", overflow:"hidden", fontFamily:"'Segoe UI',sans-serif" }}>
      <style>{`@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}} @keyframes scanline{0%{top:0}100%{top:100%}} @keyframes fadeDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{ position:"absolute", inset:0, background:`linear-gradient(160deg,#${wallpaper})`, transition:"background 1.5s" }}/>
      <div style={{ position:"absolute", left:0, right:0, height:2, background:"linear-gradient(90deg,transparent,rgba(0,212,255,0.25),transparent)", animation:"scanline 5s linear infinite", pointerEvents:"none", zIndex:1 }}/>
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(0,212,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.04) 1px,transparent 1px)", backgroundSize:"30px 30px", pointerEvents:"none", zIndex:1 }}/>
      {notif&&<div style={{ position:"absolute", top:50, left:14, right:14, zIndex:200, background:"rgba(0,20,30,0.97)", backdropFilter:"blur(16px)", border:"1px solid rgba(0,212,255,0.5)", borderRadius:14, padding:"12px 16px", color:"#e0f7ff", fontSize:14, animation:"fadeDown .3s ease", boxShadow:"0 0 24px rgba(0,212,255,0.25)" }}>{notif}</div>}
      {locked&&<div style={{ position:"absolute", inset:0, zIndex:100 }}><LockScreen onUnlock={()=>setLocked(false)}/></div>}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:38, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 16px", zIndex:50, background:"rgba(0,5,10,0.55)", backdropFilter:"blur(10px)", borderBottom:"1px solid rgba(0,212,255,0.1)" }}>
        <span style={{ color:"#00d4ff", fontWeight:800, fontSize:15, letterSpacing:1.5 }}>XRay</span>
        <span style={{ color:"#00d4ff", fontWeight:300, fontSize:16 }}>{time}</span>
        <div style={{ display:"flex", gap:5, alignItems:"center" }}><span style={{ color:"rgba(0,212,255,.8)", fontSize:12 }}>98%</span><svg width="18" height="10" viewBox="0 0 22 12"><rect x=".5" y=".5" width="19" height="11" rx="2" stroke="rgba(0,212,255,0.7)" fill="none"/><rect x="20" y="3.5" width="1.5" height="5" rx=".5" fill="rgba(0,212,255,0.7)"/><rect x="2" y="2" width="13" height="8" rx="1" fill="rgba(0,212,255,0.35)"/></svg></div>
      </div>
      {activeApp&&(
        <div style={{ position:"absolute", inset:0, zIndex:40, display:"flex", flexDirection:"column", background:"#080c10", animation:"slideUp .22s ease" }}>
          <div style={{ display:"flex", alignItems:"center", padding:"8px 16px", paddingTop:46, background:"rgba(0,3,8,0.85)", borderBottom:"1px solid rgba(0,212,255,0.1)", gap:12, flexShrink:0 }}>
            <button onClick={()=>{setActiveApp(null);setEditorFileId(null);}} style={{ background:"rgba(0,212,255,0.07)", border:"1px solid rgba(0,212,255,0.2)", borderRadius:10, padding:"6px 10px", cursor:"pointer", display:"flex", alignItems:"center" }}><I n="back" s={18} c="#00d4ff"/></button>
            <span style={{ fontSize:20 }}>{APPS[activeApp]?.emoji}</span>
            <span style={{ color:"#e0f7ff", fontSize:16, fontWeight:600 }}>{APPS[activeApp]?.title}</span>
          </div>
          <div style={{ flex:1, overflow:"hidden" }}>{renderApp()}</div>
        </div>
      )}
      {!activeApp&&!locked&&(
        <div style={{ position:"absolute", inset:0, paddingTop:50, display:"flex", flexDirection:"column", zIndex:10 }}>
          <div style={{ flex:1, display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, padding:"20px 10px", alignContent:"start" }}>
            {HOME_APPS.map(id=>(
              <div key={id} onClick={()=>go(id)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5, cursor:"pointer" }}>
                <div style={{ width:56, height:56, borderRadius:16, background:"rgba(0,212,255,0.06)", backdropFilter:"blur(10px)", border:"1px solid rgba(0,212,255,0.18)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, boxShadow:"0 0 12px rgba(0,212,255,0.08),inset 0 1px 0 rgba(0,212,255,0.12)", transition:"all .1s" }}
                  onTouchStart={e=>{e.currentTarget.style.transform="scale(0.9)";e.currentTarget.style.boxShadow="0 0 24px rgba(0,212,255,0.4)";}} onTouchEnd={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 0 12px rgba(0,212,255,0.08),inset 0 1px 0 rgba(0,212,255,0.12)";}}>
                  {APPS[id].emoji}
                </div>
                <span style={{ color:"rgba(0,212,255,0.75)", fontSize:10, textAlign:"center" }}>{APPS[id].title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {!activeApp&&!locked&&(
        <div style={{ position:"absolute", bottom:14, left:10, right:10, display:"flex", justifyContent:"space-around", padding:"10px 6px", background:"rgba(0,8,16,0.75)", backdropFilter:"blur(24px)", borderRadius:24, border:"1px solid rgba(0,212,255,0.18)", boxShadow:"0 0 30px rgba(0,212,255,0.08)", zIndex:30 }}>
          {DOCK_APPS.map(id=>(
            <div key={id} onClick={()=>go(id)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, cursor:"pointer" }}>
              <div style={{ width:50, height:50, borderRadius:14, background:"rgba(0,212,255,0.07)", border:"1px solid rgba(0,212,255,0.14)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, transition:"all .1s" }}
                onTouchStart={e=>{e.currentTarget.style.background="rgba(0,212,255,0.22)";e.currentTarget.style.boxShadow="0 0 16px rgba(0,212,255,0.5)";}} onTouchEnd={e=>{e.currentTarget.style.background="rgba(0,212,255,0.07)";e.currentTarget.style.boxShadow="none";}}>
                {APPS[id].emoji}
              </div>
              <span style={{ color:"rgba(0,212,255,0.45)", fontSize:10 }}>{APPS[id].title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
