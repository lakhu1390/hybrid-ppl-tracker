
(() => {
"use strict";

const KEY = "hybridAthleteTracker_v1";
const $ = id => document.getElementById(id);

const plan = [
 {day:"Sunday",name:"Push A",focus:"Upper chest priority",run:"Easy aerobic run",gym:true,runFlag:true,swim:false},
 {day:"Monday",name:"Pull A",focus:"Lat width + pull-ups",run:"Swimming",gym:true,runFlag:false,swim:true},
 {day:"Tuesday",name:"Legs A",focus:"Quad priority",run:"Recovery / mobility",gym:true,runFlag:false,swim:false},
 {day:"Wednesday",name:"Push B",focus:"Deltoid priority",run:"Tempo / intervals",gym:true,runFlag:true,swim:false},
 {day:"Thursday",name:"Pull B",focus:"Back thickness + pull-ups",run:"Swimming",gym:true,runFlag:false,swim:true},
 {day:"Friday",name:"Legs B",focus:"Hamstrings + glutes",run:"Optional easy recovery swim",gym:true,runFlag:false,swim:true},
 {day:"Saturday",name:"Gym rest",focus:"Recovery from weights",run:"Long easy endurance run",gym:false,runFlag:true,swim:false}
];

const workouts = {
"Sunday · Push A":["Smith incline bench press","Incline dumbbell press","Low-to-high cable fly","Machine shoulder press","Single-arm cable lateral raise","Rope triceps pushdown","Overhead cable extension","Cable crunch","Pallof press"],
"Monday · Pull A":["Pull-ups","Single-arm lat pulldown","Smith bent-over row","Straight-arm cable pulldown","Reverse pec deck","EZ-bar biceps curl","Incline dumbbell curl"],
"Tuesday · Legs A":["Hack squat","Leg press","Leg extension","Seated leg curl","Standing calf raise","Hanging knee raises","Ab wheel rollout"],
"Wednesday · Push B":["Seated dumbbell shoulder press","Incline chest press machine","Machine chest press","Cable lateral raise","Dumbbell lateral raise","Reverse pec deck","Rope triceps pushdown"],
"Thursday · Pull B":["Neutral-grip pull-ups","Chest-supported row","Seated cable row","Single-arm cable pulldown","Face pulls","Hammer curls","Preacher curls"],
"Friday · Legs B":["Romanian deadlift","Lying leg curl","Hip thrust","Bulgarian split squat","Standing calf raise","Cable crunch","Side plank"]
};

let db = {
 settings:{week:1,startDate:""},
 checks:{},
 gym:[],
 cardio:[],
 recovery:[]
};

try {
 const raw = localStorage.getItem(KEY);
 if(raw) {
  const parsed = JSON.parse(raw);
  db = {...db,...parsed,settings:{...db.settings,...parsed.settings}};
 }
} catch(e) {}

function persist() {
 try {
  localStorage.setItem(KEY,JSON.stringify(db));
 } catch(e) {
  toast("Could not save locally. Export a backup.");
 }
}

function toast(message) {
 const el = $("toast");
 el.textContent = message;
 el.classList.add("show");
 setTimeout(()=>el.classList.remove("show"),2200);
}

function esc(v) {
 return String(v??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 }[c]));
}

function weekOptions(id) {
 $(id).innerHTML = Array.from({length:6},(_,i)=>
  `<option value="${i+1}">Week ${i+1}</option>`
 ).join("");
}

["dashboardWeek","gymWeek","cardioWeek","recoveryWeek","settingsWeek"].forEach(weekOptions);

function selectedWeek() {
 return Number($("dashboardWeek").value||db.settings.week||1);
}

function renderDashboard() {
 let gym=0,run=0,swim=0;

 for(let w=1;w<=6;w++) {
  for(let d=0;d<7;d++) {
   const c=db.checks[`${w}-${d}`]||{};
   if(c.gym)gym++;
   if(c.run)run++;
   if(c.swim)swim++;
  }
 }

 $("gymStat").textContent=`${gym}/36`;
 $("runStat").textContent=`${run}/18`;
 $("swimStat").textContent=`${swim}/18`;

 const total=gym+run+swim;
 const pct=Math.round(total/72*100);

 $("overallPct").textContent=pct+"%";
 $("overallBar").style.width=pct+"%";

 const latest=db.recovery[db.recovery.length-1];
 $("weightStat").textContent=latest&&latest.weight?latest.weight:"—";

 const w=selectedWeek();
 $("weekPill").textContent=`WEEK ${w} / 6`;

 const todayIndex=new Date().getDay();
 const t=plan[todayIndex];

 $("todayTitle").textContent=t.name+" · "+t.focus;
 $("todayDay").textContent=t.day.toUpperCase();

 $("todayCard").innerHTML=`
 <div class="today-line">
  <div class="today-symbol">▣</div>
  <div><strong>${esc(t.name)}</strong><small>${esc(t.focus)}</small></div>
  <span class="status">${t.gym?"STRENGTH":"REST"}</span>
 </div>
 <div class="today-line">
  <div class="today-symbol">↗</div>
  <div><strong>${esc(t.run)}</strong><small>${t.runFlag?"Cardio session planned":"No run planned"}</small></div>
 </div>`;

 let html="";

 plan.forEach((d,i)=>{
  const c=db.checks[`${w}-${i}`]||{};
  let items="";

  if(d.gym)items+=`<label><input type="checkbox" data-index="${i}" data-kind="gym" ${c.gym?"checked":""}> Gym</label>`;
  if(d.runFlag)items+=`<label><input type="checkbox" data-index="${i}" data-kind="run" ${c.run?"checked":""}> Run</label>`;
  if(d.swim)items+=`<label><input type="checkbox" data-index="${i}" data-kind="swim" ${c.swim?"checked":""}> Swim</label>`;

  html+=`<div class="check-row">${items}<span>${d.day} · ${d.name}</span><span class="right">${d.focus}</span></div>`;
 });

 $("weekChecklist").innerHTML=html;

 $("weekChecklist").querySelectorAll("input").forEach(input=>{
  input.addEventListener("change",e=>{
   const key=`${w}-${e.target.dataset.index}`;
   db.checks[key]??={};
   db.checks[key][e.target.dataset.kind]=e.target.checked;
   persist();
   renderDashboard();
  });
 });
}

function setWorkoutOptions() {
 const day=$("gymDay").value;
 const list=workouts[day]||[];
 $("gymExercise").innerHTML=list.map(x=>`<option>${esc(x)}</option>`).join("");
}

$("gymDay").innerHTML=Object.keys(workouts).map(x=>`<option>${esc(x)}</option>`).join("");
$("gymDay").addEventListener("change",setWorkoutOptions);
setWorkoutOptions();

function recordList(id,items,formatter,empty) {
 $(id).innerHTML=items.length
  ?items.slice().reverse().slice(0,15).map((x,revIndex)=>
   `<div class="record">${formatter(x)}<button class="record-delete" data-delete="${items.length-1-revIndex}">Delete</button></div>`
  ).join("")
  :`<p class="empty-state">${empty}</p>`;

 $(id).querySelectorAll("[data-delete]").forEach(b=>{
  b.addEventListener("click",()=>{
   if(confirm("Delete this record?")) {
    items.splice(Number(b.dataset.delete),1);
    persist();
    renderRecords();
   }
  });
 });
}

function renderRecords() {
 recordList("gymRecords",db.gym,x=>
  `<strong>${esc(x.exercise)}</strong> · ${esc(x.weight||"—")} kg · ${esc(x.reps)} reps · RPE ${esc(x.rpe)}
  <div class="record-meta">Week ${x.week} · ${esc(x.day)}${x.notes?" · "+esc(x.notes):""}</div>`,
  "No gym records yet. Log your first exercise above.");

 recordList("cardioRecords",db.cardio,x=>
  `<strong>${esc(x.activity)} · ${esc(x.duration)} min</strong> · ${esc(x.distance||"—")} km · HR ${esc(x.hr||"—")}
  <div class="record-meta">Week ${x.week} · ${esc(x.type)} · Effort ${esc(x.effort||"—")}/10${x.notes?" · "+esc(x.notes):""}</div>`,
  "No cardio sessions yet.");

 recordList("recoveryRecords",db.recovery,x=>
  `<strong>Week ${x.week} · ${esc(x.weight||"—")} kg</strong>
  <div class="record-meta">Sleep ${esc(x.sleep||"—")} h · Recovery ${esc(x.recovery||"—")}/10 · Leg soreness ${esc(x.soreness||"—")}/10 · Energy ${esc(x.energy||"—")}/10${x.notes?"<br>"+esc(x.notes):""}</div>`,
  "No check-ins yet.");
}

$("saveGym").addEventListener("click",()=>{
 const reps=$("gymReps").value.trim();
 if(!reps) {
  toast("Enter reps per set first.");
  return;
 }

 db.gym.push({
  week:Number($("gymWeek").value),
  day:$("gymDay").value,
  exercise:$("gymExercise").value,
  weight:$("gymWeight").value,
  reps,
  rpe:$("gymRpe").value,
  notes:$("gymNotes").value,
  date:new Date().toISOString()
 });

 persist();
 renderRecords();

 $("gymWeight").value="";
 $("gymReps").value="";
 $("gymNotes").value="";
 toast("Exercise record saved.");
});

$("saveCardio").addEventListener("click",()=>{
 const duration=Number($("cardioDuration").value);

 if(!duration) {
  toast("Enter session duration.");
  return;
 }

 db.cardio.push({
  week:Number($("cardioWeek").value),
  activity:$("cardioActivity").value,
  type:$("cardioType").value,
  duration,
  distance:$("cardioDistance").value,
  hr:$("cardioHr").value,
  effort:$("cardioEffort").value,
  notes:$("cardioNotes").value,
  date:new Date().toISOString()
 });

 persist();
 renderRecords();

 ["cardioDuration","cardioDistance","cardioHr","cardioEffort","cardioNotes"].forEach(id=>$(id).value="");
 toast("Cardio session saved.");
});

$("saveRecovery").addEventListener("click",()=>{
 if(!["bodyWeight","sleepHours","recoveryScore","sorenessScore","energyScore","recoveryNotes"].some(id=>$(id).value.trim())) {
  toast("Enter at least one check-in value.");
  return;
 }

 db.recovery.push({
  week:Number($("recoveryWeek").value),
  weight:$("bodyWeight").value,
  sleep:$("sleepHours").value,
  recovery:$("recoveryScore").value,
  soreness:$("sorenessScore").value,
  energy:$("energyScore").value,
  notes:$("recoveryNotes").value,
  date:new Date().toISOString()
 });

 persist();
 renderRecords();
 toast("Weekly check-in saved.");
});

function download(name,content,type) {
 const blob=new Blob([content],{type});
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");
 a.href=url;
 a.download=name;
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1200);
}

function exportJSON() {
 download("hybrid-athlete-backup.json",JSON.stringify(db,null,2),"application/json");
}

function csvCell(v) {
 return '"'+String(v??"").replace(/"/g,'""')+'"';
}

function exportCSV() {
 const rows=[["Record","Week","Day","Exercise/activity","Weight kg","Reps","RPE","Duration min","Distance km","Average HR","Effort","Sleep hours","Recovery","Soreness","Energy","Notes"]];

 db.gym.forEach(x=>rows.push(["Gym",x.week,x.day,x.exercise,x.weight,x.reps,x.rpe,"","","","","","","","",x.notes]));

 db.cardio.forEach(x=>rows.push(["Cardio",x.week,"",x.activity+" · "+x.type,"","","",x.duration,x.distance,x.hr,x.effort,"","","","",x.notes]));

 db.recovery.forEach(x=>rows.push(["Recovery",x.week,"","","","","","","","","",x.sleep,x.recovery,x.soreness,x.energy,"Weight: "+x.weight+"; "+x.notes]));

 download("hybrid-athlete-training-log.csv",rows.map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv");
}

function aiPrompt(kind) {
 const w=selectedWeek();

 const summary={
  selectedWeek:w,
  programme:"6-week hybrid PPL; Sunday Push A, Monday Pull A, Tuesday Legs A, Wednesday Push B, Thursday Pull B, Friday Legs B, Saturday gym rest",
  checklist:db.checks,
  gymRecords:db.gym.filter(x=>x.week===w),
  cardioRecords:db.cardio.filter(x=>x.week===w),
  recoveryRecords:db.recovery.filter(x=>x.week===w)
 };

 const instruction=kind==="daily"
  ?"Act as my evidence-informed hybrid fitness coach. Review the latest available training entries. Give concise feedback on today's session, load management, recovery and the next planned session. Do not invent missing data."
  :"Act as my evidence-informed hybrid fitness coach. Analyse this week's PPL hypertrophy, upper chest, delts, lats, pull-up progression, leg training, running, swimming and recovery. Identify trends, possible interference between endurance and hypertrophy, and 3 practical adjustments for next week. Do not invent missing data. Be cautious about pain, dizziness or unusual breathlessness.";

 return instruction+"\n\nMy training data (JSON):\n"+JSON.stringify(summary,null,2);
}

$("dailyPrompt").addEventListener("click",()=>{
 $("aiOutput").value=aiPrompt("daily");
 $("aiOutput").scrollIntoView({behavior:"smooth",block:"center"});
 toast("Daily analysis prompt prepared.");
});

$("weeklyPrompt").addEventListener("click",()=>{
 $("aiOutput").value=aiPrompt("weekly");
 $("aiOutput").scrollIntoView({behavior:"smooth",block:"center"});
 toast("Weekly report prompt prepared.");
});

$("copyPrompt").addEventListener("click",async()=>{
 try {
  await navigator.clipboard.writeText($("aiOutput").value);
  $("copyStatus").textContent="Prompt copied. Paste it into ChatGPT.";
  toast("Copied to clipboard.");
 } catch(e) {
  $("aiOutput").select();
  $("copyStatus").textContent="Select and copy the text above.";
 }
});

$("exportJson").addEventListener("click",exportJSON);
$("settingsBackup").addEventListener("click",exportJSON);
$("exportCsv").addEventListener("click",exportCSV);
$("exportQuick").addEventListener("click",exportJSON);

$("settingsWeek").value=String(db.settings.week||1);
$("dashboardWeek").value=String(db.settings.week||1);
$("gymWeek").value=String(db.settings.week||1);
$("cardioWeek").value=String(db.settings.week||1);
$("recoveryWeek").value=String(db.settings.week||1);
$("startDate").value=db.settings.startDate||"";

$("dashboardWeek").addEventListener("change",renderDashboard);

$("saveSettings").addEventListener("click",()=>{
 db.settings.week=Number($("settingsWeek").value);
 db.settings.startDate=$("startDate").value;

 ["dashboardWeek","gymWeek","cardioWeek","recoveryWeek"].forEach(id=>
  $(id).value=String(db.settings.week)
 );

 persist();
 renderDashboard();
 toast("Programme settings saved.");
});

$("restoreButton").addEventListener("click",()=>$("restoreFile").click());

$("restoreFile").addEventListener("change",async e=>{
 const f=e.target.files[0];
 if(!f)return;

 try {
  const parsed=JSON.parse(await f.text());

  if(!parsed.settings||!parsed.checks||!Array.isArray(parsed.gym)||!Array.isArray(parsed.cardio)||!Array.isArray(parsed.recovery)) {
   throw new Error("Invalid backup");
  }

  db=parsed;
  persist();
  location.reload();

 } catch(err) {
  toast("That backup file is invalid.");
 }

 e.target.value="";
});

$("clearData").addEventListener("click",()=>{
 if(confirm("Delete all local workout data and settings? Export a backup first if you need it.")) {
  localStorage.removeItem(KEY);
  location.reload();
 }
});

document.querySelectorAll(".nav-item").forEach(btn=>
 btn.addEventListener("click",()=>{
  const target=btn.dataset.page;

  document.querySelectorAll(".nav-item").forEach(x=>
   x.classList.toggle("active",x===btn)
  );

  document.querySelectorAll(".page").forEach(x=>
   x.classList.toggle("active",x.id==="page-"+target)
  );

  window.scrollTo({top:0,behavior:"smooth"});
 })
);

renderDashboard();
renderRecords();

if("serviceWorker" in navigator && location.protocol.startsWith("http")) {
 window.addEventListener("load",()=>
  navigator.serviceWorker.register("./service-worker.js").catch(()=>{})
 );
}

})();
