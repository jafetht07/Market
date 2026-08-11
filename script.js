/* =========================================================
   CUADRO DE ESCALAMIENTO — lógica del formulario
   - Autoguardado en localStorage (funciona sin internet)
   - Cálculos automáticos (editables por el usuario)
   - Vista previa tipo documento
   - Exportación a PDF (html2canvas + jsPDF)
   ========================================================= */

const STORAGE_KEY = "escalamiento_borrador_v1";

const form = document.getElementById("form-escalamiento");
const statusMsg = document.getElementById("statusMsg");

const fields = [
  "caso", "cedula", "nombreCliente", "sectorLaboral", "tipoCliente",
  "planFinanciero", "planSolicitaPrima", "lineaCredito", "colaborador",
  "flujoWafi", "articulo", "montoCompra", "disponibleCompra", "prima",
  "pctPrima", "cuotaRequerida", "aumentoSolicitado", "pctAumento",
  "ingresosKyc", "ingresoActual", "justificaIngreso",
  "cuentasCanceladas", "atrasos30", "cuentaProximaCancelar", "comentarios"
];

/* ---------- utilidades ---------- */

function num(id) {
  const v = parseFloat(document.getElementById(id).value);
  return isNaN(v) ? 0 : v;
}

function fmtColones(value) {
  if (value === "" || value === null || isNaN(value)) return "—";
  return "₡" + Number(value).toLocaleString("es-CR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPct(value) {
  if (value === "" || value === null || isNaN(value)) return "—";
  return Number(value).toLocaleString("es-CR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";
}

function showStatus(msg, isError = false) {
  statusMsg.textContent = msg;
  statusMsg.classList.toggle("error", isError);
  if (msg) {
    clearTimeout(showStatus._t);
    showStatus._t = setTimeout(() => { statusMsg.textContent = ""; }, 2500);
  }
}

/* ---------- cálculos automáticos ---------- */
/* El usuario siempre puede sobrescribir manualmente estos campos;
   solo se recalculan mientras no hayan sido editados a mano en esa sesión. */

let manualOverride = { pctPrima: false, aumentoSolicitado: false, pctAumento: false };

function recalculate() {
  const montoCompra = num("montoCompra");
  const disponible = num("disponibleCompra");
  const prima = num("prima");
  const lineaCredito = num("lineaCredito");

  if (!manualOverride.pctPrima && montoCompra > 0) {
    const pct = (prima / montoCompra) * 100;
    document.getElementById("pctPrima").value = round2(pct);
  }

  if (!manualOverride.aumentoSolicitado && montoCompra > 0) {
    const aumento = montoCompra - disponible;
    document.getElementById("aumentoSolicitado").value = round2(aumento);
  }

  if (!manualOverride.pctAumento && lineaCredito > 0) {
    const aumento = num("aumentoSolicitado");
    const pct = (aumento / lineaCredito) * 100;
    document.getElementById("pctAumento").value = round2(pct);
  }
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

["montoCompra", "disponibleCompra", "prima", "lineaCredito", "aumentoSolicitado"].forEach(id => {
  document.getElementById(id).addEventListener("input", recalculate);
});

["pctPrima", "aumentoSolicitado", "pctAumento"].forEach(id => {
  document.getElementById(id).addEventListener("input", () => {
    manualOverride[id] = true;
  });
});

/* ---------- autoguardado ---------- */

function saveDraft() {
  const data = {};
  fields.forEach(id => { data[id] = document.getElementById(id).value; });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadDraft() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    fields.forEach(id => {
      if (data[id] !== undefined) document.getElementById(id).value = data[id];
    });
  } catch (e) {
    console.warn("No se pudo cargar el borrador guardado.", e);
  }
}

form.addEventListener("input", () => { saveDraft(); });
document.addEventListener("DOMContentLoaded", () => { loadDraft(); recalculate(); });

/* ---------- limpiar formulario ---------- */

document.getElementById("btnClear").addEventListener("click", () => {
  if (!confirm("¿Seguro que desea borrar todos los datos del formulario?")) return;
  form.reset();
  manualOverride = { pctPrima: false, aumentoSolicitado: false, pctAumento: false };
  localStorage.removeItem(STORAGE_KEY);
  showStatus("Formulario limpiado.");
});

/* ---------- construir documento de vista previa ---------- */

function labelText(id) {
  const lbl = document.querySelector(`label[for="${id}"]`);
  return lbl ? lbl.textContent.replace("auto", "").trim() : id;
}

function valueText(id) {
  const el = document.getElementById(id);
  const type = el.tagName === "SELECT" ? "select" : el.type;

  if (el.value === "") return "";

  if (["lineaCredito", "montoCompra", "disponibleCompra", "prima",
       "cuotaRequerida", "aumentoSolicitado", "ingresosKyc", "ingresoActual"].includes(id)) {
    return fmtColones(el.value);
  }
  if (["pctPrima", "pctAumento"].includes(id)) {
    return fmtPct(el.value);
  }
  if (type === "select") {
    return el.options[el.selectedIndex].text;
  }
  return el.value;
}

function buildRow(id, highlight) {
  const val = valueText(id);
  const rowClass = highlight ? ` pdf-row--${highlight}` : "";
  return `<div class="pdf-row${rowClass}">
    <div class="pdf-row__label">${labelText(id)}</div>
    <div class="pdf-row__value">${val === "" ? "<span class='pdf-doc__empty'>Sin dato</span>" : escapeHtml(val)}</div>
  </div>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildDocument() {
  const caso = document.getElementById("caso").value || "Sin identificar";

  let html = `<div class="pdf-doc__header">${escapeHtml(caso)}</div>`;

  html += `<div class="pdf-doc__section-title">Datos del cliente</div>`;
  ["cedula", "nombreCliente", "sectorLaboral", "tipoCliente", "planFinanciero",
   "planSolicitaPrima", "lineaCredito", "colaborador"].forEach(id => {
    html += buildRow(id);
  });

  html += `<div class="pdf-doc__section-title pdf-doc__section-title--yellow">Solicitudes de aumento de línea</div>`;
  html += buildRow("flujoWafi", "blue");
  ["articulo", "montoCompra", "disponibleCompra", "prima", "pctPrima",
   "cuotaRequerida", "aumentoSolicitado", "pctAumento"].forEach(id => {
    html += buildRow(id);
  });
  html += buildRow("ingresosKyc", "yellow");
  ["ingresoActual", "justificaIngreso"].forEach(id => { html += buildRow(id); });

  html += `<div class="pdf-doc__section-title pdf-doc__section-title--blue">Si es cliente recurrente</div>`;
  ["cuentasCanceladas", "atrasos30", "cuentaProximaCancelar"].forEach(id => {
    html += buildRow(id);
  });
  html += buildRow("comentarios", "blue");

  return html;
}

function renderPreview() {
  document.getElementById("pdfDocument").innerHTML = buildDocument();
}

/* ---------- modal ---------- */

const modalOverlay = document.getElementById("modalOverlay");

function openModal() {
  renderPreview();
  modalOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalOverlay.classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("btnPreview").addEventListener("click", openModal);
document.getElementById("btnClosePreview").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

/* ---------- exportar a PDF ---------- */

async function exportToPdf() {
  renderPreview();
  const node = document.getElementById("pdfDocument");

  // Aseguramos que el nodo esté visible para poder capturarlo,
  // aunque el modal esté cerrado.
  const wasOpen = modalOverlay.classList.contains("open");
  if (!wasOpen) {
    modalOverlay.classList.add("open");
    modalOverlay.style.visibility = "hidden";
  }

  try {
    showStatus("Generando PDF…");
    const canvas = await html2canvas(node, { scale: 2, backgroundColor: "#ffffff" });
    const imgData = canvas.toDataURL("image/png");

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pageWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 10;

    pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
    heightLeft -= (pageHeight - 20);

    while (heightLeft > 0) {
      position = heightLeft - imgHeight + 10;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= (pageHeight - 20);
    }

    const caso = (document.getElementById("caso").value || "caso").trim().replace(/\s+/g, "_");
    const cedula = (document.getElementById("cedula").value || "").trim().replace(/\s+/g, "_");
    const filename = `Escalamiento_${caso}${cedula ? "_" + cedula : ""}.pdf`;

    pdf.save(filename);
    showStatus("PDF generado correctamente ✓");
  } catch (err) {
    console.error(err);
    showStatus("Ocurrió un error al generar el PDF.", true);
  } finally {
    if (!wasOpen) {
      modalOverlay.classList.remove("open");
      modalOverlay.style.visibility = "";
    }
  }
}

document.getElementById("btnExport").addEventListener("click", exportToPdf);
document.getElementById("btnExportFromPreview").addEventListener("click", exportToPdf);