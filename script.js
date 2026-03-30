const STORAGE_KEY = "offline-company-project-tracker";

const sampleEntries = [
  {
    id: crypto.randomUUID(),
    country: "Philippines",
    company: "ABC Trading",
    status: "Active",
    contractStatus: "Pending",
    articleStatus: "Client Review",
    valueUsd: 12500
  },
  {
    id: crypto.randomUUID(),
    country: "Japan",
    company: "Sakura Holdings",
    status: "Retorno - S",
    contractStatus: "Received",
    articleStatus: "Approved",
    valueUsd: 28300
  }
];

const form = document.querySelector("#trackerForm");
const entryIdInput = document.querySelector("#entryId");
const countryInput = document.querySelector("#country");
const companyInput = document.querySelector("#company");
const statusInput = document.querySelector("#status");
const contractStatusInput = document.querySelector("#contractStatus");
const articleStatusInput = document.querySelector("#articleStatus");
const valueUsdInput = document.querySelector("#valueUsd");
const resetButton = document.querySelector("#resetButton");
const statusFilter = document.querySelector("#statusFilter");
const exchangeRateInput = document.querySelector("#exchangeRate");
const trackerBody = document.querySelector("#trackerBody");
const emptyState = document.querySelector("#emptyState");
const totalCountCell = document.querySelector("#totalCountCell");
const totalValueCell = document.querySelector("#totalValueCell");
const totalPhpValueCell = document.querySelector("#totalPhpValueCell");

const totalRows = document.querySelector("#totalRows");
const activeRows = document.querySelector("#activeRows");
const approvedRows = document.querySelector("#approvedRows");

let entries = loadEntries();

const STATUS_OPTIONS = ["Active", "Sale", "Retorno - S", "No - S"];
const CONTRACT_STATUS_OPTIONS = ["Pending", "Received"];
const ARTICLE_STATUS_OPTIONS = ["Pending", "Client Review", "Approved"];
const DEFAULT_EXCHANGE_RATE = 60.55;
const SELECT_COLOR_MAP = {
  status: {
    Active: "select-tone-blue",
    Sale: "select-tone-green",
    "Retorno - S": "select-tone-yellow",
    "No - S": "select-tone-red"
  },
  contractStatus: {
    Pending: "select-tone-yellow",
    Received: "select-tone-green"
  },
  articleStatus: {
    Pending: "select-tone-blue",
    "Client Review": "select-tone-yellow",
    Approved: "select-tone-green"
  }
};

function loadEntries() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleEntries));
    return sampleEntries;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : sampleEntries;
  } catch {
    return sampleEntries;
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function normalizeEntries(items) {
  return items.map((entry) => ({
    ...entry,
    valueUsd: Number(entry.valueUsd) || 0
  }));
}

function getExchangeRate() {
  return Number(exchangeRateInput.value) || DEFAULT_EXCHANGE_RATE;
}

function resetForm() {
  form.reset();
  entryIdInput.value = "";
  statusInput.value = "Active";
  contractStatusInput.value = "Pending";
  articleStatusInput.value = "Pending";
  valueUsdInput.value = "";
  applySelectTone(statusInput, "status");
  applySelectTone(contractStatusInput, "contractStatus");
  applySelectTone(articleStatusInput, "articleStatus");
}

function populateForm(entry) {
  entryIdInput.value = entry.id;
  countryInput.value = entry.country;
  companyInput.value = entry.company;
  statusInput.value = entry.status;
  contractStatusInput.value = entry.contractStatus;
  articleStatusInput.value = entry.articleStatus;
  valueUsdInput.value = String(entry.valueUsd ?? 0);
  applySelectTone(statusInput, "status");
  applySelectTone(contractStatusInput, "contractStatus");
  applySelectTone(articleStatusInput, "articleStatus");
  countryInput.focus();
}

function updateStats() {
  totalRows.textContent = String(entries.length);
  activeRows.textContent = String(entries.filter((entry) => entry.status === "Active").length);
  approvedRows.textContent = String(entries.filter((entry) => entry.articleStatus === "Approved").length);
}

function deleteEntry(id) {
  entries = entries.filter((entry) => entry.id !== id);
  saveEntries();
  renderTable();
  updateStats();
}

function updateEntryField(id, field, value) {
  const entry = entries.find((item) => item.id === id);

  if (!entry) {
    return;
  }

  entry[field] = field === "valueUsd" ? Number(value) || 0 : value;
  saveEntries();
  renderTable();
  updateStats();
}

function applySelectTone(select, field) {
  const toneClasses = [
    "select-tone-blue",
    "select-tone-green",
    "select-tone-yellow",
    "select-tone-red"
  ];

  select.classList.remove(...toneClasses);

  const toneClass = SELECT_COLOR_MAP[field]?.[select.value];

  if (toneClass) {
    select.classList.add(toneClass);
  }
}

function buildSelect(options, selectedValue, field, onChange) {
  const select = document.createElement("select");
  select.className = "inline-select";

  options.forEach((optionValue) => {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = optionValue;
    option.selected = optionValue === selectedValue;
    select.append(option);
  });

  applySelectTone(select, field);
  select.addEventListener("change", (event) => {
    applySelectTone(select, field);
    onChange(event.target.value);
  });
  return select;
}

function buildNumberInput(value, onChange) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "0.01";
  input.className = "inline-input";
  input.value = String(value);
  input.addEventListener("change", (event) => onChange(event.target.value));
  return input;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function formatPhpCurrency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
  }).format(value);
}

function renderTable() {
  const selectedStatus = statusFilter.value;
  const visibleEntries = selectedStatus === "All"
    ? entries
    : entries.filter((entry) => entry.status === selectedStatus);
  const sortedEntries = visibleEntries
    .slice()
    .sort((a, b) => a.country.localeCompare(b.country) || a.company.localeCompare(b.company));

  trackerBody.innerHTML = "";

  if (visibleEntries.length === 0) {
    emptyState.hidden = false;
    totalCountCell.textContent = "0";
    totalValueCell.textContent = formatCurrency(0);
    totalPhpValueCell.textContent = formatPhpCurrency(0);
    return;
  }

  emptyState.hidden = true;
  const exchangeRate = getExchangeRate();
  totalCountCell.textContent = String(sortedEntries.length);
  totalValueCell.textContent = formatCurrency(
    sortedEntries.reduce((sum, entry) => sum + (Number(entry.valueUsd) || 0), 0)
  );
  totalPhpValueCell.textContent = formatPhpCurrency(
    sortedEntries.reduce((sum, entry) => sum + ((Number(entry.valueUsd) || 0) * exchangeRate), 0)
  );

  sortedEntries.forEach((entry, index) => {
      const row = document.createElement("tr");

      const numberCell = document.createElement("td");
      numberCell.textContent = String(index + 1);

      const countryCell = document.createElement("td");
      countryCell.textContent = entry.country;

      const companyCell = document.createElement("td");
      companyCell.textContent = entry.company;

      const statusCell = document.createElement("td");
      statusCell.append(
        buildSelect(STATUS_OPTIONS, entry.status, "status", (value) => updateEntryField(entry.id, "status", value))
      );

      const contractCell = document.createElement("td");
      contractCell.append(
        buildSelect(
          CONTRACT_STATUS_OPTIONS,
          entry.contractStatus,
          "contractStatus",
          (value) => updateEntryField(entry.id, "contractStatus", value)
        )
      );

      const articleCell = document.createElement("td");
      articleCell.append(
        buildSelect(
          ARTICLE_STATUS_OPTIONS,
          entry.articleStatus,
          "articleStatus",
          (value) => updateEntryField(entry.id, "articleStatus", value)
        )
      );

      const valueCell = document.createElement("td");
      valueCell.append(
        buildNumberInput(entry.valueUsd ?? 0, (value) => updateEntryField(entry.id, "valueUsd", value))
      );

      const phpValueCell = document.createElement("td");
      phpValueCell.textContent = formatPhpCurrency((Number(entry.valueUsd) || 0) * exchangeRate);

      const actionsCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "ghost-button";
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => populateForm(entry));

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "ghost-button";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteEntry(entry.id));

      actions.append(editButton, deleteButton);
      actionsCell.append(actions);

      row.append(
        numberCell,
        countryCell,
        companyCell,
        statusCell,
        contractCell,
        articleCell,
        valueCell,
        phpValueCell,
        actionsCell
      );

      trackerBody.append(row);
    });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const entry = {
    id: entryIdInput.value || crypto.randomUUID(),
    country: countryInput.value.trim(),
    company: companyInput.value.trim(),
    status: statusInput.value,
    contractStatus: contractStatusInput.value,
    articleStatus: articleStatusInput.value,
    valueUsd: Number(valueUsdInput.value) || 0
  };

  if (!entry.country) {
    countryInput.focus();
    return;
  }

  if (!entry.company) {
    companyInput.focus();
    return;
  }

  const existingIndex = entries.findIndex((item) => item.id === entry.id);

  if (existingIndex >= 0) {
    entries[existingIndex] = entry;
  } else {
    entries.unshift(entry);
  }

  saveEntries();
  resetForm();
  renderTable();
  updateStats();
});

resetButton.addEventListener("click", resetForm);
statusFilter.addEventListener("change", renderTable);
exchangeRateInput.addEventListener("input", renderTable);
statusInput.addEventListener("change", () => applySelectTone(statusInput, "status"));
contractStatusInput.addEventListener("change", () => applySelectTone(contractStatusInput, "contractStatus"));
articleStatusInput.addEventListener("change", () => applySelectTone(articleStatusInput, "articleStatus"));

entries = normalizeEntries(entries);
resetForm();
renderTable();
updateStats();
