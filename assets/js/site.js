const $ = (selector, root = document) => root.querySelector(selector);
const isChinesePage = document.documentElement.lang.toLowerCase().startsWith("zh");

const labels = {
  unavailable: isChinesePage ? "论文列表暂时无法加载。" : "Publication list is temporarily unavailable.",
  citation: (count) => {
    if (isChinesePage) return `引用 ${count} 次`;
    return count === 1 ? "1 citation" : `${count} citations`;
  },
  ratings: (scores, scale, topPercent, pool) => {
    const avg = (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(2);
    const list = scores.join(" / ");
    const hasRank = topPercent !== undefined && pool;
    if (isChinesePage) {
      const rank = hasRank ? `，位列 ${pool.toLocaleString("en-US")} 篇有分投稿的前 ${topPercent}%` : "";
      return `审稿评分：${list}（均分 ${avg}，满分 ${scale}${rank}）`;
    }
    const rank = hasRank ? `; top ${topPercent}% of ${pool.toLocaleString("en-US")} rated submissions` : "";
    return `Reviewer ratings: ${list} (avg. ${avg} on a 1–${scale} scale${rank})`;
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

function renderPublicationItem(publication) {
  const links = (publication.links || [])
    .map((link) => {
      const label = isChinesePage && link.labelZh ? link.labelZh : link.label;
      return `<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(label)} ↗</a>`;
    })
    .join("");
  const pages = publication.pages ? `${isChinesePage ? "，" : ", "}${escapeHtml(publication.pages)}` : "";
  const status = localized(publication, "status") ? ` · ${escapeHtml(localized(publication, "status"))}` : "";
  const hasCitations = publication.citations !== null && publication.citations !== undefined && publication.citations !== "";
  const citationText = hasCitations ? ` · ${labels.citation(Number(publication.citations || 0))}` : "";
  const linkMarkup = links ? `<div class="pub-links">${links}</div>` : "";
  const venueSeparator = isChinesePage ? "，" : ", ";
  const badge = publication.badge
    ? `<span class="pub-badge${publication.underReview ? " pub-badge-review" : ""}">${escapeHtml(publication.badge)}</span>`
    : "";
  const ratings = Array.isArray(publication.ratings) && publication.ratings.length
    ? `<p class="pub-ratings">${escapeHtml(labels.ratings(publication.ratings, publication.ratingScale || 10, publication.ratingTopPercent, publication.ratingPool))}</p>`
    : "";

  return `
    <li class="publication-item">
      <h3>${badge}${escapeHtml(localized(publication, "title"))}</h3>
      <p>${formatAuthors(publication)}</p>
      <p class="pub-meta"><em>${escapeHtml(localized(publication, "venue"))}</em>${pages}${venueSeparator}${escapeHtml(publication.year)}${status}${citationText}</p>
      ${ratings}
      ${linkMarkup}
    </li>`;
}

// Papers render in the order they appear in data/publications.json.
function renderPublications(publications) {
  const published = $("#publications-list");
  const underReview = $("#under-review-list");
  if (published) {
    published.innerHTML = publications.filter((p) => !p.underReview).map(renderPublicationItem).join("");
  }
  if (underReview) {
    underReview.innerHTML = publications.filter((p) => p.underReview).map(renderPublicationItem).join("");
  }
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
