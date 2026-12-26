"use strict";

const defaultValues = Object.freeze({
  brand: "Gajan Creation",
  styleCode: "",
  sku: "",
  size: "",
  color: "",
  idealFor: "WOMEN",
  genericName: "Women Ethnic Set",
  netQuantity: "1 Set (1 N KURTI, 1 N DUPATTA, 1 N BOTTOM)",
  dimension: "30cm × 32cm × 2cm",
  mrp: "",
  manufactureDate: "2023-04",
  manufacturer: "Gajan Creation\n1 Pandey Nagar Dindoli Surat, Gujarat, India - 394210",
  customerCare: "Same as manufacturer address",
  helpLine: "7984544851, Email: hemaramp534@gmail.com",
  barcodeValue: ""
});

const fieldIds = Object.keys(defaultValues);
const form = document.getElementById("label-form");
const errorMessage = document.getElementById("form-error");
const resetButton = document.getElementById("reset-button");
const barcodeSvg = document.getElementById("barcode-svg");
const barcodeText = document.getElementById("out-barcode-text");
const includeTaxesCheckbox = document.getElementById("includeTaxes");
const completionStatus = document.getElementById("completion-status");
const requiredFields = [...form.querySelectorAll("[required]")];
const copiesDialog = document.getElementById("copies-dialog");
const copiesInput = document.getElementById("copies-input");
const copiesError = document.getElementById("copies-error");
const copiesCancel = document.getElementById("copies-cancel");
const copiesPrint = document.getElementById("copies-print");
const copyOptions = [...document.querySelectorAll("[data-copies]")];
const printBatch = document.getElementById("print-batch");

const code128Patterns = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112"
];

function getField(id) {
  return document.getElementById(id);
}

function setOutput(id, value) {
  const output = document.getElementById(`out-${id}`);
  if (output) {
    output.textContent = value || "—";
  }
}

function formatCurrency(value, includeTaxes) {
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) {
    return "₹ —";
  }

  const suffix = includeTaxes ? " (Inclusive of all taxes)" : "";
  return `₹ ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}${suffix}`;
}

function formatMonth(value) {
  if (!/^\d{4}-\d{2}$/.test(value)) {
    return "—";
  }

  const [year, month] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, 1));

  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function encodeCode128B(value) {
  const characters = [...value];
  const dataValues = characters.map((character) => character.charCodeAt(0) - 32);
  const startCode = 104;
  const checksumTotal = dataValues.reduce(
    (total, code, index) => total + code * (index + 1),
    startCode
  );
  const checksum = checksumTotal % 103;
  return [startCode, ...dataValues, checksum, 106];
}

function drawBarcode(value) {
  barcodeSvg.replaceChildren();
  barcodeText.textContent = value || "—";

  if (!value || !/^[ -~]+$/.test(value)) {
    barcodeSvg.setAttribute("viewBox", "0 0 320 40");
    barcodeSvg.setAttribute("aria-label", "Barcode unavailable: unsupported characters");
    return;
  }

  const codes = encodeCode128B(value);
  const quietZone = 12;
  let x = quietZone;
  const bars = [];

  codes.forEach((code) => {
    const pattern = code128Patterns[code];
    let isBar = true;

    for (const widthCharacter of pattern) {
      const width = Number(widthCharacter);
      if (isBar) {
        bars.push({ x, width });
      }
      x += width;
      isBar = !isBar;
    }
  });

  const totalWidth = x + quietZone;
  barcodeSvg.setAttribute("viewBox", `0 0 ${totalWidth} 40`);
  barcodeSvg.setAttribute("preserveAspectRatio", "none");
  barcodeSvg.setAttribute("aria-label", `Code 128 barcode for ${value}`);

  const fragment = document.createDocumentFragment();
  bars.forEach((bar) => {
    const rectangle = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rectangle.setAttribute("x", String(bar.x));
    rectangle.setAttribute("y", "0");
    rectangle.setAttribute("width", String(bar.width));
    rectangle.setAttribute("height", "40");
    rectangle.setAttribute("fill", "#000");
    fragment.appendChild(rectangle);
  });
  barcodeSvg.appendChild(fragment);
}

function updatePreview() {
  fieldIds.forEach((id) => {
    const value = getField(id).value.trim();

    if (id === "mrp") {
      setOutput(id, formatCurrency(value, includeTaxesCheckbox.checked));
    } else if (id === "manufactureDate") {
      setOutput(id, formatMonth(value));
    } else if (id !== "barcodeValue") {
      setOutput(id, value);
    }
  });

  drawBarcode(getField("barcodeValue").value.trim());
}

function validateField(field) {
  field.setAttribute("aria-invalid", String(!field.checkValidity()));
}

function sanitizeSize(value) {
  return value.toUpperCase().replace(/[^A-Z]/g, "");
}

function updateCompletion() {
  const completed = requiredFields.filter((field) => {
    return field.value.trim() !== "" && field.checkValidity();
  }).length;

  completionStatus.textContent = `${completed}/${requiredFields.length} fields completed`;
  completionStatus.classList.toggle("is-complete", completed === requiredFields.length);
}

function selectCopies(value) {
  copiesInput.value = String(value);
  copiesError.hidden = true;

  copyOptions.forEach((option) => {
    const selected = Number(option.dataset.copies) === Number(value);
    option.classList.toggle("is-selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
}

function openCopiesDialog() {
  selectCopies(1);
  copiesDialog.showModal();
  copiesInput.focus();
  copiesInput.select();
}

function buildPrintBatch(copies) {
  const sourceLabel = document.getElementById("product-label");
  const fragment = document.createDocumentFragment();
  printBatch.replaceChildren();

  for (let index = 0; index < copies; index += 1) {
    const page = document.createElement("section");
    const label = sourceLabel.cloneNode(true);

    page.className = "print-page";
    label.removeAttribute("id");
    label.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    page.appendChild(label);
    fragment.appendChild(page);
  }

  printBatch.appendChild(fragment);
}

function validateForm() {
  const fields = [...form.querySelectorAll("input, textarea")];
  fields.forEach(validateField);

  if (!form.checkValidity()) {
    errorMessage.textContent = "Please complete every mandatory field and correct the highlighted values before printing.";
    errorMessage.hidden = false;
    form.reportValidity();
    return false;
  }

  errorMessage.hidden = true;
  return true;
}

form.addEventListener("input", (event) => {
  if (event.target.id === "size") {
    event.target.value = sanitizeSize(event.target.value);
  }

  validateField(event.target);
  if (form.checkValidity()) {
    errorMessage.hidden = true;
  }
  updateCompletion();
  updatePreview();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updatePreview();

  if (!validateForm()) {
    return;
  }

  openCopiesDialog();
});

resetButton.addEventListener("click", () => {
  fieldIds.forEach((id) => {
    getField(id).value = defaultValues[id];
    getField(id).removeAttribute("aria-invalid");
  });
  includeTaxesCheckbox.checked = true;
  errorMessage.hidden = true;
  updateCompletion();
  updatePreview();
});

copyOptions.forEach((option) => {
  option.addEventListener("click", () => selectCopies(Number(option.dataset.copies)));
});

copiesInput.addEventListener("input", () => {
  copiesError.hidden = true;
  const value = Number(copiesInput.value);

  copyOptions.forEach((option) => {
    const selected = Number(option.dataset.copies) === value;
    option.classList.toggle("is-selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
});

copiesCancel.addEventListener("click", () => copiesDialog.close());

copiesPrint.addEventListener("click", () => {
  const copies = Number(copiesInput.value);

  if (!Number.isInteger(copies) || copies < 1 || copies > 100) {
    copiesError.hidden = false;
    copiesInput.focus();
    return;
  }

  buildPrintBatch(copies);
  copiesDialog.close();
  requestAnimationFrame(() => window.print());
});

window.addEventListener("afterprint", () => printBatch.replaceChildren());

updateCompletion();
updatePreview();
