const GA_API_URL = "https://script.google.com/macros/s/AKfycbw7hklFEehjfn1_8mlG14EdyCeihHAiv34ITbj2TqUs8BU_fp4bW2iQE6HN9rQqZBIt/exec";
let gaSessionToken = "";
let gaLatest = null;
const ga$ = id => document.getElementById(id);
const gaDepartments = ["GA","HR","SHE","LOGISTIK","OPERATIONAL","MOBILE PLANT","FIXED PLANT","POWER PLANT","INFRA DAN PROJECT","INFRA DAN PROJECT RIWANG","INFRA DAN PROJECT TABRU","INFRA DAN PROJECT LORI"];
const gaFmt = n => Number(n||0).toLocaleString("id-ID");
function gaJsonp(params){
  return new Promise((resolve,reject)=>{
    const cb="dspGA_"+Date.now()+"_"+Math.floor(Math.random()*100000);
    const script=document.createElement("script");
    const timer=setTimeout(()=>{delete window[cb];script.remove();reject(new Error("Waktu koneksi habis. Periksa deployment Apps Script."));},18000);
    window[cb]=data=>{clearTimeout(timer);delete window[cb];script.remove();resolve(data);};
    script.onerror=()=>{clearTimeout(timer);delete window[cb];script.remove();reject(new Error("Tidak dapat menghubungi Apps Script."));};
    script.src=GA_API_URL+"?"+new URLSearchParams({...params,callback:cb}).toString();
    document.body.appendChild(script);
  });
}
function gaShowLogin(){ga$("gaLoginModal").hidden=false;ga$("gaPassword").value="";ga$("gaLoginError").textContent="";setTimeout(()=>ga$("gaPassword").focus(),80);}
function gaOpenDashboard(){
  document.body.classList.add("ga-dashboard-mode");
  ga$("gaLoginModal").hidden=true;
  document.querySelectorAll("main > section:not(#gaDashboardView), main > #status").forEach(el=>el.hidden=true);
  ga$("gaDashboardView").hidden=false;
  gaLoadDashboard();
}
function gaBackForm(){
  document.body.classList.remove("ga-dashboard-mode");
  ga$("gaDashboardView").hidden=true;
  document.querySelectorAll("main > section:not(#gaDashboardView), main > #status").forEach(el=>el.hidden=false);
  window.scrollTo({top:0,behavior:"smooth"});
}
async function gaLogin(){
  const btn=ga$("gaLogin"),password=ga$("gaPassword").value.trim();
  if(!password){ga$("gaLoginError").textContent="Masukkan sandi Admin.";return;}
  btn.disabled=true;btn.textContent="Memeriksa…";
  try{
    const res=await gaJsonp({action:"gaLogin",code:password});
    if(!res||!res.ok||!res.token)throw new Error(res?.error||"Sandi Admin salah.");
    gaSessionToken=res.token;gaOpenDashboard();
  }catch(e){ga$("gaLoginError").textContent=e.message;}
  finally{btn.disabled=false;btn.textContent="Buka Dashboard";}
}
function gaEsc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function gaCanvas(id,labels,values,type="line"){
  const c=ga$(id),ctx=c.getContext("2d"),w=c.clientWidth||320,h=c.clientHeight||200,dpr=window.devicePixelRatio||1;
  c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
  const pad={l:34,r:10,t:14,b:28},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b,max=Math.max(5,...values)*1.15;
  ctx.font="10px system-ui";ctx.fillStyle="#8792a2";ctx.strokeStyle="#edf0f4";
  for(let i=0;i<5;i++){const y=pad.t+ch*i/4;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText(String(Math.round(max*(1-i/4))),2,y+3);}
  const x=i=>pad.l+(labels.length<=1?cw/2:i*cw/(labels.length-1)),y=v=>pad.t+ch-(v/max)*ch;
  if(type==="line"){
    ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle="#bd70a7";ctx.lineWidth=2.7;ctx.stroke();
    values.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v),3,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.strokeStyle="#bd70a7";ctx.lineWidth=2;ctx.stroke();});
  }else{
    const bw=Math.min(24,cw/Math.max(labels.length,1)*.55);values.forEach((v,i)=>{const xx=pad.l+(i+.5)*cw/labels.length,yy=y(v);ctx.fillStyle=["#b77aa8","#8e9ec0","#a68bc5","#d29bb9"][i%4];ctx.beginPath();ctx.roundRect(xx-bw/2,yy,bw,pad.t+ch-yy,5);ctx.fill();});
  }
  labels.forEach((l,i)=>{if(labels.length>14&&i%4!==0)return;ctx.fillStyle="#8792a2";ctx.fillText(String(l),x(i)-5,h-7);});
}
function gaDonut(items){
  const c=ga$("gaMealChart"),ctx=c.getContext("2d"),w=c.clientWidth||300,h=c.clientHeight||200,dpr=devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);
  const colors=["#bd70a7","#8e9ec0","#a68bc5","#d29bb9"],total=items.reduce((s,x)=>s+x.value,0);let start=-Math.PI/2;
  items.forEach((it,i)=>{const a=total?it.value/total*Math.PI*2:0;ctx.beginPath();ctx.arc(w/2,h*.47,Math.min(w,h)*.31,start,start+a);ctx.strokeStyle=colors[i%4];ctx.lineWidth=20;ctx.stroke();start+=a;});
  ctx.textAlign="center";ctx.fillStyle="#293950";ctx.font="bold 21px system-ui";ctx.fillText(gaFmt(total),w/2,h*.48+3);ctx.font="10px system-ui";ctx.fillStyle="#8993a3";ctx.fillText("Total porsi",w/2,h*.48+18);
  ga$("gaMealLegend").innerHTML=items.map((x,i)=>`<span style="--c:${colors[i%4]}">${gaEsc(x.label)} ${gaFmt(x.value)}</span>`).join("");
}
function gaRender(data){
  gaLatest=data;const k=data.kpi||{};
  ga$("gaK1").textContent=gaFmt(k.requests);ga$("gaK2").textContent=gaFmt(k.pending);ga$("gaK3").textContent=gaFmt(k.portions);ga$("gaK4").textContent=gaFmt(k.monthPortions);
  const daily=data.daily||[];gaCanvas("gaDailyChart",daily.map(x=>x.label),daily.map(x=>x.value));
  gaDonut((data.meals||[]).map(x=>({label:x.label,value:Number(x.value)||0})));
  const deps=data.departments||[],max=Math.max(1,...deps.map(x=>Number(x.portions)||0));
  ga$("gaDeptBars").innerHTML=deps.length?deps.map(x=>`<div class="ga-barline"><b>${gaEsc(x.name)}</b><div class="ga-track"><div class="ga-fill" style="width:${(x.portions/max*100).toFixed(1)}%"></div></div><span>${gaFmt(x.portions)}</span></div>`).join(""):'<p class="hint">Belum ada data pada tanggal ini.</p>';
  ga$("gaRows").innerHTML=deps.length?deps.map(x=>`<tr><td>${gaEsc(x.name)}</td><td>Rekap spreadsheet</td><td>${gaFmt(x.portions)}</td></tr>`).join(""):'<tr><td colspan="3">Belum ada data untuk filter ini.</td></tr>';
  ga$("gaNotice").className="ga-notice";ga$("gaNotice").textContent=data.message||"Data berhasil dimuat.";
}
async function gaLoadDashboard(){
  if(!gaSessionToken)return;
  const date=ga$("gaDate").value,department=ga$("gaDept").value;
  ga$("gaNotice").className="ga-notice";ga$("gaNotice").textContent="Memuat data spreadsheet…";
  try{
    const res=await gaJsonp({action:"gaDashboard",date,department,token:gaSessionToken});
    if(!res||!res.ok)throw new Error(res?.error||"Sesi Admin tidak valid.");
    gaRender(res.data);
  }catch(e){ga$("gaNotice").className="ga-notice error";ga$("gaNotice").textContent=e.message;if(/sesi|token/i.test(e.message)){gaSessionToken="";}}
}
function gaExportCSV(){
  const rows=gaLatest?.departments||[],lines=[["Departemen","Total Porsi"],...rows.map(x=>[x.name,x.portions])].map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(","));
  const blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="DSP_Rekap_Konsumsi_"+ga$("gaDate").value+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
document.addEventListener("DOMContentLoaded",()=>{
  gaDepartments.forEach(d=>{const o=document.createElement("option");o.value=d;o.textContent=d;ga$("gaDept").appendChild(o);});
  ga$("gaDate").value=new Date().toISOString().slice(0,10);
  ga$("openGaDashboard").addEventListener("click",gaShowLogin);
  ga$("gaCancel").addEventListener("click",()=>ga$("gaLoginModal").hidden=true);
  ga$("gaLogin").addEventListener("click",gaLogin);
  ga$("gaPassword").addEventListener("keydown",e=>{if(e.key==="Enter")gaLogin();});
  ga$("backToForm").addEventListener("click",gaBackForm);
  ga$("gaRefresh").addEventListener("click",gaLoadDashboard);
  ga$("gaDate").addEventListener("change",gaLoadDashboard);
  ga$("gaDept").addEventListener("change",gaLoadDashboard);
  ga$("gaExport").addEventListener("click",gaExportCSV);
});
