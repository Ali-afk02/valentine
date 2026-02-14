import { useState, useEffect, useRef } from "react";

// ╔══════════════════════════════════════════════════════════════════╗
// ║  🔧 НАСТРОЙКИ — ЗАПОЛНИ ПОД СЕБЯ                               ║
// ╚══════════════════════════════════════════════════════════════════╝
const CONFIG = {
  heroName: "Али",
  herName: "Аида",
  heroPhoto: "/photos/me/photo.jpg",
  herPhoto: "/photos/her/photo.jpg",
  heroPhotos: ["/photos/me/photo.jpg", "/photos/me/photo2.jpg"],
  macbookPhotos: ["/photos/macbook/1.jpg", "/photos/macbook/2.jpg", "/photos/macbook/3.jpg"],
  quizQuestions: [
    { q: "Где мы познакомились?", options: ["Instagram", "Telegram", "New York bar", "В гостях"], correct: 2 },
    { q: "Как часто я скучаю по тебе?", options: ["2 раза в неделю", "Каждый день", "Раз в месяц", "Никогда"], correct: 1 },
    { q: "Что я делаю первым делом когда скучаю?", options: ["Смотрю твои фотки", "Пишу тебе", "Сижу грущу", "Иду гулять"], correct: 1 },
    { q: "Когда мы познакомились?", options: ["19 января 2025", "21 октября 2025", "25 мая 2025", "Не помню"], correct: 1 },
  ],
  scratchReasons: [
    "Ты самая красивая на свете 💫",
    "Твой голос — моя любимая мелодия 🎵",
    "Ты делаешь меня лучше каждый день 🌱",
    "Я схожу с ума когда ты улыбаешься 😍",
    "Ты мой смысл и моя мотивация 🔥",
    "Буйырса каждый день буду рядом❤️",
  ],
  finalMessage: "Всегда только Жолын болып жүрсін",
};

// ═══════════════════════════════════════
// LOGGER
// ═══════════════════════════════════════
const LOG = [];
function logEvent(type, data) {
  const entry = { time: new Date().toLocaleTimeString("ru-RU"), type, ...data };
  LOG.push(entry);
  console.log(`📝 [${entry.time}] ${type}:`, data);
}
function printSummary() {
  console.log("\n╔═══════════════════════════════════════╗");
  console.log("║      📊 ИТОГИ ПРОХОЖДЕНИЯ            ║");
  console.log("╚═══════════════════════════════════════╝\n");
  const qa = LOG.filter((e) => e.type === "quiz_answer");
  qa.forEach((a, i) => console.log(`  ${i + 1}. ${a.question} → "${a.answer}" ${a.correct ? "✅" : "❌"}`));
  console.log(`  Итого: ${qa.filter((a) => a.correct).length}/${qa.length}`);
  const va = LOG.filter((e) => e.type === "valentine_answer");
  va.forEach((v) => console.log(`  Валентинка: ${v.answer}`));
  console.log("═══════════════════════════════════════");
}

// ═══════════════════════════════════════
// SHARED COMPONENTS
// ═══════════════════════════════════════
function FloatingHearts() {
  const [hearts] = useState(() => {
    const emojis = ["♥️","❤","💕","💖","💗","💓","🩷","♡","❤️‍🔥","💞","💝","✦","❣️"];
    const make = (prefix, count, sizeRange, opRange, durRange, blurVal, swayMul) =>
      Array.from({ length: count }, (_, i) => ({
        id: `${prefix}-${i}`, left: Math.random() * 100, delay: Math.random() * 12,
        duration: durRange[0] + Math.random() * durRange[1], size: sizeRange[0] + Math.random() * sizeRange[1],
        opacity: opRange[0] + Math.random() * opRange[1], char: emojis[Math.floor(Math.random() * emojis.length)],
        blur: blurVal, sway: (Math.random() - 0.5) * swayMul,
      }));
    return [
      ...make("f", 30, [8,12], [0.2,0.2], [8,10], 1.5, 60),
      ...make("m", 35, [12,20], [0.35,0.3], [6,8], 0, 80),
      ...make("n", 20, [20,30], [0.45,0.35], [5,6], 0, 100),
    ];
  });
  return (
    <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0, overflow:"hidden" }}>
      {hearts.map((h) => (
        <div key={h.id} style={{
          position:"absolute", left:`${h.left}%`, bottom:"-50px", fontSize:`${h.size}px`,
          opacity:h.opacity, filter: h.blur > 0 ? `blur(${h.blur}px)` : undefined,
          animation:`floatUpSway ${h.duration}s ${h.delay}s ease-in infinite`, ["--sway"]:`${h.sway}px`,
        }}>{h.char}</div>
      ))}
    </div>
  );
}

function PhotoCircle({ src, label, size = 120, delay = 0 }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"10px", animation:`popIn 0.7s ${delay}s cubic-bezier(0.22,1,0.36,1) both` }}>
      <div style={{
        width:size, height:size, borderRadius:"50%", overflow:"hidden",
        border:"3px solid rgba(255,255,255,0.5)", background:"linear-gradient(135deg,#ff6b8a44,#c084fc44)",
        display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.35, animation:"glow 3s ease infinite",
      }}>
        {src ? <img src={src} alt={label} style={{ width:"100%", height:"100%", objectFit:"cover" }} /> : "💝"}
      </div>
      <span style={{ fontFamily:"'Caveat',cursive", fontSize:"20px", color:"rgba(255,255,255,0.85)" }}>{label}</span>
    </div>
  );
}

function HeartExplosion({ active }) {
  const [hearts, setHearts] = useState([]);
  useEffect(() => {
    if (!active) return;
    const em = ["❤️","💖","💕","💗","💓","🩷","♥️","💞","💝","❤️‍🔥","❣️"];
    setHearts(Array.from({ length: 40 }, (_, i) => {
      const a = (i/40)*Math.PI*2, d = 60+Math.random()*250;
      return { id:i, x:Math.cos(a)*d, y:Math.sin(a)*d, size:16+Math.random()*30, delay:Math.random()*0.4, duration:0.7+Math.random()*0.6, emoji:em[Math.floor(Math.random()*em.length)] };
    }));
    const t = setTimeout(() => setHearts([]), 2000);
    return () => clearTimeout(t);
  }, [active]);
  if (!hearts.length) return null;
  return (
    <div style={{ position:"fixed", top:"50%", left:"50%", transform:"translate(-50%,-50%)", pointerEvents:"none", zIndex:50 }}>
      {hearts.map((h) => (
        <div key={h.id} style={{ position:"absolute", fontSize:`${h.size}px`, ["--tx"]:`${h.x}px`, ["--ty"]:`${h.y}px` }}>
          <div style={{ animation:`heartExplodePiece ${h.duration}s ${h.delay}s cubic-bezier(0.22,1,0.36,1) forwards` }}>{h.emoji}</div>
        </div>
      ))}
    </div>
  );
}

function ConfettiBurst({ active }) {
  if (!active) return null;
  const hs = ["❤️","💖","💕","💗","🩷","💞","💝"];
  const pieces = Array.from({ length: 100 }, (_, i) => ({
    id:i, x:Math.random()*100, color:["#ff6b8a","#c084fc","#fbbf24","#34d399","#60a5fa","#fb923c","#f472b6","#fff"][i%8],
    delay:Math.random(), rotation:Math.random()*360, size:4+Math.random()*10, duration:2+Math.random()*3,
    isHeart:i%4===0, heart:hs[Math.floor(Math.random()*hs.length)],
  }));
  return (
    <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:100, overflow:"hidden" }}>
      {pieces.map((p) => p.isHeart
        ? <div key={p.id} style={{ position:"absolute", left:`${p.x}%`, top:"-20px", fontSize:`${p.size+10}px`, animation:`confettiFall ${p.duration}s ${p.delay}s ease-in forwards` }}>{p.heart}</div>
        : <div key={p.id} style={{ position:"absolute", left:`${p.x}%`, top:"-10px", width:p.size, height:p.size*0.6, background:p.color, borderRadius:Math.random()>0.5?"50%":"2px", transform:`rotate(${p.rotation}deg)`, animation:`confettiFall ${p.duration}s ${p.delay}s ease-in forwards` }} />
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// SCRATCH CARD
// ═══════════════════════════════════════
function ScratchCard({ text, index, onReveal }) {
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const isDrawing = useRef(false);
  const px = useRef(0);
  useEffect(() => {
    const c = canvasRef.current; if (!c || revealed) return;
    const ctx = c.getContext("2d"), w = c.width, h = c.height;
    const g = ctx.createLinearGradient(0,0,w,h);
    const pals = [["#ff6b8a","#d946a8"],["#a855f7","#6d28d9"],["#ec4899","#f43f5e"],["#f59e0b","#ef4444"],["#3b82f6","#8b5cf6"],["#10b981","#06b6d4"]];
    const pal = pals[index%pals.length]; g.addColorStop(0,pal[0]); g.addColorStop(1,pal[1]);
    ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    for (let i=0;i<20;i++) { ctx.beginPath(); ctx.arc(Math.random()*w,Math.random()*h,1+Math.random()*2,0,Math.PI*2); ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.font = "bold 15px Comfortaa,sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("✨ Сотри меня ✨",w/2,h/2);
  }, [revealed, index]);
  const scratch = (x,y) => {
    const c = canvasRef.current; if (!c || revealed) return;
    const ctx = c.getContext("2d"), r = c.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out"; ctx.beginPath();
    ctx.arc((x-r.left)*(c.width/r.width),(y-r.top)*(c.height/r.height),28,0,Math.PI*2); ctx.fill();
    px.current += 1; if (px.current > 30 && !revealed) { setRevealed(true); onReveal?.(text); }
  };
  const move = (e) => { if (!isDrawing.current) return; e.preventDefault(); const t = e.touches?e.touches[0]:e; scratch(t.clientX,t.clientY); };
  return (
    <div style={{
      position:"relative", width:"100%", height:"130px", borderRadius:"18px", overflow:"hidden",
      boxShadow: revealed ? "0 0 35px rgba(255,107,138,0.5)" : "0 4px 24px rgba(0,0,0,0.2)",
      transition:"all 0.6s cubic-bezier(0.22,1,0.36,1)",
      background: revealed ? "linear-gradient(135deg,rgba(255,107,138,0.15),rgba(192,132,252,0.15))" : "rgba(255,255,255,0.07)",
      backdropFilter:"blur(12px)", border: revealed ? "1px solid rgba(255,107,138,0.4)" : "1px solid rgba(255,255,255,0.12)",
      transform: revealed ? "scale(1.02)" : "scale(1)", animation:`fadeSlideUp 0.4s ${0.05*index}s ease both`,
    }}>
      <div style={{
        position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", padding:"16px",
        textAlign:"center", fontFamily:"'Caveat',cursive", fontSize:"21px", color:"#fff", lineHeight:1.4,
        opacity: revealed ? 1 : 0.2, transition:"opacity 0.6s ease",
      }}>{text}</div>
      {!revealed && <canvas ref={canvasRef} width={300} height={130} style={{
        position:"absolute", inset:0, width:"100%", height:"100%", cursor:"pointer", touchAction:"none",
      }} onMouseDown={()=>isDrawing.current=true} onMouseUp={()=>isDrawing.current=false}
        onMouseLeave={()=>isDrawing.current=false} onMouseMove={move}
        onTouchStart={()=>isDrawing.current=true} onTouchEnd={()=>isDrawing.current=false} onTouchMove={move} />}
    </div>
  );
}

// ═══════════════════════════════════════
// STAGES
// ═══════════════════════════════════════
function Intro({ onNext }) {
  return (
    <div className="stage stage-enter">
      <div style={{ animation:"heartbeat 1.5s ease infinite", fontSize:"72px", marginBottom:"28px" }}>💖</div>
      <h1 style={{
        fontFamily:"'Caveat',cursive", fontSize:"clamp(38px,9vw,60px)", textAlign:"center", marginBottom:"16px",
        background:"linear-gradient(135deg,#ff6b8a,#c084fc,#fbbf24,#ff6b8a)", backgroundSize:"300% auto",
        WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", animation:"shimmer 4s linear infinite",
      }}>С Днём Святого Валентина!</h1>
      <p style={{ fontSize:"16px", color:"rgba(255,255,255,0.6)", textAlign:"center", marginBottom:"36px", maxWidth:"420px", lineHeight:1.7, animation:"fadeSlideUp 0.8s 0.3s ease both" }}>
        Тебя ждёт небольшое приключение...<br/>Готова узнать как хорошо я тебя знаю? 😏
      </p>
      <div style={{ display:"flex", gap:"36px", marginBottom:"44px", alignItems:"center", animation:"fadeSlideUp 0.8s 0.5s ease both" }}>
        <PhotoCircle src={CONFIG.heroPhoto} label={CONFIG.heroName} delay={0.3} />
        <div style={{ fontSize:"36px", animation:"pulse 2s ease infinite, float 3s ease infinite" }}>❤️</div>
        <PhotoCircle src={CONFIG.herPhoto} label={CONFIG.herName} delay={0.5} />
      </div>
      <button
  className="btn"
  onClick={() => {
    // старт музыки после первого клика (важно для Safari/Chrome)
    window.__startMusic?.();
    onNext();
  }}
  style={{ animation:"fadeSlideUp 0.8s 0.7s ease both" }}
>
  Начать приключение →
</button>

    </div>
  );
}

function Quiz({ onComplete }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [sel, setSel] = useState(null);
  const [explode, setExplode] = useState(0);
  const q = CONFIG.quizQuestions[idx], total = CONFIG.quizQuestions.length;
  const answer = (i) => {
    if (sel !== null) return; setSel(i);
    const ok = i === q.correct;
    logEvent("quiz_answer", { question:q.q, answer:q.options[i], correctAnswer:q.options[q.correct], correct:ok });
    if (ok) { setScore(s=>s+1); setExplode(e=>e+1); }
    setTimeout(() => { setSel(null); if (idx<total-1) setIdx(j=>j+1); else onComplete(ok?score+1:score); }, 1400);
  };
  return (
    <div className="stage stage-enter" key={`q-${idx}`}>
      <HeartExplosion active={explode} />
      <div className="bar"><div className="fill" style={{ width:`${((idx+1)/total)*100}%` }} /></div>
      <p style={{ fontSize:"13px", color:"rgba(255,255,255,0.4)", marginBottom:"12px" }}>Вопрос {idx+1} из {total}</p>
      <h2 style={{ fontFamily:"'Caveat',cursive", fontSize:"clamp(30px,7vw,44px)", textAlign:"center", marginBottom:"36px", color:"#fff", animation:"popIn 0.5s ease both", maxWidth:"500px" }}>{q.q}</h2>
      <div style={{ display:"flex", flexDirection:"column", gap:"14px", width:"100%", maxWidth:"420px" }}>
        {q.options.map((opt,i) => {
          let cls = "qopt";
          if (sel !== null) { if (i===q.correct) cls+=" correct"; else if (i===sel) cls+=" wrong"; }
          return <button key={`${idx}-${i}`} className={cls} onClick={()=>answer(i)} style={{ animation:`fadeSlideUp 0.4s ${0.1+i*0.08}s ease both` }}>{opt}</button>;
        })}
      </div>
      <div style={{ marginTop:"28px", fontSize:"15px", color:"rgba(255,255,255,0.4)" }}>Счёт: <span style={{ color:"#fbbf24", fontWeight:600, fontSize:"18px" }}>{score}</span> 💫</div>
    </div>
  );
}

function Macbook({ score, total, onNext }) {
  const photos = CONFIG.macbookPhotos;
  const [cur, setCur] = useState(0);
  const prev = () => setCur(c=>(c-1+photos.length)%photos.length);
  const next = () => setCur(c=>(c+1)%photos.length);
  const arrow = { position:"absolute", top:"50%", transform:"translateY(-50%)", width:"44px", height:"44px", borderRadius:"50%", border:"2px solid rgba(255,255,255,0.25)", background:"rgba(0,0,0,0.4)", backdropFilter:"blur(8px)", color:"#fff", fontSize:"22px", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.3s ease", zIndex:5 };
  return (
    <div className="stage stage-enter">
      <div style={{ animation:"fadeSlideUp 0.5s ease both", marginBottom:"20px", textAlign:"center" }}>
        <p style={{ fontSize:"15px", color:"rgba(255,255,255,0.5)", marginBottom:"8px" }}>Квиз пройден! Результат: {score}/{total}</p>
        <p style={{ fontFamily:"'Caveat',cursive", fontSize:"24px", color: score===total?"#34d399":score>=total/2?"#fbbf24":"#fb923c" }}>
          {score===total ? "Идеально! Я знаю тебя наизусть 😎" : score>=total/2 ? "Неплохо! Но я знаю больше чем ты думаешь 😏" : "Хмм... скоро буду рядом и всё узнаю 😂"}
        </p>
      </div>
      <div style={{ textAlign:"center", animation:"fadeSlideUp 0.5s 0.2s ease both", marginBottom:"32px" }}>
        <p style={{ fontFamily:"'Caveat',cursive", fontSize:"28px", color:"#fff", marginBottom:"20px", animation:"wiggle 2s ease infinite" }}>Я всегда знаю чем ты занята... 👀</p>
        <div style={{ position:"relative", width:"100%", maxWidth:"420px", margin:"0 auto" }}>
          {photos.length>1 && <button onClick={prev} style={{ ...arrow, left:"12px" }}>‹</button>}
          <div style={{ borderRadius:"18px", overflow:"hidden", boxShadow:"0 10px 50px rgba(0,0,0,0.4)", border:"2px solid rgba(255,255,255,0.1)", background:"#000", aspectRatio:"16/10", position:"relative" }}>
            {photos.map((p,i) => <img key={i} src={p} alt={`macbook ${i+1}`} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", opacity:i===cur?1:0, transition:"opacity 0.5s ease" }} />)}
          </div>
          {photos.length>1 && <button onClick={next} style={{ ...arrow, right:"12px" }}>›</button>}
        </div>
        {photos.length>1 && <div style={{ display:"flex", justifyContent:"center", gap:"10px", marginTop:"16px" }}>
          {photos.map((_,i) => <button key={i} onClick={()=>setCur(i)} style={{ width:i===cur?24:10, height:10, borderRadius:"5px", border:"none", background:i===cur?"linear-gradient(135deg,#ff6b8a,#c084fc)":"rgba(255,255,255,0.2)", cursor:"pointer", transition:"all 0.4s cubic-bezier(0.22,1,0.36,1)" }} />)}
        </div>}
        <p style={{ fontSize:"13px", color:"rgba(255,255,255,0.4)", marginTop:"14px" }}>{cur+1}/{photos.length} — Всегда скучаю по тебе❤️</p>
      </div>
      <button className="btn" onClick={onNext} style={{ animation:"fadeSlideUp 0.5s 0.4s ease both" }}>Дальше — сюрприз! 🎁</button>
    </div>
  );
}

function Scratch({ onComplete }) {
  const [count, setCount] = useState(0);
  const total = CONFIG.scratchReasons.length;
  const handleReveal = (reason) => { logEvent("scratch_reveal",{reason}); const n=count+1; setCount(n); if(n>=total) setTimeout(()=>onComplete(),1000); };
  return (
    <div className="stage stage-enter">
      <h2 style={{ fontFamily:"'Caveat',cursive", fontSize:"clamp(28px,7vw,40px)", textAlign:"center", marginBottom:"8px", color:"#fff", animation:"popIn 0.5s ease both" }}>{total} причин почему я тебя обожаю</h2>
      <p style={{ fontSize:"14px", color:"rgba(255,255,255,0.45)", marginBottom:"24px", textAlign:"center" }}>Сотри каждую карточку ✨</p>
      <div className="bar" style={{ marginBottom:"28px" }}><div className="fill" style={{ width:`${(count/total)*100}%` }} /></div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:"16px", width:"100%", maxWidth:"580px" }}>
        {CONFIG.scratchReasons.map((r,i) => <ScratchCard key={i} text={r} index={i} onReveal={handleReveal} />)}
      </div>
      <p style={{ fontSize:"13px", color:"rgba(255,255,255,0.35)", marginTop:"20px" }}>Открыто: {count}/{total}</p>
    </div>
  );
}

function Valentine({ onYes }) {
  const [phase, setPhase] = useState("ask");
  const [noRun, setNoRun] = useState(0);
  const [yesScale, setYesScale] = useState(1);
  const [noPos, setNoPos] = useState(null);
  const moveNo = () => {
    if (noRun>=3) return;
    logEvent("valentine_no_hover",{attempt:noRun+1});
    setNoRun(c=>c+1); setYesScale(s=>Math.min(s+0.15,1.6));
    setNoPos({ x:(Math.random()-0.5)*300, y:-50-Math.random()*150 });
  };
  const handleNo = () => {
    logEvent("valentine_answer",{answer:"Нет"}); setPhase("sad");
    setTimeout(()=>setPhase("gotcha"),3000);
    setTimeout(()=>{ setPhase("ask"); setNoRun(0); setYesScale(1); setNoPos(null); },8000);
  };
  const handleYes = () => { logEvent("valentine_answer",{answer:"Да"}); onYes(); };

  if (phase==="sad") return (
    <div className="stage stage-enter" style={{ gap:"16px" }}>
      <div style={{ fontSize:"130px", animation:"zoomBounce 0.6s ease both" }}>😿</div>
      <div style={{ fontSize:"90px", animation:"heartbeat 1s ease infinite" }}>💔</div>
      <p style={{ fontFamily:"'Caveat',cursive", fontSize:"clamp(32px,8vw,48px)", color:"#f87171", textAlign:"center", animation:"fadeSlideUp 0.5s 0.3s ease both" }}>Ты серьёзно?..</p>
    </div>
  );

  if (phase==="gotcha") return (
    <div className="stage stage-enter" style={{ gap:"20px" }}>
      <p style={{ fontFamily:"'Caveat',cursive", fontSize:"clamp(28px,7vw,42px)", color:"#fbbf24", textAlign:"center", lineHeight:1.4, maxWidth:"500px", animation:"zoomBounce 0.6s ease both" }}>
        Хахахаха как легко повелась! 😂<br/>Думала я дам тебе такую возможность?
      </p>
      <div style={{ display:"flex", gap:"16px", justifyContent:"center", flexWrap:"wrap", animation:"fadeSlideUp 0.5s 0.3s ease both" }}>
        <img src="https://media.giphy.com/media/cMPdlbcUKl3xkMaigb/giphy.gif" alt="hasbik" style={{ width:"200px", borderRadius:"16px", boxShadow:"0 8px 30px rgba(0,0,0,0.3)" }} onError={e=>e.target.style.display="none"} />
        <img src="https://media.giphy.com/media/3BUYbmXltgQ4Lrzqel/giphy.gif" alt="hasbik2" style={{ width:"200px", borderRadius:"16px", boxShadow:"0 8px 30px rgba(0,0,0,0.3)" }} onError={e=>e.target.style.display="none"} />
      </div>
      <div style={{ fontSize:"60px", animation:"wiggle 0.8s ease infinite" }}>😎🤣🫵</div>
      <p style={{ fontSize:"14px", color:"rgba(255,255,255,0.4)" }}>Сейчас вернёмся к вопросу...</p>
    </div>
  );

  return (
    <div className="stage stage-enter">
      <div style={{ fontSize:"80px", marginBottom:"24px", animation:"heartbeat 1.5s ease infinite" }}>💝</div>
      <h2 style={{
        fontFamily:"'Caveat',cursive", fontSize:"clamp(34px,9vw,56px)", textAlign:"center", marginBottom:"12px",
        background:"linear-gradient(135deg,#ff6b8a,#c084fc,#fbbf24)", backgroundSize:"200% auto",
        WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", animation:"shimmer 3s linear infinite, popIn 0.6s ease both",
      }}>Будешь моей Валентинкой?</h2>
      {noRun>0&&noRun<3 && <p style={{ fontFamily:"'Caveat',cursive", fontSize:"20px", color:"rgba(255,255,255,0.5)", marginBottom:"12px", animation:"fadeSlideUp 0.3s ease both" }}>
        {noRun===1?"Куда это ты нацелилась? 🤨":"Не-не-не, не туда! 😂"}
      </p>}
      {noRun>=3 && <p style={{ fontFamily:"'Caveat',cursive", fontSize:"20px", color:"rgba(255,255,255,0.5)", marginBottom:"12px" }}>Ладно-ладно, нажимай... если осмелишься 👀</p>}
      <div style={{ position:"relative", display:"flex", gap:"28px", justifyContent:"center", alignItems:"center", marginTop:"28px", minHeight:"200px", minWidth:"400px", animation:"fadeSlideUp 0.5s 0.3s ease both" }}>
        <button className="btn btn-yes" onClick={handleYes} style={{ transform:`scale(${yesScale})`, transition:"transform 0.4s cubic-bezier(0.22,1,0.36,1)", zIndex:10 }}>Да! 💖</button>
        <button className="btn btn-no" onMouseEnter={noRun<3?moveNo:undefined} onTouchStart={noRun<3?moveNo:undefined} onClick={noRun>=3?handleNo:undefined}
          style={{ zIndex:10, transition:"all 0.35s cubic-bezier(0.22,1,0.36,1)", ...(noPos?{transform:`translate(${noPos.x}px,${noPos.y}px)`}:{}) }}>Нет 😤</button>
      </div>
    </div>
  );
}

function Final() {
  useEffect(() => { printSummary(); }, []);
  return (
    <>
      <ConfettiBurst active={true} />
      <div className="stage stage-enter">
        <div style={{ fontSize:"90px", marginBottom:"20px", animation:"zoomBounce 0.8s ease both" }}>🎉</div>
        <h2 style={{ fontFamily:"'Caveat',cursive", fontSize:"clamp(36px,8vw,56px)", textAlign:"center", marginBottom:"32px", color:"#34d399", animation:"popIn 0.6s 0.2s ease both" }}>Ура, я счастлив! 🥹💖</h2>
        <div style={{ display:"flex", gap:"20px", marginBottom:"36px", justifyContent:"center", flexWrap:"wrap" }}>
          {CONFIG.heroPhotos.map((photo,i) => (
            <div key={i} style={{ width:"180px", height:"220px", borderRadius:"20px", overflow:"hidden", boxShadow:"0 10px 40px rgba(255,107,138,0.3)", border:"3px solid rgba(255,255,255,0.3)", animation:`popIn 0.6s ${0.4+i*0.2}s ease both`, background:"linear-gradient(135deg,#ff6b8a22,#c084fc22)" }}>
              <img src={photo} alt={`${CONFIG.heroName} ${i+1}`} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
            </div>
          ))}
        </div>
        <p style={{ fontFamily:"'Caveat',cursive", fontSize:"clamp(22px,5vw,34px)", textAlign:"center", color:"#fff", maxWidth:"500px", lineHeight:1.5, animation:"fadeSlideUp 0.6s 0.8s ease both", marginBottom:"20px" }}>{CONFIG.finalMessage}</p>
        <div style={{ display:"flex", gap:"8px", fontSize:"32px", animation:"fadeSlideUp 0.6s 1s ease both", marginBottom:"16px" }}>
          {"💕❤️🩷💖💗".split("").map((e,i) => <span key={i} style={{ animation:`float 2s ${i*0.2}s ease infinite`, display:"inline-block" }}>{e}</span>)}
        </div>
        <p style={{ fontSize:"14px", color:"rgba(255,255,255,0.4)", animation:"fadeSlideUp 0.6s 1.2s ease both" }}>14.02.2026 💌 С любовью, {CONFIG.heroName}</p>
      </div>
    </>
  );
}

// ═══════════════════════════════════════
// APP
// ═══════════════════════════════════════
const STAGES = { INTRO:"intro", QUIZ:"quiz", MACBOOK:"macbook", SCRATCH:"scratch", VALENTINE:"valentine", FINAL:"final" };
function MusicPlayer({ src = "/music/love.mp3" }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volume;
  }, [volume]);

  const start = async () => {
    const a = audioRef.current;
    if (!a) return;

    try {
      await a.play();      // стартуем после жеста пользователя
      a.loop = true;
      setPlaying(true);
    } catch (e) {
      // если браузер блокнул — ничего страшного, пользователь нажмёт кнопку “ON”
      console.log("Autoplay blocked, user action needed");
    }
  };

  const toggle = async () => {
    const a = audioRef.current;
    if (!a) return;

    try {
      if (!playing) {
        await a.play();
        a.loop = true;
        setPlaying(true);
      } else {
        a.pause();
        setPlaying(false);
      }
    } catch (e) {
      console.log("Play blocked, try again after a click");
    }
  };

  return (
    <>
      <audio ref={audioRef} src={src} preload="auto" loop />

      {/* Плавающая панель управления */}
      <div
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 999,
          display: "flex",
          gap: 10,
          alignItems: "center",
          padding: "10px 12px",
          borderRadius: 16,
          background: "rgba(0,0,0,0.35)",
          border: "1px solid rgba(255,255,255,0.15)",
          backdropFilter: "blur(10px)",
        }}
      >
        <button
          className="btn"
          onClick={toggle}
          style={{ padding: "10px 14px", fontSize: 14, borderRadius: 14, boxShadow: "none" }}
          title="Включить/выключить музыку"
        >
          {playing ? "🔊 Музыка: ON" : "🔇 Музыка: OFF"}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          style={{ width: 110 }}
          title="Громкость"
        />

        {/* Скрытая кнопка-метод: можно дергать start() извне, если надо */}
        <span style={{ display: "none" }}>{start}</span>
      </div>

      {/* Хак: экспортируем функцию в window, чтобы легко стартовать из Intro */}
      <MusicBoot onStart={start} />
    </>
  );
}

// маленький компонент, который кладёт функцию в window
function MusicBoot({ onStart }) {
  useEffect(() => {
    window.__startMusic = onStart;
    return () => {
      delete window.__startMusic;
    };
  }, [onStart]);
  return null;
}

export default function App() {
  const [stage, setStage] = useState(STAGES.INTRO);
  const [quizScore, setQuizScore] = useState(0);
  const [key, setKey] = useState(0);
  const go = (s) => { setKey(k=>k+1); setStage(s); window.scrollTo({top:0,behavior:"smooth"}); };

  return (
    <>
      <MusicPlayer src="/music/love.mp3" />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Comfortaa:wght@300;400;600;700&family=Caveat:wght@400;600;700&display=swap');
        *{margin:0;padding:0;box-sizing:border-box}
        body{min-height:100vh;background:linear-gradient(135deg,#1e1040 0%,#2d1566 25%,#4a2080 50%,#3b1a6e 75%,#2a1555 100%);color:#fff;overflow-x:hidden;font-family:'Comfortaa',sans-serif}
        body::before{content:'';position:fixed;inset:0;background:radial-gradient(ellipse 600px 400px at 20% 30%,rgba(255,107,138,0.12) 0%,transparent 70%),radial-gradient(ellipse 500px 500px at 80% 60%,rgba(192,132,252,0.1) 0%,transparent 70%),radial-gradient(ellipse 400px 300px at 50% 80%,rgba(251,191,36,0.06) 0%,transparent 70%);pointer-events:none;z-index:0}
        .stage{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;position:relative;z-index:1}
        .stage-enter{animation:stageIn 0.6s cubic-bezier(0.22,1,0.36,1) both}
        .btn{font-family:'Comfortaa',sans-serif;font-weight:600;font-size:16px;padding:16px 40px;border:none;border-radius:50px;cursor:pointer;transition:all 0.3s cubic-bezier(0.22,1,0.36,1);background:linear-gradient(135deg,#ff6b8a,#d946ef);color:#fff;box-shadow:0 4px 30px rgba(255,107,138,0.45),0 0 60px rgba(255,107,138,0.15);position:relative;overflow:hidden}
        .btn::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent,rgba(255,255,255,0.25),transparent);transform:translateX(-100%);transition:transform 0.5s}
        .btn:hover::after{transform:translateX(100%)}
        .btn:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 8px 45px rgba(255,107,138,0.55),0 0 80px rgba(255,107,138,0.2)}
        .btn:active{transform:translateY(0) scale(0.98)}
        .btn-yes{background:linear-gradient(135deg,#34d399,#10b981);box-shadow:0 4px 30px rgba(52,211,153,0.45);font-size:20px;padding:18px 50px}
        .btn-yes:hover{box-shadow:0 8px 45px rgba(52,211,153,0.55)}
        .btn-no{background:linear-gradient(135deg,#f87171,#ef4444);box-shadow:0 4px 30px rgba(248,113,113,0.45);font-size:20px;padding:18px 50px;transition:all 0.3s cubic-bezier(0.22,1,0.36,1)}
        .qopt{font-family:'Comfortaa',sans-serif;font-size:15px;padding:16px 24px;border:2px solid rgba(255,255,255,0.18);border-radius:16px;background:rgba(255,255,255,0.07);color:#fff;cursor:pointer;transition:all 0.3s cubic-bezier(0.22,1,0.36,1);width:100%;text-align:left;backdrop-filter:blur(12px)}
        .qopt:hover{border-color:rgba(255,107,138,0.6);background:rgba(255,107,138,0.12);transform:translateX(6px);box-shadow:0 0 25px rgba(255,107,138,0.2)}
        .qopt.correct{border-color:#34d399!important;background:rgba(52,211,153,0.2)!important;box-shadow:0 0 35px rgba(52,211,153,0.45);transform:scale(1.03)}
        .qopt.wrong{border-color:#f87171!important;background:rgba(248,113,113,0.2)!important;animation:shake 0.5s ease}
        .bar{width:100%;max-width:320px;height:6px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden;margin-bottom:28px}
        .fill{height:100%;background:linear-gradient(90deg,#ff6b8a,#d946ef,#fbbf24);background-size:200% 100%;border-radius:3px;transition:width 0.6s cubic-bezier(0.22,1,0.36,1);animation:gradientMove 2s ease infinite;box-shadow:0 0 12px rgba(255,107,138,0.5)}
        @keyframes stageIn{0%{opacity:0;transform:translateY(40px) scale(0.95)}100%{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes popIn{0%{transform:scale(0) rotate(-15deg);opacity:0}50%{transform:scale(1.15) rotate(3deg)}70%{transform:scale(0.95) rotate(-1deg)}100%{transform:scale(1) rotate(0deg);opacity:1}}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
        @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
        @keyframes confettiFall{0%{transform:translateY(0) rotate(0deg) scale(1);opacity:1}50%{opacity:1}100%{transform:translateY(100vh) rotate(1080deg) scale(0.5);opacity:0}}
        @keyframes heartbeat{0%,100%{transform:scale(1)}15%{transform:scale(1.2)}30%{transform:scale(1)}45%{transform:scale(1.15)}60%{transform:scale(1)}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
        @keyframes gradientMove{0%,100%{background-position:0% center}50%{background-position:200% center}}
        @keyframes zoomBounce{0%{transform:scale(0);opacity:0}50%{transform:scale(1.3)}70%{transform:scale(0.9)}85%{transform:scale(1.05)}100%{transform:scale(1);opacity:1}}
        @keyframes fadeSlideUp{0%{transform:translateY(20px);opacity:0}100%{transform:translateY(0);opacity:1}}
        @keyframes wiggle{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}
        @keyframes glow{0%,100%{box-shadow:0 0 25px rgba(255,107,138,0.35)}50%{box-shadow:0 0 50px rgba(255,107,138,0.6),0 0 80px rgba(192,132,252,0.3)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes floatUpSway{0%{transform:translateY(0) translateX(0) rotate(0deg) scale(1);opacity:0}5%{opacity:1}25%{transform:translateY(-25vh) translateX(var(--sway)) rotate(90deg) scale(1.1)}50%{transform:translateY(-50vh) translateX(calc(var(--sway)*-0.5)) rotate(180deg) scale(1.2)}75%{transform:translateY(-75vh) translateX(var(--sway)) rotate(270deg) scale(1.05)}95%{opacity:0.8}100%{transform:translateY(-110vh) translateX(calc(var(--sway)*-1)) rotate(360deg) scale(0.8);opacity:0}}
        @keyframes heartExplodePiece{0%{transform:translate(0,0) scale(0);opacity:1}20%{transform:translate(0,0) scale(1.5);opacity:1}100%{transform:translate(var(--tx),var(--ty)) scale(0.2);opacity:0}}
      `}</style>
      <FloatingHearts />
      <div key={key}>
        {stage===STAGES.INTRO && <Intro onNext={()=>go(STAGES.QUIZ)} />}
        {stage===STAGES.QUIZ && <Quiz onComplete={(s)=>{setQuizScore(s);go(STAGES.MACBOOK)}} />}
        {stage===STAGES.MACBOOK && <Macbook score={quizScore} total={CONFIG.quizQuestions.length} onNext={()=>go(STAGES.SCRATCH)} />}
        {stage===STAGES.SCRATCH && <Scratch onComplete={()=>go(STAGES.VALENTINE)} />}
        {stage===STAGES.VALENTINE && <Valentine onYes={()=>go(STAGES.FINAL)} />}
        {stage===STAGES.FINAL && <Final />}
      </div>
    </>
  );
}