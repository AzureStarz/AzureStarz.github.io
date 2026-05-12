const $ = (selector, root = document) => root.querySelector(selector);
const isChinesePage = document.documentElement.lang.toLowerCase().startsWith("zh");

const labels = {
  unavailable: isChinesePage ? "论文列表暂时无法加载。" : "Publication list is temporarily unavailable.",
  citation: (count) => {
    if (isChinesePage) return `引用 ${count} 次`;
    return count === 1 ? "1 citation" : `${count} citations`;
  }
};

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function localized(publication, key) {
  if (isChinesePage) {
    const zhKey = `${key}Zh`;
    if (publication[zhKey]) return publication[zhKey];
  }
  return publication[key] || "";
}

function formatAuthors(publication) {
  const authorText = localized(publication, "authors");
  const parts = String(authorText)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (!parts.length) return "";

  return parts
    .map((author, index) => {
      const escaped = escapeHtml(author);
      const isHongbin = author === "Hongbin Zhang" || author === "H. Zhang" || author === "张鸿斌";
      return publication.firstAuthor && index === 0 && isHongbin ? `<strong>${escaped}</strong>` : escaped;
    })
    .join(isChinesePage ? "，" : ", ");
}

function renderPublications(publications) {
  const list = $("#publications-list");
  if (!list) return;

  const sorted = [...publications].sort((a, b) => {
    const yearDiff = Number(b.year) - Number(a.year);
    if (yearDiff) return yearDiff;
    return Number(b.citations || 0) - Number(a.citations || 0);
  });

  list.innerHTML = sorted
    .map((publication) => {
      const links = (publication.links || [])
        .map((link) => {
          const label = isChinesePage && link.labelZh ? link.labelZh : link.label;
          return `<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(label)} ↗</a>`;
        })
        .join("");
      const pages = publication.pages ? `${isChinesePage ? "，" : ", "}${escapeHtml(publication.pages)}` : "";
      const status = localized(publication, "status") ? ` · ${escapeHtml(localized(publication, "status"))}` : "";
      const note = localized(publication, "note") ? ` · ${escapeHtml(localized(publication, "note"))}` : "";
      const hasCitations = publication.citations !== null && publication.citations !== undefined && publication.citations !== "";
      const citationText = hasCitations ? ` · ${labels.citation(Number(publication.citations || 0))}` : "";
      const linkMarkup = links ? `<div class="pub-links">${links}</div>` : "";
      const venueSeparator = isChinesePage ? "，" : ", ";

      return `
        <li class="publication-item">
          <h3>${escapeHtml(localized(publication, "title"))}</h3>
          <p>${formatAuthors(publication)}</p>
          <p class="pub-meta"><em>${escapeHtml(localized(publication, "venue"))}</em>${pages}${venueSeparator}${escapeHtml(publication.year)}${status}${note}${citationText}</p>
          ${linkMarkup}
        </li>`;
    })
    .join("");
}

async function loadPublications() {
  try {
    const response = await fetch("data/publications.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    renderPublications(await response.json());
  } catch (error) {
    const list = $("#publications-list");
    if (list) {
      list.innerHTML = `<li class="publication-item"><p>${labels.unavailable}</p></li>`;
    }
    console.error("Unable to load publications", error);
  }
}

async function loadProfile() {
  try {
    const response = await fetch("data/profile.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const profile = await response.json();
    const emailLink = $("#email-link");
    if (profile.email && emailLink) {
      emailLink.href = `mailto:${profile.email}`;
      emailLink.classList.remove("hidden");
    }
  } catch (error) {
    console.warn("Profile metadata could not be loaded", error);
  }
}

function setFooterYear() {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

setFooterYear();
loadProfile();
loadPublications();
