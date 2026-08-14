const STORAGE_KEY = "blockedSites";

const form = document.querySelector("#site-form");
const input = document.querySelector("#site-input");
const list = document.querySelector("#site-list");
const message = document.querySelector("#form-message");

let blockedSites = [];

init();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const site = normalizeSite(input.value);
  if (!site) {
    showMessage("Enter a valid domain, like example.com.");
    return;
  }

  if (blockedSites.includes(site)) {
    showMessage(`${site} is already blocked.`);
    input.value = "";
    return;
  }

  blockedSites = [...blockedSites, site].sort();
  await saveSites();
  input.value = "";
  showMessage(`${site} added.`);
  renderSites();
});

async function init() {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  blockedSites = sanitizeSites(result[STORAGE_KEY]);
  renderSites();
}

async function saveSites() {
  await chrome.storage.sync.set({ [STORAGE_KEY]: blockedSites });
}

function renderSites() {
  list.replaceChildren();

  if (blockedSites.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = "No websites are blocked yet.";
    list.append(emptyItem);
    return;
  }

  for (const site of blockedSites) {
    const item = document.createElement("li");

    const name = document.createElement("span");
    name.textContent = site;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "ghost-button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", async () => {
      blockedSites = blockedSites.filter((blockedSite) => blockedSite !== site);
      await saveSites();
      showMessage(`${site} removed.`);
      renderSites();
    });

    item.append(name, removeButton);
    list.append(item);
  }
}

function showMessage(text) {
  message.textContent = text;
}

function sanitizeSites(sites) {
  if (!Array.isArray(sites)) {
    return [];
  }

  return [...new Set(sites.map(normalizeSite).filter(Boolean))].sort();
}

function normalizeSite(inputValue) {
  const trimmed = inputValue.trim().toLowerCase();
  if (!trimmed) {
    return "";
  }

  const withoutProtocol = trimmed.replace(/^https?:\/\//, "");
  const hostname = withoutProtocol.split("/")[0].replace(/^www\./, "");
  return hostname.replace(/:\d+$/, "");
}
