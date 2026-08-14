const DEFAULT_BLOCKED_SITES = ["youtube.com", "reddit.com", "x.com"];
const STORAGE_KEY = "blockedSites";
const BREAK_PAGE = chrome.runtime.getURL("src/break.html");

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.sync.get(STORAGE_KEY);
  if (!Array.isArray(existing[STORAGE_KEY])) {
    await chrome.storage.sync.set({ [STORAGE_KEY]: DEFAULT_BLOCKED_SITES });
  }
});

chrome.webNavigation.onBeforeNavigate.addListener(async ({ frameId, tabId, url }) => {
  if (frameId !== 0 || isInternalUrl(url) || url.startsWith(BREAK_PAGE)) {
    return;
  }

  const targetUrl = parseUrl(url);
  if (!targetUrl) {
    return;
  }

  const blockedSites = await getBlockedSites();
  const matchedSite = blockedSites.find((site) => hostnameMatches(targetUrl.hostname, site));

  if (!matchedSite) {
    return;
  }

  const redirectUrl = new URL(BREAK_PAGE);
  redirectUrl.searchParams.set("site", matchedSite);

  await chrome.tabs.update(tabId, { url: redirectUrl.toString() });
});

async function getBlockedSites() {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  return sanitizeSites(result[STORAGE_KEY]);
}

function sanitizeSites(sites) {
  if (!Array.isArray(sites)) {
    return [];
  }

  return [...new Set(sites.map(normalizeSite).filter(Boolean))];
}

function normalizeSite(input) {
  if (typeof input !== "string") {
    return "";
  }

  const trimmed = input.trim().toLowerCase();
  if (!trimmed) {
    return "";
  }

  const withoutProtocol = trimmed.replace(/^https?:\/\//, "");
  const hostname = withoutProtocol.split("/")[0].replace(/^www\./, "");
  return hostname.replace(/:\d+$/, "");
}

function hostnameMatches(hostname, blockedSite) {
  const normalizedHostname = hostname.toLowerCase().replace(/^www\./, "");
  return normalizedHostname === blockedSite || normalizedHostname.endsWith(`.${blockedSite}`);
}

function parseUrl(url) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function isInternalUrl(url) {
  return /^(chrome|chrome-extension|edge|about|devtools):/.test(url);
}
