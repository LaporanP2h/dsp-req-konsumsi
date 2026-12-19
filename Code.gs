/**
 * DSP REQUEST KONSUMSI — FORM + GA DASHBOARD
 * Spreadsheet lama dipertahankan. Tidak membuat/menghapus sheet.
 * Form submit tetap menggunakan doPost dan API_TOKEN yang lama.
 */

const SPREADSHEET_ID = "133w6vBG3E72lBe2wLBVStM-aNc9sdlyMGHQm6Zz2AeY";
const API_TOKEN = "DSP-KONSUMSI-2026-RAHASIA-01";
const GA_ADMIN_CODE = "Admin123"; // Ganti kode ini bila diperlukan.
const GA_TOKEN_TTL_SECONDS = 21600; // 6 jam

const FORM_MAP = {
  "GA": [{sheet:"GA", start:0, count:13}],
  "HR": [{sheet:"HR", start:0, count:6}],
  "SHE": [{sheet:"SHE", start:0, count:6}],
  "LOGISTIK": [{sheet:"LOGISTIK", start:0, count:10}],
  "OPERATIONAL": [{sheet:"OPERATIONAL", start:0, count:17}],
  "MOBILE PLANT": [{sheet:"MOBILE PLANT", start:0, count:12}],
  "FIXED PLANT": [{sheet:"FIXED PLANT", start:0, count:8}],
  "POWER PLANT": [{sheet:"POWER PLANT", start:0, count:11}],
  "INFRA DAN PROJECT": [
    {sheet:"INFRA", start:0, count:12},
    {sheet:"PROJECT", start:12, count:4}
  ],
  "INFRA DAN PROJECT RIWANG": [
    {sheet:"INFRA RIWANG", start:0, count:12}
  ],
  "INFRA DAN PROJECT TABRU": [
    {sheet:"INFRA TABRU", start:0, count:12}
  ],
  "INFRA DAN PROJECT LORI": [
    {sheet:"INFRA LORI", start:0, count:12},
    {sheet:"PROJECT LORI", start:12, count:4}
  ]
};

/**
 * GET:
 * - tanpa action: tes API
 * - action=gaLogin: validasi kode admin, keluarkan token sementara
 * - action=gaDashboard: baca rekap konsumsi untuk dashboard GA
 */
function doGet(e) {
  const p = (e && e.parameter) ? e.parameter : {};
  if (p.action === "gaLogin") {
    try {
      if (String(p.code || "") !== GA_ADMIN_CODE) {
        return output_( {ok:false, error:"Kode Admin salah."}, p.callback );
      }
      const token = Utilities.getUuid().replace(/-/g, "") +
                    Utilities.getUuid().replace(/-/g, "");
      CacheService.getScriptCache().put("DSP_GA_" + token, "1", GA_TOKEN_TTL_SECONDS);
      return output_({ok:true, token:token, expiresIn:GA_TOKEN_TTL_SECONDS}, p.callback);
    } catch (err) {
      return output_({ok:false, error:err.message || String(err)}, p.callback);
    }
  }

  if (p.action === "departmentArchives") {
    try { return output_({ok:true, archives:listDepartmentArchives_(p.department)}, p.callback); }
    catch(err) { return output_({ok:false,error:err.message||String(err)}, p.callback); }
  }

  if (p.action === "gaDashboard") {
    try {
      assertDashboardToken_(p.token);
      const result = buildDashboardData_(p);
      return output_({ok:true, data:result}, p.callback);
    } catch (err) {
      return output_({ok:false, error:err.message || String(err)}, p.callback);
    }
  }

  return output_({
    success:true,
    message:"DSP Request Konsumsi API aktif."
  }, p.callback);
}

/**
 * POST lama untuk formulir pengajuan.
 * Logika validasi dan penulisan data dipertahankan.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(20000);

    const data = JSON.parse(e.postData.contents || "{}");

    // V24 request: replace matriks hari/departemen yang sama (idempotent),
    // bukan append transaksi yang akan membuat total terakumulasi.
    if (data.action === "submitRequest") {
      const result = replaceDepartmentOrder_(data);
      if (result && result.success) upsertArchiveRecord_(data, "Pengajuan tersimpan; PDF menunggu upload");
      return output_(result);
    }
    if (data.action === "saveArchivePdf") {
      const result = saveArchivePdf_(data);
      return output_(result);
    }

    if (data.token !== API_TOKEN) {
      throw new Error("Token tidak valid.");
    }

    const targets = FORM_MAP[data.formId];
    if (!targets) {
      throw new Error("Formulir tidak dikenal: " + data.formId);
    }

    if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      throw new Error("Tanggal tidak valid.");
    }

    const [year, month, day] = data.date.split("-").map(Number);

    if (year !== 2026 || month !== 12 || day < 1 || day > 31) {
      throw new Error("Tanggal harus dalam periode Desember 2026.");
    }

    if (!Array.isArray(data.roles)) {
      throw new Error("Data jabatan tidak ditemukan.");
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const startColumn = 5 + ((day - 1) * 4);
    const results = [];

    targets.forEach(target => {
      const sheet = ss.getSheetByName(target.sheet);

      if (!sheet) {
        throw new Error("Sheet tidak ditemukan: " + target.sheet);
      }

      const roleRows = sheet.getRange(7, 2, 23, 1)
        .getDisplayValues()
        .map(row => normalize_(row[0]));

      for (let i = 0; i < target.count; i++) {
        const roleData = data.roles[target.start + i];

        if (!roleData) {
          throw new Error("Data jabatan ke-" + (target.start + i + 1) + " kosong.");
        }

        const roleName = normalize_(roleData.name);
        const rowIndex = roleRows.indexOf(roleName);

        if (rowIndex < 0) {
          throw new Error(
            "Jabatan tidak ditemukan di sheet " + target.sheet +
            ": " + roleData.name
          );
        }

        const rowNumber = 7 + rowIndex;
        const kotak = Array.isArray(roleData.kotak) ? roleData.kotak : [];
        const bungkus = Array.isArray(roleData.bungkus) ? roleData.bungkus : [];
        const values = [];

        for (let meal = 0; meal < 4; meal++) {
          const k = Math.max(0, Number(kotak[meal]) || 0);
          const b = Math.max(0, Number(bungkus[meal]) || 0);
          values.push(k + b);
        }

        // Hanya menulis 4 kolom untuk tanggal terpilih.
        // Rumus, total, dan data tanggal lain tidak disentuh.
        sheet.getRange(rowNumber, startColumn, 1, 4).setValues([values]);
      }

      results.push(target.sheet);
    });

    SpreadsheetApp.flush();

    return output_({
      success:true,
      message:"Data konsumsi berhasil disimpan.",
      sheets:results,
      date:data.date
    });

  } catch (error) {
    return output_({
      success:false,
      message:error.message
    });

  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}


/**
 * Menulis ulang seluruh 4 slot makan pada tanggal dan departemen yang dipilih.
 * Sheet matriks existing tetap dipakai; tidak membuat tab atau append order.
 * Pengajuan ulang dari departemen/tanggal yang sama menggantikan nilai sebelumnya.
 */
function replaceDepartmentOrder_(data) {
  const ids = {
    "DEP-001":"GA", "DEP-002":"HR", "DEP-003":"SHE", "DEP-004":"LOGISTIK",
    "DEP-005":"OPERATIONAL", "DEP-006":"MOBILE PLANT", "DEP-007":"FIXED PLANT",
    "DEP-008":"POWER PLANT", "DEP-009":"INFRA DAN PROJECT",
    "DEP-011":"INFRA DAN PROJECT RIWANG", "DEP-012":"INFRA DAN PROJECT TABRU",
    "DEP-013":"INFRA DAN PROJECT LORI", "DEP-015":"DREDGING"
  };
  const formId = String(data.formId || ids[String(data.department_id || "")] || "");
  const targets = FORM_MAP[formId];
  if (!targets) throw new Error("Departemen/formulir tidak dikenal: " + formId);
  const date = String(data.tanggal_konsumsi || data.date || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Tanggal konsumsi tidak valid.");
  const parts = date.split("-").map(Number);
  const year = parts[0], month = parts[1], day = parts[2];
  if (year !== 2026 || month !== 12 || day < 1 || day > 31) {
    throw new Error("Spreadsheet matriks saat ini hanya mendukung Desember 2026.");
  }
  if (!Array.isArray(data.items)) throw new Error("Detail order tidak ditemukan.");
  const requestId = String(data.request_id || "").trim();
  if (!requestId) throw new Error("ID pengajuan diperlukan agar revisi terlacak.");

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const startColumn = 5 + ((day - 1) * 4);
  const results = [];
  targets.forEach(target => {
    const sheet = ss.getSheetByName(target.sheet);
    if (!sheet) throw new Error("Sheet tidak ditemukan: " + target.sheet);
    const roleNames = sheet.getRange(7, 2, 23, 1).getDisplayValues().map(r => normalize_(r[0]));
    const valuesByRow = {};
    for (let i = 0; i < target.count; i++) {
      const rowNumber = 7 + i;
      valuesByRow[rowNumber] = [0,0,0,0];
    }
    data.items.forEach(item => {
      const roleName = normalize_(item.nama_jabatan || item.name || "");
      const rowIndex = roleNames.indexOf(roleName);
      if (rowIndex < 0) return; // item dari sheet lain dalam form multi-sheet
      const localIndex = rowIndex;
      if (localIndex >= target.count) return;
      const meal = ["Pagi","Siang","Sore","Shift 2"].indexOf(String(item.periode_makan || ""));
      if (meal < 0) return;
      const kotak = Math.max(0, Number(item.jumlah_kotak) || 0);
      const bungkus = Math.max(0, Number(item.jumlah_bungkus) || 0);
      valuesByRow[7 + localIndex][meal] = kotak + bungkus;
    });
    // REPLACE mutlak: kosongkan slot tanggal+departemen terlebih dahulu, lalu tulis
    // isi revisi. Jangan pernah menambahkan nilai order lama dengan nilai baru.
    // Ini mencegah contoh order 6 direvisi 2 menjadi 8; hasil harus 2.
    const departmentRange = sheet.getRange(7, startColumn, target.count, 4);
    departmentRange.clearContent();
    Object.keys(valuesByRow).forEach(row => {
      sheet.getRange(Number(row), startColumn, 1, 4).setValues([valuesByRow[row]]);
    });
    results.push(target.sheet);
  });
  SpreadsheetApp.flush();
  return {success:true, message:"Order berhasil disimpan/direvisi dengan replace data sebelumnya.", request_id:requestId, revisionMode:"REPLACE", date:date, sheets:results};
}

function normalize_(value) {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
}

/** Validasi token GA yang hanya berlaku maksimal 6 jam. */
function assertDashboardToken_(token) {
  if (!token || CacheService.getScriptCache().get("DSP_GA_" + String(token)) !== "1") {
    throw new Error("Sesi Admin berakhir. Silakan masukkan kembali kode Admin.");
  }
}

/**
 * Data sumber yang terlihat dari Code.gs:
 * - Hari Desember 2026 disimpan per 4 kolom mulai kolom E.
 * - Jabatan berada di baris 7 sampai 29.
 * - doPost menyimpan jumlah kotak + bungkus menjadi satu angka per slot.
 *
 * Karena itu dashboard hanya menghitung angka yang benar-benar tersimpan
 * pada matriks harian; tidak mengarang nama pemohon/status request.
 */
function buildDashboardData_(params) {
  const date = String(params.date || "2026-12-14");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Format tanggal dashboard tidak valid.");
  }
  const parts = date.split("-").map(Number);
  const year = parts[0], month = parts[1], day = parts[2];

  if (year !== 2026 || month !== 12 || day < 1 || day > 31) {
    throw new Error("Data formulir saat ini tersusun untuk Desember 2026.");
  }

  const selectedDept = String(params.department || "").trim();
  if (selectedDept && !FORM_MAP[selectedDept]) {
    throw new Error("Departemen tidak dikenal: " + selectedDept);
  }

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const dailyTotals = [];
  const monthlyDeptTotals = {};
  const selectedDeptTotals = [];
  const selectedSlotTotals = [0,0,0,0];
  let monthTotal = 0;
  let selectedTotal = 0;
  let rolesWithData = 0;
  let departmentsWithData = 0;

  // Cache pembacaan sheet agar sheet yang dipakai bersama tidak dibaca berulang.
  const sheetCache = {};
  Object.keys(FORM_MAP).forEach(function(dept) {
    if (selectedDept && dept !== selectedDept) return;
    let deptMonthTotal = 0;
    let deptSelectedTotal = 0;

    FORM_MAP[dept].forEach(function(target) {
      const sh = ss.getSheetByName(target.sheet);
      if (!sh) throw new Error("Sheet tidak ditemukan: " + target.sheet);

      if (!sheetCache[target.sheet]) {
        sheetCache[target.sheet] = {
          values: sh.getRange(7, 5, 23, 31 * 4).getValues()
        };
      }
      const matrix = sheetCache[target.sheet].values;

      for (let d = 1; d <= 31; d++) {
        const offset = (d - 1) * 4;
        for (let i = 0; i < target.count; i++) {
          // Setiap tab memiliki daftar jabatannya sendiri mulai dari baris data pertama.
          // target.start hanya menentukan posisi data.roles saat submit form.
          const rowIndex = i;
          const row = matrix[rowIndex] || [];
          let rowDayTotal = 0;

          for (let slot = 0; slot < 4; slot++) {
            const value = Math.max(0, Number(row[offset + slot]) || 0);
            rowDayTotal += value;
            if (d === day) selectedSlotTotals[slot] += value;
          }

          if (rowDayTotal > 0) {
            if (d === day) rolesWithData++;
            if (d === day) deptSelectedTotal += rowDayTotal;
            deptMonthTotal += rowDayTotal;
          }
        }
      }
    });

    monthTotal += deptMonthTotal;
    selectedTotal += deptSelectedTotal;
    monthlyDeptTotals[dept] = deptMonthTotal;
    if (deptSelectedTotal > 0) {
      departmentsWithData++;
      selectedDeptTotals.push({
        name:dept,
        department:dept,
        portions:deptSelectedTotal,
        requester:"Rekap dari spreadsheet"
      });
    }
  });

  // Tren harian untuk bulan Desember 2026.
  for (let d = 1; d <= 31; d++) {
    let total = 0;
    Object.keys(FORM_MAP).forEach(function(dept) {
      if (selectedDept && dept !== selectedDept) return;
      FORM_MAP[dept].forEach(function(target) {
        const matrix = sheetCache[target.sheet].values;
        const offset = (d - 1) * 4;
        for (let i = 0; i < target.count; i++) {
          const row = matrix[target.start + i] || [];
          for (let slot = 0; slot < 4; slot++) {
            total += Math.max(0, Number(row[offset + slot]) || 0);
          }
        }
      });
    });
    dailyTotals.push({label:String(d), value:total});
  }

  const deptRows = selectedDeptTotals.sort(function(a,b){return b.portions-a.portions;});
  const slotNames = ["Slot 1","Slot 2","Slot 3","Slot 4"];
  const mealBreakdown = slotNames.map(function(label,i) {
    return {period:label, box:0, wrap:selectedSlotTotals[i], total:selectedSlotTotals[i]};
  });
  const monthlyDept = Object.keys(monthlyDeptTotals).map(function(name) {
    return {name:name, portions:monthlyDeptTotals[name]};
  }).sort(function(a,b){return b.portions-a.portions;});

  return {
    date:date,
    department:selectedDept || "Semua Departemen",
    kpi:{
      requests:departmentsWithData,
      pending:rolesWithData,
      approved:monthTotal,
      portions:selectedTotal,
      monthRequests:departmentsWithData,
      monthPortions:monthTotal
    },
    daily:dailyTotals,
    meals:mealBreakdown.map(function(x){return {label:x.period,value:x.total};}),
    statuses:monthlyDept.map(function(x){return {label:x.name,value:x.portions};}),
    departments:deptRows,
    requests:deptRows,
    mealBreakdown:mealBreakdown,
    monthly:[{label:"2026-12",value:monthTotal}],
    message:"Data dibaca langsung dari tab departemen pada spreadsheet Request Konsumsi."
  };
}

/** JSON untuk browser biasa dan JSONP untuk dashboard lintas domain. */
function output_(data, callback) {
  const json = JSON.stringify(data);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

/** Tes manual dari editor Apps Script. Tidak mengubah data. */
function testConnection() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Logger.log("Spreadsheet: " + ss.getName());
  Object.keys(FORM_MAP).forEach(function(dept) {
    FORM_MAP[dept].forEach(function(target) {
      Logger.log(dept + " -> " + target.sheet + ": " +
        (ss.getSheetByName(target.sheet) ? "OK" : "TIDAK DITEMUKAN"));
    });
  });
}


// Arsip pengajuan departemen + PDF otomatis di Drive
function archiveSheet_() {
  const ss=SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh=ss.getSheetByName("ARSIP_PDF_PENGAJUAN");
  if(!sh){sh=ss.insertSheet("ARSIP_PDF_PENGAJUAN");sh.appendRow(["REQUEST_ID","DEPARTEMEN","TANGGAL_KONSUMSI","NAMA_PENGAJU","WAKTU_AJU","STATUS","PDF_URL","FILE_ID"]);}
  return sh;
}
function upsertArchiveRecord_(d,status){
  const sh=archiveSheet_(), rows=sh.getDataRange().getValues(), id=String(d.request_id||"");
  let row=rows.findIndex((r,i)=>i>0&&String(r[0])===id);
  const values=[id,String(d.formId||d.department_id||""),String(d.tanggal_konsumsi||""),String(d.dibuat_oleh||""),new Date(),status,"",""];
  if(row<0) sh.appendRow(values); else sh.getRange(row+1,1,1,8).setValues([values]);
}
function saveArchivePdf_(d){
  if(!d.request_id||!d.pdf_base64||!d.file_name) throw new Error("Data PDF arsip tidak lengkap.");
  const sh=archiveSheet_(), rows=sh.getDataRange().getValues(), id=String(d.request_id);
  let row=rows.findIndex((r,i)=>i>0&&String(r[0])===id);
  if(row<0) throw new Error("ID pengajuan belum tercatat. Kirim pengajuan dahulu.");
  const rootName="DSP REQUEST KONSUMSI - ARSIP PDF";
  const folders=DriveApp.getFoldersByName(rootName); const root=folders.hasNext()?folders.next():DriveApp.createFolder(rootName);
  const dept=String(d.department||"DEPARTEMEN").replace(/[\\/:*?"<>|]/g,"-");
  const dfs=root.getFoldersByName(dept); const folder=dfs.hasNext()?dfs.next():root.createFolder(dept);
  const bytes=Utilities.base64Decode(String(d.pdf_base64));
  const blob=Utilities.newBlob(bytes,"application/pdf",String(d.file_name));
  const file=folder.createFile(blob);
  sh.getRange(row+1,6,1,3).setValues([["PDF tersimpan di Drive",file.getUrl(),file.getId()]]);
  return {success:true,url:file.getUrl(),fileId:file.getId()};
}
function listDepartmentArchives_(department){
  const sh=archiveSheet_(), values=sh.getDataRange().getValues();
  return values.slice(1).filter(r=>!department||String(r[1]).toUpperCase()===String(department).toUpperCase())
    .map(r=>({request_id:r[0],department:r[1],tanggal_konsumsi:r[2],pengaju:r[3],waktu_aju:r[4],status:r[5],pdf_url:r[6]}))
    .sort((a,b)=>new Date(b.waktu_aju)-new Date(a.waktu_aju));
}
