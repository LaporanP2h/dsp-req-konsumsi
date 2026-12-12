const $=id=>document.getElementById(id);
let master, lastPdfBlob=null, lastPdfName="";
const mealNames=["Pagi","Siang","Sore","Shift 2"], kinds=["Kotak","Bungkus"];
async function init(){
  master=await (await fetch("master.json")).json();
  $("form").innerHTML=master.forms.map(f=>`<option value="${f.id}">${f.label}</option>`).join("");
  $("date").value=new Date().toISOString().slice(0,10);
  $("form").onchange=renderRoles; renderRoles(); renderReceivers();
  document.querySelectorAll("[data-clear]").forEach(b=>b.onclick=()=>clearSig(b.dataset.clear));
  setupSig("sigAuthor"); setupSig("sigReceiver");
  $("download").onclick=downloadPDF; $("share").onclick=sharePDF;
}
function renderRoles(){
  const id=$("form").value, roles=master.departments[id]||master.departments["INFRA DAN PROJECT"];
  $("roleRows").innerHTML=roles.map((r,i)=>`<div class="role"><strong>${i+1}. ${r}</strong><div class="mealgrid">${mealNames.flatMap((m,mi)=>kinds.map((k,ki)=>`<label>${m} ${k}<input type="number" min="0" step="1" value="0" id="v-${i}-${mi*2+ki}" inputmode="numeric"></label>`)).join("")}</div></div>`).join("");
  $("roleRows").querySelectorAll("input").forEach(x=>x.addEventListener("input",calcTotals)); calcTotals();
}
function renderReceivers(){
  $("receivers").innerHTML=["Pagi","Siang","Malam","Shift 2"].map((n,i)=>`<label>Diterima oleh — ${n}<input id="receiver${i}" placeholder="Nama penerima"></label>`).join("");
}
function calcTotals(){
  const roles=master.departments[$("form").value]||[];
  let t=Array(8).fill(0);
  roles.forEach((r,i)=>{for(let j=0;j<8;j++)t[j]+=Math.max(0,Math.floor(Number($(`v-${i}-${j}`).value)||0));});
  $("totals").textContent=mealNames.map((m,i)=>`${m}: Kotak ${t[i*2]} · Bungkus ${t[i*2+1]} · Total ${t[i*2]+t[i*2+1]}`).join(" | ");
  return t;
}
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
  const totals=calcTotals(), roles=master.departments[form.id]||[];
  // Role names are already printed on the source form. Only enter numeric values.
  // Source form table rows start at top 236.4pt with 13.85pt spacing.
  const rowTop=236.4,rowHeight=13.85;
  // Horizontal centers measured from the original letter-size PDF.
  const colX=[260.5,305.5,349.5,394.5,438.5,483.5,527.5,572.5];
  for(let i=0;i<Math.min(roles.length,23);i++){
    for(let j=0;j<8;j++){
      const v=Math.max(0,Math.floor(Number($(`v-${i}-${j}`).value)||0));
      if(v)text(v,colX[j]-3,rowTop+i*rowHeight,7,true);
    }
  }
  // Totals: Kotak values only in Kotak cells; Bungkus only in Bungkus cells.
  // Total row shows the combined count once per meal, in the Kotak cell of that meal.
  const totalRows={kotak:585.5,bungkus:599.5,total:613.5};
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
    text(titleDate,27,666,8,true);
    // Keep the original numeric date near the document heading as printed in the template.
    text(`${String(dd).padStart(2,"0")}/${String(mm).padStart(2,"0")}/${yy}`,480,48,8,true);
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
  await embedTrimmedSignature($("sigAuthor"),{x:66,y:43,width:78,height:38});
  // Receiver signature stays compact within its designated receiver block.
  await embedTrimmedSignature($("sigReceiver"),{x:252,y:43,width:300,height:34});
  lastPdfBytes=await pdf.save();
  lastPdfBlob=new Blob([lastPdfBytes],{type:"application/pdf"});
  const safe=form.id.replaceAll(" ","_");
  lastPdfName=`DSP_Konsumsi_${safe}_${date||"tanggal"}.pdf`;
  return {blob:lastPdfBlob,name:lastPdfName};
}
async function generate(){
  $("status").textContent="Sedang membuat PDF dari formulir asli…";
  $("download").disabled=true;$("share").disabled=true;
  try{await makePDF();$("status").textContent="PDF berhasil dibuat. Silakan unduh atau bagikan melalui WhatsApp.";$("download").disabled=false;$("share").disabled=false;}
  catch(e){$("status").textContent="Gagal: "+e.message;}
}
function downloadPDF(){
  if(!lastPdfBlob)return;
  const url=URL.createObjectURL(lastPdfBlob),a=document.createElement("a");
  a.href=url;a.download=lastPdfName;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
async function sharePDF(){
  if(!lastPdfBlob){$("status").textContent="Buat PDF terlebih dahulu.";return;}
  const file=new File([lastPdfBlob],lastPdfName,{type:"application/pdf"});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
    try{await navigator.share({files:[file],title:"Pengajuan Konsumsi DSP",text:"Terlampir PDF pengajuan konsumsi."});}
    catch(e){if(e.name!=="AbortError")$("status").textContent="Gagal membagikan: "+e.message;}
  }else{
    downloadPDF();
    $("status").textContent="PDF diunduh. Perangkat/browser ini belum mendukung berbagi file langsung; buka WhatsApp lalu lampirkan PDF dari folder Unduhan.";
  }
}
$("generate").addEventListener("click",generate);
init().catch(e=>$("status").textContent="Gagal memuat aplikasi: "+e.message);
