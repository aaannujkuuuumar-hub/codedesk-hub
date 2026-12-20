/**
 * FreeRedeemHub — Free Redeem Code Hub (Hinglish Public Edition)
 *
 * Naye codes add, edit ya expired mark karne ke liye niche REDEEM_CODES array update karein,
 * aur updated folder dubara apni hosting (e.g. Netlify Drop) par upload kar dein.
 */

const REDEEM_CODES = [
  {
    id: "ff-dec20-1",
    platform: "freefire",
    status: "active",
    title: "Daily Rewards Drop (Dec 20)",
    code: "H8YCAJDUDKQ9",
    reward: "Weapon Loot Crate / Skins",
    source: "Free Fire Drop",
    updated: "20 Dec 2026",
  },
  {
    id: "ff-dec20-2",
    platform: "freefire",
    status: "active",
    title: "Daily Rewards Drop (Dec 20)",
    code: "JDI3SX5NMJ64V",
    reward: "Character Fragment / Gold",
    source: "Free Fire Drop",
    updated: "20 Dec 2026",
  },
  {
    id: "ff-dec20-3",
    platform: "freefire",
    status: "active",
    title: "Daily Rewards Drop (Dec 20)",
    code: "FFSGT7KSBHD82",
    reward: "Gun Skin Voucher",
    source: "Free Fire Drop",
    updated: "20 Dec 2026",
  },
  {
    id: "ff-winter-1",
    platform: "freefire",
    status: "active",
    title: "Winterlands Event Drop",
    code: "FFR4G3HM5YJN",
    reward: "Winterlands Bundle / Crate",
    source: "Winterlands Event",
    updated: "20 Dec 2026",
  },
];

// State
const state = {
  entries: REDEEM_CODES.slice(),
  platform: "all",
  status: "all",
  query: "",
};

// Elements
const codesGrid = document.getElementById("codesGrid");
const statTotal = document.getElementById("statTotal");
const statActive = document.getElementById("statActive");
const statFF = document.getElementById("statFF");
const statPlay = document.getElementById("statPlay");
const tabButtons = document.querySelectorAll(".tab-btn");
const statusFilter = document.getElementById("statusFilter");
const searchInput = document.getElementById("searchInput");
const toastEl = document.getElementById("toast");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const yearNow = document.getElementById("yearNow");

let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, 2400);
}

async function copyText(text, triggerBtn) {
  let copied = false;

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      copied = document.execCommand("copy");
      document.body.removeChild(area);
    } catch {
      copied = false;
    }
  }

  if (copied) {
    showToast(`Copied: ${text}`);
    if (triggerBtn) {
      const original = triggerBtn.textContent;
      triggerBtn.textContent = "Copied!";
      triggerBtn.classList.add("is-copied");
      setTimeout(() => {
        triggerBtn.textContent = original;
        triggerBtn.classList.remove("is-copied");
      }, 1600);
    }
  } else {
    showToast("Copy nahi ho paya — code manually select karke copy karein.");
  }
}

function updateStats() {
  statTotal.textContent = String(state.entries.length);
  statActive.textContent = String(state.entries.filter((e) => e.status === "active").length);
  statFF.textContent = String(state.entries.filter((e) => e.platform === "freefire").length);
  statPlay.textContent = String(state.entries.filter((e) => e.platform === "playstore").length);
}

function getFilteredEntries() {
  const q = state.query.trim().toLowerCase();
  return state.entries.filter((item) => {
    if (state.platform !== "all" && item.platform !== state.platform) return false;
    if (state.status !== "all" && item.status !== state.status) return false;
    if (q) {
      const haystack = `${item.title} ${item.code} ${item.reward} ${item.source}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function createBadge(text, className) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

function renderCard(entry) {
  const card = document.createElement("article");
  card.className = `card code-card${entry.status === "expired" ? " is-expired" : ""}`;

  // Top row: badges
  const top = document.createElement("div");
  top.className = "card-top";

  const badges = document.createElement("div");
  badges.className = "badges-group";
  badges.appendChild(
    createBadge(
      entry.platform === "freefire" ? "Free Fire" : "Play Store",
      `platform-tag ${entry.platform === "freefire" ? "tag-ff" : "tag-play"}`
    )
  );

  const statusPill = createBadge(
    entry.status === "active" ? "Active" : "Expired",
    `status-pill ${entry.status === "active" ? "status-active" : "status-expired"}`
  );

  top.append(badges, statusPill);

  // Title & reward
  const title = document.createElement("h3");
  title.textContent = entry.title;

  const reward = document.createElement("p");
  reward.className = "reward-text";
  reward.textContent = entry.reward;

  // Code box
  const codeBox = document.createElement("div");
  codeBox.className = "code-box";

  const codeVal = document.createElement("span");
  codeVal.className = "code-value";
  codeVal.textContent = entry.code;

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "copy-btn";
  copyBtn.textContent = "Copy";
  copyBtn.addEventListener("click", () => copyText(entry.code, copyBtn));

  codeBox.append(codeVal, copyBtn);

  // Footer metadata
  const meta = document.createElement("div");
  meta.className = "card-meta";

  const sourceSpan = document.createElement("span");
  sourceSpan.textContent = `${entry.source} · ${entry.updated}`;
  meta.appendChild(sourceSpan);

  card.append(top, title, reward, codeBox, meta);
  return card;
}

function render() {
  updateStats();
  codesGrid.innerHTML = "";

  const filtered = getFilteredEntries();
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const h3 = document.createElement("h3");
    const p = document.createElement("p");

    if (state.platform === "playstore" && !state.query.trim()) {
      h3.textContent = "Abhi koi Play Store code available nahi hai";
      p.textContent = "Naye official updates aur giveaways ke liye jaldi wapas check karein. Tab tak Free Fire tab dekh sakte hain.";
    } else {
      h3.textContent = "Koi code nahi mila";
      p.textContent = "Filter ya search text change karke dobara dekhein.";
    }

    empty.append(h3, p);
    codesGrid.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.forEach((entry) => fragment.appendChild(renderCard(entry)));
  codesGrid.appendChild(fragment);
}

// Event listeners
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");
    state.platform = btn.dataset.platform;
    render();
  });
});

statusFilter.addEventListener("change", () => {
  state.status = statusFilter.value;
  render();
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

// Mini copy buttons inside Official Guide
document.querySelectorAll(".copy-mini").forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.getAttribute("data-copy");
    if (value) copyText(value, btn);
  });
});

// Mobile menu toggle
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  mainNav.classList.toggle("is-open", !expanded);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Footer year
yearNow.textContent = String(new Date().getFullYear());

// Initial render
render();
