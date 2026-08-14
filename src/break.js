const BREAK_SECONDS = 120;
const params = new URLSearchParams(window.location.search);
const blockedSite = params.get("site") || "this website";

const siteLabel = document.querySelector("#blocked-site");
const timer = document.querySelector("#timer");
const progressBar = document.querySelector("#progress-bar");
const prompt = document.querySelector("#breath-prompt");
const completionMessage = document.querySelector("#completion-message");
const settingsButton = document.querySelector("#settings-button");

let remainingSeconds = BREAK_SECONDS;

siteLabel.textContent = `Blocked: ${blockedSite}`;
renderTimer();

const intervalId = window.setInterval(() => {
  remainingSeconds -= 1;
  renderTimer();

  if (remainingSeconds <= 0) {
    window.clearInterval(intervalId);
    prompt.textContent = "Notice how you feel before choosing what comes next.";
    completionMessage.hidden = false;
  }
}, 1000);

settingsButton.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

function renderTimer() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  timer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const completePercent = ((BREAK_SECONDS - remainingSeconds) / BREAK_SECONDS) * 100;
  progressBar.style.width = `${completePercent}%`;

  const breathingStep = Math.floor((BREAK_SECONDS - remainingSeconds) / 4) % 3;
  prompt.textContent = ["Breathe in slowly.", "Hold softly.", "Breathe out fully."][breathingStep];
}
