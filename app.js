const $=id=>document.getElementById(id);
let master, lastPdfBlob=null, lastPdfName="", extraRoles=[];
const mealNames=["Pagi","Siang","Sore","Shift 2"], kinds=["Kotak","Bungkus"];
async function init(){
  master=await (await fetch("master.json")).json();
  $("form").innerHTML=master.forms.map(f=>`<option value="${f.id}">${f.label}</option>`).join("");
  $("departmentCards").innerHTML=master.forms.map(f=>`<button type="button" class="department-card" data-dept="${f.id}"><span class="dept-icon">▦</span><strong>${f.label}</strong><small>Buka formulir →</small></button>`).join("");
  document.querySelectorAll("[data-dept]").forEach(b=>b.onclick=()=>selectDepartment(b.dataset.dept));
  $("changeDepartment").onclick=()=>{document.querySelectorAll(".request-panel").forEach(x=>x.hidden=true);$("departmentPicker").hidden=false;$("status").textContent="Pilih departemen untuk melanjutkan.";};
  $("addRoleRow").onclick=()=>{extraRoles.push(`JABATAN TAMBAHAN ${extraRoles.length+1}`);renderRoles();};
  $("date").value=new Date().toISOString().slice(0,10);
  $("form").onchange=()=>{extraRoles=[];renderRoles();}; renderRoles(); renderReceivers();
  document.querySelectorAll("[data-clear]").forEach(b=>b.onclick=()=>clearSig(b.dataset.clear));
  document.querySelectorAll("[data-import]").forEach(b=>b.onclick=()=>pasteOrChoose(b.dataset.import));
  document.querySelectorAll("[data-camera]").forEach(b=>b.onclick=()=>{const input=$("file-"+b.dataset.camera);input.setAttribute("capture","environment");input.click();});
  ["sigAuthor","sigReceiver"].forEach(id=>$("file-"+id).addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];if(f)processSignatureFile(id,f);e.target.value="";}));
  setupSig("sigAuthor"); setupSig("sigReceiver");
  $("mainAction").onclick=handleMainAction;
  $("downloadPdfAction").onclick=downloadPDF;
  $("openDeptArchive").onclick=openDepartmentArchive;
  $("archiveBack").onclick=()=>{$("deptArchiveView").hidden=true;document.querySelectorAll(".request-panel").forEach(x=>x.hidden=false);};
  $("archiveDateFilter").oninput=renderArchiveList; $("archiveSearch").oninput=renderArchiveList;
}
function selectDepartment(id){
  $("form").value=id;extraRoles=[];$("departmentPicker").hidden=true;
  document.querySelectorAll(".request-panel").forEach(x=>x.hidden=false);
  const label=master.forms.find(f=>f.id===id)?.label||id;$("selectedDepartment").textContent=label;
  renderRoles();renderReceivers();window.scrollTo({top:0,behavior:"smooth"});
}
function getRoles(){const id=$("form").value;return [...(master.departments[id]||master.departments["INFRA DAN PROJECT"]||[]),...extraRoles];}
function renderRoles(){
  const roles=getRoles();
  $("roleRows").innerHTML=roles.map((r,i)=>`<div class="role"><strong>${i+1}. ${i<(master.departments[$("form").value]||[]).length?r:`<input class="extra-role-name" data-extra="${i-(master.departments[$("form").value]||[]).length}" value="${r}" aria-label="Nama jabatan tambahan" placeholder="Nama jabatan">`}</strong><div class="mealgrid">${mealNames.flatMap((m,mi)=>kinds.map((k,ki)=>`<label>${m} ${k}<input type="number" min="0" step="1" value="" id="v-${i}-${mi*2+ki}" placeholder="0" inputmode="numeric"></label>`)).join("")}</div></div>`).join("");
  $("roleRows").querySelectorAll(".extra-role-name").forEach(x=>x.addEventListener("input",()=>{const n=Number(x.dataset.extra);extraRoles[n]=x.value;}));
  $("roleRows").querySelectorAll("input").forEach(x=>x.addEventListener("input",calcTotals)); calcTotals();
}
function renderReceivers(){
  $("receivers").innerHTML=["Pagi","Siang","Malam","Shift 2"].map((n,i)=>`<label>Diterima oleh — ${n}<input id="receiver${i}" placeholder="Nama penerima"></label>`).join("");
}
function calcTotals(){
  const roles=getRoles();
  let t=Array(8).fill(0);
  roles.forEach((r,i)=>{for(let j=0;j<8;j++)t[j]+=Math.max(0,Math.floor(Number($(`v-${i}-${j}`).value)||0));});
  $("totals").textContent=mealNames.map((m,i)=>`${m}: Kotak ${t[i*2]} · Bungkus ${t[i*2+1]} · Total ${t[i*2]+t[i*2+1]}`).join(" | ");
  return t;
}

// Integrasi backend DSP Request Konsumsi V24.
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwwYwDn3RMPUr3ZDm8LHK9IgZxPEE-qAdiuOHcdn4EUGKclZkXVMcfnxl6ohfCeLWADjw/exec";

// Pemetaan ke MASTER_DEPARTEMEN pada database V24.
// Form INFRA/PROJECT dan lokasi turunannya memakai ID master yang berbeda.
const DEPARTMENT_ID_MAP = {
  "GA":"DEP-001", "HR":"DEP-002", "SHE":"DEP-003", "LOGISTIK":"DEP-004",
  "OPERATIONAL":"DEP-005", "MOBILE PLANT":"DEP-006", "FIXED PLANT":"DEP-007",
  "POWER PLANT":"DEP-008", "DREDGING":"DEP-015",
  "INFRA DAN PROJECT":"DEP-009",
  "INFRA DAN PROJECT RIWANG":"DEP-011",
  "INFRA DAN PROJECT TABRU":"DEP-012",
  "INFRA DAN PROJECT LORI":"DEP-013"
};
const V24_MEALS = ["Pagi", "Siang", "Sore", "Shift 2"];
let submissionReady=false;
let lastSubmissionId="";

async function handleMainAction(){
  const btn=$("mainAction");
  if(submissionReady){ await sharePDF(); return; }
  const formId=$("form").value;
  const departmentId=DEPARTMENT_ID_MAP[formId];
  const date=$("date").value;
  const roles=getRoles();
  if(!departmentId){ alert("Pemetaan departemen belum tersedia untuk "+formId+". Jangan kirim dulu; hubungi administrator."); return; }
  if(!date){ alert("Pilih tanggal konsumsi terlebih dahulu."); return; }
  if(!$("author").value.trim()){ alert("Isi nama pengaju terlebih dahulu."); return; }

  // Backend menyimpan satu record detail untuk setiap jabatan dan periode makan.
  const items=[];
  roles.forEach((name,i)=>{
    V24_MEALS.forEach((meal,m)=>{
      const kotak=Math.max(0,Math.floor(Number($("v-"+i+"-"+(m*2)).value)||0));
      const bungkus=Math.max(0,Math.floor(Number($("v-"+i+"-"+(m*2+1)).value)||0));
      if(kotak>0 || bungkus>0){
        items.push({nama_jabatan:String(name||"").trim(),periode_makan:meal,jumlah_kotak:kotak,jumlah_bungkus:bungkus});
      }
    });
  });
  if(!items.length){ alert("Isi minimal satu jumlah konsumsi sebelum mengajukan."); return; }

  // ID tetap per pengaju + departemen + tanggal: submit ulang untuk kunci ini
  // merupakan revisi order yang sama, bukan order baru yang dijumlahkan.
  const author=$("author").value.trim();
  const orderKey=`DSP_ORDER_${formId}_${date}_${author.toLowerCase().replace(/[^a-z0-9]+/g,"_")}`;
  let requestId=localStorage.getItem(orderKey);
  if(!requestId){ requestId=(crypto.randomUUID?crypto.randomUUID():`DSP-${Date.now()}-${Math.random().toString(36).slice(2,8)}`); localStorage.setItem(orderKey,requestId); }
  lastSubmissionId=requestId;
  const payload={
    action:"submitRequest",
    request_id:requestId,
    formId:formId,
    department_id:departmentId,
    tanggal_konsumsi:date,
    dibuat_oleh:author,
    catatan_departemen:"",
    items:items
  };
  btn.disabled=true; btn.textContent="Mengirim…";
  $("status").textContent="Mengirim pengajuan ke database V24 dan menyiapkan PDF…";
  try{
    // Apps Script ContentService lintas domain memakai no-cors; browser tidak dapat
    // membaca body respons. Karena itu status simpan harus diverifikasi di Google Sheets.
    await fetch(GOOGLE_SCRIPT_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
    await makePDF();
    await uploadArchivePdf();
    submissionReady=true;
    btn.textContent="Bagikan PDF Pengajuan";
    $("downloadPdfAction").hidden=false;
    $("status").textContent="Permintaan pengiriman sudah dikirim. PDF lokal siap. Verifikasi baris PENGAJUAN dan DETAIL_PENGAJUAN_VERSI di Google Sheets sebelum menganggap transaksi tersimpan.";
    alert("Permintaan pengajuan sudah dikirim dan PDF disiapkan. Karena browser tidak dapat membaca balasan Apps Script pada mode no-cors, periksa tab PENGAJUAN dan DETAIL_PENGAJUAN_VERSI di Google Sheets untuk memastikan data benar-benar tersimpan.");
  }catch(err){
    btn.textContent="Ajukan";
    $("status").textContent="Pengajuan/PDF gagal diproses: "+err.message;
    alert("Proses gagal: "+err.message);
  }finally{btn.disabled=false;}
}

// Import/paste/camera signature. White paper is removed into alpha transparency.
async function pasteOrChoose(id){
  try{
    if(navigator.clipboard&&navigator.clipboard.read){
      const items=await navigator.clipboard.read();
      for(const item of items){const type=item.types.find(t=>t.startsWith('image/'));if(type){const blob=await item.getType(type);await processSignatureFile(id,blob);return;}}
    }
  }catch(e){}
  $("file-"+id).removeAttribute("capture");$("file-"+id).click();
}
async function processSignatureFile(id,file){
  try{
    const url=URL.createObjectURL(file),img=new Image();
    await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url;});
    const max=1400,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    const src=document.createElement('canvas');src.width=Math.max(1,Math.round(img.naturalWidth*scale));src.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const sx=src.getContext('2d',{willReadFrequently:true});sx.drawImage(img,0,0,src.width,src.height);URL.revokeObjectURL(url);
    const im=sx.getImageData(0,0,src.width,src.height),d=im.data;let minX=src.width,minY=src.height,maxX=-1,maxY=-1;
    for(let y=0;y<src.height;y++)for(let x=0;x<src.width;x++){
      const k=(y*src.width+x)*4,r=d[k],g=d[k+1],b=d[k+2],bright=(r+g+b)/3,spread=Math.max(r,g,b)-Math.min(r,g,b);
      // Preserve dark ink; fade white/light paper and pale shadows to transparent.
      let ink=255-bright;
      if(bright>238 && spread<35) d[k+3]=0;
      else if(bright>205 && spread<42) d[k+3]=Math.round(255*Math.max(0,Math.min(1,(238-bright)/33)));
      else d[k+3]=Math.max(d[k+3],Math.round(255*Math.max(.25,Math.min(1,ink/105))));
      if(d[k+3]>18){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
    }
    if(maxX<0)throw new Error('Tanda tangan tidak terbaca. Coba foto lebih dekat dengan tinta gelap dan kertas terang.');
    const pad=Math.round(Math.max(8,Math.min(src.width,src.height)*.025));minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(src.width-1,maxX+pad);maxY=Math.min(src.height-1,maxY+pad);
    const crop=document.createElement('canvas');crop.width=maxX-minX+1;crop.height=maxY-minY+1;
    const cx=crop.getContext('2d');const cropped=cx.createImageData(crop.width,crop.height);
    for(let y=0;y<crop.height;y++)for(let x=0;x<crop.width;x++){const a=((y+minY)*src.width+(x+minX))*4,b=(y*crop.width+x)*4;cropped.data.set(d.subarray(a,a+4),b);}cx.putImageData(cropped,0,0);
    const target=$(id),ctx=target.getContext('2d');ctx.clearRect(0,0,target.width,target.height);
    const fit=Math.min((target.width-24)/crop.width,(target.height-18)/crop.height);const w=crop.width*fit,h=crop.height*fit;
    ctx.drawImage(crop,(target.width-w)/2,(target.height-h)/2,w,h);
    $('status').textContent='Tanda tangan berhasil ditempel. Latar foto sudah dibuat transparan.';
  }catch(err){alert('Gagal mengambil tanda tangan: '+err.message);}
}
// Also allow direct Ctrl/Cmd+V paste while the signature area is focused.
document.addEventListener('paste',async e=>{const active=document.activeElement;if(!active||!['sigAuthor','sigReceiver'].includes(active.id))return;const item=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));if(item){e.preventDefault();await processSignatureFile(active.id,item.getAsFile());}});

function setupSig(id){
  const c=$(id),ctx=c.getContext("2d");let down=false;
  ctx.strokeStyle="#111";ctx.lineWidth=3;ctx.lineCap="round";
  function pos(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height];}
  c.addEventListener("pointerdown",e=>{down=true;c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...pos(e));});
  c.addEventListener("pointermove",e=>{if(down){ctx.lineTo(...pos(e));ctx.stroke();}});
  ["pointerup","pointercancel"].forEach(ev=>c.addEventListener(ev,()=>down=false));
}
function clearSig(id){const c=$(id);c.getContext("2d").clearRect(0,0,c.width,c.height);}
function isSignatureEmpty(c){
  const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
  for(let i=3;i<d.length;i+=4)if(d[i]>0)return false; return true;
}
let lastPdfBytes=null;
async function makePDF(){
  if(!window.PDFLib)throw Error("Library PDF belum termuat. Periksa koneksi internet.");
  const form=master.forms.find(f=>f.id===$("form").value);
  const response=await fetch(encodeURIComponent(form.file));
  if(!response.ok)throw Error("Template PDF tidak ditemukan: "+form.file);
  const pdf=await PDFLib.PDFDocument.load(await response.arrayBuffer());
  const page=pdf.getPages()[0],font=await pdf.embedFont(PDFLib.StandardFonts.Helvetica),bold=await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const text=(value,x,top,size=8,strong=false)=>{
    if(value===null||value===undefined||value==="")return;
    page.drawText(String(value),{x,y:792-top-size,size,font:strong?bold:font,color:PDFLib.rgb(0,0,0)});
  };
  const totals=calcTotals(), roles=getRoles(), baseRoles=master.departments[form.id]||[];
  // Role names are already printed on the source form. Only enter numeric values.
  // Source form table rows start at top 236.4pt with 13.85pt spacing.
  const rowTop=236.4,rowHeight=13.85;
  // Horizontal centers measured from the original letter-size PDF.
  const colX=[260.5,305.5,349.5,394.5,438.5,483.5,527.5,572.5];
  if(roles.length>23)throw Error("Form hanya menyediakan 23 baris jabatan. Hapus atau gabungkan jabatan tambahan agar tetap muat di tabel utama.");
  for(let i=0;i<Math.min(roles.length,23);i++){
    // Jabatan bawaan sudah tercetak pada template. Jabatan tambahan ditulis
    // ke baris kosong tepat di bawah daftar bawaan, tanpa membuat halaman lampiran.
    if(i>=baseRoles.length)text(String(roles[i]).slice(0,30),79,rowTop+i*rowHeight,6.5,false);
    for(let j=0;j<8;j++){
      const v=Math.max(0,Math.floor(Number($(`v-${i}-${j}`).value)||0));
      if(v)text(v,colX[j]-3,rowTop+i*rowHeight,7,true);
    }
  }
  // Totals: Kotak values only in Kotak cells; Bungkus only in Bungkus cells.
  // Total row shows the combined count once per meal, in the Kotak cell of that meal.
  const totalRows={kotak:577.5,bungkus:592.0,total:621.0};
  for(let meal=0;meal<4;meal++){
    if(totals[meal*2])text(totals[meal*2],colX[meal*2]-3,totalRows.kotak,7,true);
    if(totals[meal*2+1])text(totals[meal*2+1],colX[meal*2+1]-3,totalRows.bungkus,7,true);
    const combined=totals[meal*2]+totals[meal*2+1];
    if(combined)text(combined,colX[meal*2]-3,totalRows.total,7,true);
  }
  // Name goes inside the parentheses already printed on the original PDF.
  text($("author").value,27,739.0,8,true);
  // Receiver names go inside their pre-printed parentheses.
  const receiverX=[248,337,426,515];
  for(let i=0;i<4;i++)text($(`receiver${i}`).value,receiverX[i],739.0,6.5,true);
  // Date: spell out weekday and Indonesian month, above the preprinted "Dibuat oleh," label.
  const date=$("date").value;
  if(date){
    const [yy,mm,dd]=date.split("-").map(Number);
    const localDate=new Date(yy,mm-1,dd);
    const dateLabel=new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(localDate);
    const titleDate=dateLabel.charAt(0).toLocaleUpperCase("id-ID")+dateLabel.slice(1);
    text(titleDate,27,642,8,true);
  }
  // Crop transparent canvas margins so the drawn signature stays compact and centered.
  async function embedTrimmedSignature(canvas, box){
    const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
    const pixels=ctx.getImageData(0,0,w,h).data;
    let minX=w,minY=h,maxX=-1,maxY=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(pixels[(y*w+x)*4+3]>12){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
    }
    if(maxX<0)return null;
    const pad=7;minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(w-1,maxX+pad);maxY=Math.min(h-1,maxY+pad);
    const crop=document.createElement("canvas");crop.width=maxX-minX+1;crop.height=maxY-minY+1;
    crop.getContext("2d").drawImage(canvas,minX,minY,crop.width,crop.height,0,0,crop.width,crop.height);
    const png=await pdf.embedPng(crop.toDataURL("image/png"));
    const scale=Math.min(box.width/png.width,box.height/png.height);
    const dw=png.width*scale,dh=png.height*scale;
    page.drawImage(png,{x:box.x+(box.width-dw)/2,y:box.y+(box.height-dh)/2,width:dw,height:dh});
  }
  // Small author signature area below "Dibuat oleh," and above the printed name in parentheses.
  await embedTrimmedSignature($("sigAuthor"),{x:8,y:63,width:76,height:38});
  // Receiver signature stays compact within its designated receiver block.
  await embedTrimmedSignature($("sigReceiver"),{x:252,y:54,width:300,height:28});
  // Jabatan tambahan dan nilainya ditulis langsung pada baris kosong tabel utama. Tidak membuat halaman lampiran.
  lastPdfBytes=await pdf.save();
  lastPdfBlob=new Blob([lastPdfBytes],{type:"application/pdf"});
  const safe=form.id.replaceAll(" ","_");
  lastPdfName=`DSP_Konsumsi_${safe}_${date||"tanggal"}.pdf`;
  return {blob:lastPdfBlob,name:lastPdfName};
}
function downloadPDF(){
  if(!lastPdfBlob){alert("PDF belum tersedia. Ajukan terlebih dahulu.");return;}
  const url=URL.createObjectURL(lastPdfBlob),a=document.createElement("a");
  a.href=url;a.download=lastPdfName;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
}

async function sharePDF(){
  if(!lastPdfBlob){$("status").textContent="PDF belum tersedia. Ajukan terlebih dahulu.";return;}
  const file=new File([lastPdfBlob],lastPdfName,{type:"application/pdf"});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
    try{await navigator.share({files:[file],title:"Pengajuan Konsumsi DSP",text:"Terlampir PDF pengajuan konsumsi."});}
    catch(e){if(e.name!=="AbortError")$("status").textContent="Gagal membagikan: "+e.message;}
  }else{
    const url=URL.createObjectURL(lastPdfBlob),a=document.createElement("a");
    a.href=url;a.download=lastPdfName;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
    $("status").textContent="PDF diunduh. Perangkat ini belum mendukung berbagi file langsung. Lampirkan PDF tersebut di WhatsApp GA.";
  }
}
init().catch(e=>$("status").textContent="Gagal memuat aplikasi: "+e.message);

let departmentArchiveRows=[];
function jsonp(url){return new Promise((resolve,reject)=>{const cb="dspArchiveCb"+Date.now();const script=document.createElement("script");window[cb]=data=>{resolve(data);delete window[cb];script.remove();};script.onerror=()=>{reject(Error("Gagal membaca arsip dari Apps Script"));delete window[cb];script.remove();};script.src=url+"&callback="+cb;document.body.appendChild(script);});}
async function openDepartmentArchive(){
 const dept=$("form").value; document.querySelectorAll(".request-panel").forEach(x=>x.hidden=true); $("deptArchiveView").hidden=false; $("archiveDeptTitle").textContent=master.forms.find(f=>f.id===dept)?.label||dept; $("archiveList").innerHTML="<p class='hint'>Memuat arsip pengajuan...</p>";
 try{const data=await jsonp(GOOGLE_SCRIPT_URL+"?action=departmentArchives&department="+encodeURIComponent(dept));if(!data.ok)throw Error(data.error||"Gagal memuat");departmentArchiveRows=data.archives||[];renderArchiveList();}
 catch(e){$("archiveList").innerHTML="<p class='hint'>Arsip belum dapat dimuat. Pastikan Apps Script versi arsip sudah di-deploy.</p>";}
}
function renderArchiveList(){const date=$('archiveDateFilter').value, q=$('archiveSearch').value.toLowerCase();const rows=departmentArchiveRows.filter(r=>(!date||String(r.tanggal_konsumsi).slice(0,10)===date)&&(!q||String(r.pengaju+" "+r.request_id).toLowerCase().includes(q)));if(!rows.length){$('archiveList').innerHTML="<p class='hint'>Belum ada pengajuan tersimpan untuk filter ini.</p>";return;}
 $('archiveList').innerHTML=rows.map(r=>`<article class="ga-card" style="margin:12px 0;padding:16px"><b>${escapeHtml(r.department||'Departemen')}</b><p>Tanggal konsumsi: ${escapeHtml(String(r.tanggal_konsumsi||''))}</p><p>Pengaju: ${escapeHtml(r.pengaju||'—')}</p><p>Status: ${escapeHtml(r.status||'Tersimpan')}</p>${r.pdf_url?`<a class="primary" href="${r.pdf_url}" target="_blank" rel="noopener">Lihat / Download PDF</a>`:'<span class="hint">PDF sedang diproses / belum tersimpan</span>'}</article>`).join("");}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function uploadArchivePdf(){
 if(!lastPdfBlob||!lastSubmissionId)return;
 const base64=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(String(fr.result).split(',')[1]);fr.onerror=reject;fr.readAsDataURL(lastPdfBlob);});
 const payload={action:"saveArchivePdf",request_id:lastSubmissionId,department:$('form').value,file_name:lastPdfName,pdf_base64:base64};
 await fetch(GOOGLE_SCRIPT_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
 // Browser no-cors tidak dapat membaca hasil server; status akan terverifikasi pada dashboard setelah Drive/Sheet update.
}
