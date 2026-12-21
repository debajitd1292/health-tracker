const sections = [
  {id:"CBC",name:"Complete Blood Count",file:"CBC.csv"},
  {id:"LFT",name:"Liver Function Test",file:"LFT.csv"},
  {id:"KFT",name:"Kidney Function Test",file:"KFT.csv"},
  {id:"THYROID",name:"Thyroid Function",file:"THYROID.csv"},
  {id:"LIPID_PROFILE",name:"Lipid Profile",file:"LIPID_PROFILE.csv"},
  {id:"VITALS",name:"Vitals",file:"VITALS.csv"}
];
const vitalIds = ["HR","SYS","DIA","SPO2","TEMP","WEIGHT"];
const icons = {HR:"♥",SYS:"↕",DIA:"↕",SPO2:"◉",TEMP:"℃",WEIGHT:"⚖"};
const state = {member:"MEMBER_01",data:{},section:"CBC",parameter:null};
const $ = id => document.getElementById(id);
function parseCSV(text){
  const lines=text.trim().split(/\r?\n/);
  const split=line=>line.split(",");
  const head=split(lines[0]);
  return lines.slice(1).filter(Boolean).map(line=>{const cells=split(line);return Object.fromEntries(head.map((h,i)=>[h,cells[i]??""]));});
}
async function loadSection(section){
  const url = `./sample-data/${state.member}/${section.file}`;
  const response=await fetch(url);
  if(!response.ok) throw new Error(`Unable to load ${section.file}`);
  const text=await response.text();
  const lines=text.trim().split(/\r?\n/);
  const headers=lines[0].split(",");
  return lines.slice(1).filter(Boolean).map(line=>{const cells=line.split(",");return Object.fromEntries(headers.map((h,i)=>[h,cells[i]??""]));});
}
async function loadAll(){
  $("vitalsGrid").innerHTML='<div class="loading">Loading sample readings…</div>';
  try{
    const results=await Promise.all(sections.map(async s=>[s.id,await loadSection(s)]));
    state.data=Object.fromEntries(results);
    renderVitals();renderSections();populateHistory();
  }catch(error){$("vitalsGrid").innerHTML='<p class="muted">Could not load sample CSVs. Open this prototype through a web server or GitHub Pages, not directly as a local file.</p>';console.error(error);}
}
function readings(row){return Object.keys(row).filter(k=>/^\d{2}-\d{2}-\d{2}$/.test(k)).map(date=>({date,value:Number(row[date])})).filter(x=>Number.isFinite(x.value));}
function latest(row){return readings(row).at(-1);}
function renderVitals(){
  const rows=state.data.VITALS||[];
  $("vitalsGrid").innerHTML=vitalIds.map(id=>{
    const row=rows.find(r=>r.parameter_id===id);if(!row)return "";
    const last=latest(row);return `<button class="vital-card" data-vital="${id}"><span class="vital-top"><span class="vital-name">${row.parameter_name}</span><span class="vital-icon">${icons[id]||"•"}</span></span><span class="vital-value">${last?.value??"—"} <span class="vital-unit">${row.unit}</span></span><span class="vital-foot"><span>Latest reading</span><span>${last?.date||"No date"} · View trend ↗</span></span></button>`;
  }).join("");
  document.querySelectorAll("[data-vital]").forEach(b=>b.addEventListener("click",()=>showVital(b.dataset.vital)));
}
function renderSections(){
  $("sectionGrid").innerHTML=sections.filter(s=>s.id!=="VITALS").map(s=>`<button class="section-card" data-section="${s.id}"><strong>${s.name}</strong><span>${(state.data[s.id]||[]).length} parameters · Open history →</span></button>`).join("");
  document.querySelectorAll("[data-section]").forEach(b=>b.addEventListener("click",()=>openSection(b.dataset.section)));
}
function populateHistory(){
  $("sectionSelect").innerHTML=sections.filter(s=>s.id!=="VITALS").map(s=>`<option value="${s.id}">${s.name}</option>`).join("");
  $("sectionSelect").value=state.section;
  renderParameterList();
}
function renderParameterList(){
  state.section=$("sectionSelect").value;
  const rows=state.data[state.section]||[];
  if(!rows.some(r=>r.parameter_id===state.parameter))state.parameter=rows[0]?.parameter_id||null;
  $("parameterList").innerHTML=rows.map(r=>`<button class="parameter-button ${r.parameter_id===state.parameter?"active":""}" data-param="${r.parameter_id}">${r.parameter_name}</button>`).join("");
  document.querySelectorAll("[data-param]").forEach(b=>b.addEventListener("click",()=>{state.parameter=b.dataset.param;renderParameterList();renderParameterDetail();}));
  renderParameterDetail();
}
function chartSVG(points,label){
  if(!points.length)return '<p class="muted">No readings available.</p>';
  const w=540,h=190,left=35,right=15,top=18,bottom=36;
  const vals=points.map(p=>p.value),min=Math.min(...vals),max=Math.max(...vals),pad=(max-min||1)*.25,lo=min-pad,hi=max+pad;
  const x=i=>left+i*(w-left-right)/Math.max(1,points.length-1),y=v=>top+(hi-v)*(h-top-bottom)/(hi-lo);
  const path=points.map((p,i)=>`${i?"L":"M"} ${x(i)} ${y(p.value)}`).join(" ");
  const dots=points.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.value)}" r="4" fill="#2e78b4"/><text x="${x(i)}" y="${h-12}" text-anchor="middle" font-size="10" fill="#718294">${p.date}</text><text x="${x(i)}" y="${y(p.value)-11}" text-anchor="middle" font-size="10" fill="#234d70">${p.value}</text>`).join("");
  return `<div class="chart-wrap"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label} trend"><line x1="${left}" y1="${h-bottom}" x2="${w-right}" y2="${h-bottom}" stroke="#dce5ec"/><path d="${path}" fill="none" stroke="#2e78b4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg></div>`;
}
function showVital(id){
  const row=(state.data.VITALS||[]).find(r=>r.parameter_id===id);if(!row)return;
  $("dialogTitle").textContent=row.parameter_name;
  $("dialogChart").innerHTML=chartSVG(readings(row).slice(-10),row.parameter_name);
  $("chartDialog").showModal();
}
function openSection(id){
  state.section=id;state.parameter=null;
  document.querySelector('[data-view="history"]').click();
  $("sectionSelect").value=id;renderParameterList();
}
function renderParameterDetail(){
  const row=(state.data[state.section]||[]).find(r=>r.parameter_id===state.parameter);
  if(!row){$("parameterDetail").innerHTML='<p class="muted">No parameter selected.</p>';return;}
  const points=readings(row),min=row.reference_min===""?null:Number(row.reference_min),max=row.reference_max===""?null:Number(row.reference_max);
  const range=min===null||max===null?"No universal range":`${min}–${max} ${row.unit}`;
  const table=points.map(p=>{const ok=(min===null||p.value>=min)&&(max===null||p.value<=max);return `<tr><td>${p.date}</td><td class="${ok?"in-range":"out-range"}">${p.value} ${row.unit}</td><td>${ok?"Within illustrative range":"Outside illustrative range"}</td></tr>`;}).join("");
  $("parameterDetail").innerHTML=`<h3>${row.parameter_name}</h3><div class="detail-meta">${sections.find(s=>s.id===state.section)?.name} · Unit: ${row.unit}</div><span class="range-pill">Illustrative reference range: ${range}</span>${chartSVG(points.slice(-10),row.parameter_name)}<table class="history-table"><thead><tr><th>REPORT DATE</th><th>RESULT</th><th>RANGE CHECK</th></tr></thead><tbody>${table}</tbody></table>`;
}
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===tab));
  const view=tab.dataset.view;
  $("overviewView").classList.toggle("hidden",view!=="overview");
  $("historyView").classList.toggle("hidden",view!=="history");
  $("documentsView").classList.toggle("hidden",!["reports","images","prescriptions"].includes(view));
  if(["reports","images","prescriptions"].includes(view)){
    const title=view[0].toUpperCase()+view.slice(1);$("documentTitle").textContent=title;$("documentEyebrow").textContent=title.toUpperCase();
  }
}));
document.querySelector("[data-open-history]").addEventListener("click",()=>document.querySelector('[data-view="history"]').click());
$("sectionSelect").addEventListener("change",()=>{state.parameter=null;renderParameterList();});
$("memberSelect").addEventListener("change",e=>{state.member=e.target.value;loadAll();});
$("closeDialog").addEventListener("click",()=>$("chartDialog").close());
$("chartDialog").addEventListener("click",e=>{if(e.target===$("chartDialog"))$("chartDialog").close();});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.warn));
loadAll();
