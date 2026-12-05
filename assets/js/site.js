const $ = (selector, root = document) => root.querySelector(selector);
const isChinesePage = document.documentElement.lang.toLowerCase().startsWith("zh");

const t = isChinesePage
  ? {
      unavailable: "论文列表暂时无法加载。",
      citation: (n) => `引用 ${n}`,
      ratingLabel: (venue) => `${venue} 审稿评分`,
      avg: (avg, scale) => `均分 <b>${avg}</b> / ${scale}`,
      rank: (pct) => `前 ${pct}%`,
      rankTitle: (pct, pool) => `按均分位列 ${pool} 篇有分投稿的前 ${pct}%`,
      separator: "，"
    }
  : {
      unavailable: "Publication list is temporarily unavailable.",
      citation: (n) => (n === 1 ? "1 citation" : `${n} citations`),
      ratingLabel: (venue) => `${venue} ratings`,
      avg: (avg, scale) => `avg. <b>${avg}</b> / ${scale}`,
      rank: (pct) => `Top ${pct}%`,
      rankTitle: (pct, pool) => `Top ${pct}% of ${pool} rated submissions by average score`,
      separator: ", "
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
  if (isChinesePage && publication[`${key}Zh`]) return publication[`${key}Zh`];
  return publication[key] || "";
}

function formatAuthors(publication) {
  return localized(publication, "authors")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((author) => {
      const escaped = escapeHtml(author);
      const isMe = ["Hongbin Zhang", "H. Zhang", "张鸿斌", "张鸿斌 等"].includes(author);
      if (author === "张鸿斌 等") return "<strong>张鸿斌</strong> 等";
      return isMe ? `<strong>${escaped}</strong>` : escaped;
    })
    .join(isChinesePage ? "，" : ", ");
}

function kindOf(publication) {
  if (publication.status === "Preprint") return "preprint";
  if (publication.underReview) return "review";
  return "published";
}

function renderRating(publication) {
  const scores = publication.ratings;
  if (!Array.isArray(scores) || !scores.length) return "";
  const scale = publication.ratingScale || 10;
  const avg = (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(2);
  const chips = scores
    .map((score) => `<span class="score${score >= scale ? " is-high" : ""}">${escapeHtml(score)}</span>`)
    .join("");
  const pct = publication.ratingTopPercent;
  const pool = publication.ratingPool ? Number(publication.ratingPool).toLocaleString("en-US") : "";
  const rank = pct !== undefined
    ? `<span class="rank" title="${escapeHtml(t.rankTitle(pct, pool))}">${escapeHtml(t.rank(pct))}</span>`
    : "";

  return `
    <div class="pub-rating">
      <span class="rating-label">${escapeHtml(t.ratingLabel(publication.badge || ""))}</span>
      <span class="scores" aria-label="${escapeHtml(scores.join(" / "))}">${chips}</span>
      <span class="rating-avg">${t.avg(avg, scale)}</span>
      ${rank}
    </div>`;
}

function renderPublication(publication) {
  const kind = kindOf(publication);
  const kindClass = kind === "published" ? "" : ` is-${kind}`;
  const isTop = publication.ratingTopPercent !== undefined && publication.ratingTopPercent <= 1;

  const hasCitations = publication.citations !== null && publication.citations !== undefined && publication.citations !== "";
  const citation = hasCitations && Number(publication.citations) > 0
    ? `<span class="tag tag-cite">${escapeHtml(t.citation(Number(publication.citations)))}</span>`
    : "";
  const badge = publication.badge ? `<span class="tag tag-venue${kindClass}">${escapeHtml(publication.badge)}</span>` : "";
  const status = localized(publication, "status")
    ? `<span class="tag tag-status${kindClass}">${escapeHtml(localized(publication, "status"))}</span>`
    : "";

  const pages = publication.pages ? `${t.separator}${escapeHtml(publication.pages)}` : "";
  const links = (publication.links || [])
    .map((link) => {
      const label = isChinesePage && link.labelZh ? link.labelZh : link.label;
      return `<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(label)} ↗</a>`;
    })
    .join("");

  return `
    <li class="pub-card${isTop ? " is-top" : ""}">
      <div class="pub-tags">${badge}${status}${citation}</div>
      <h3>${escapeHtml(localized(publication, "title"))}</h3>
      <p class="pub-authors">${formatAuthors(publication)}</p>
      <p class="pub-venue">${escapeHtml(localized(publication, "venue"))}${pages}${t.separator}${escapeHtml(publication.year)}</p>
      ${renderRating(publication)}
      ${links ? `<div class="pub-links">${links}</div>` : ""}
    </li>`;
}

// Papers render in the order they appear in data/publications.json.
function renderPublications(publications) {
  const published = $("#publications-list");
  const underReview = $("#under-review-list");
  if (published) published.innerHTML = publications.filter((p) => !p.underReview).map(renderPublication).join("");
  if (underReview) underReview.innerHTML = publications.filter((p) => p.underReview).map(renderPublication).join("");
}

async function loadPublications() {
  try {
    const response = await fetch("data/publications.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    renderPublications(await response.json());
  } catch (error) {
    const list = $("#publications-list");
    if (list) list.innerHTML = `<li class="pub-error">${t.unavailable}</li>`;
    console.error("Unable to load publications", error);
  }
}

// Highlight the nav link of the section currently in view.
function trackActiveSection() {
  const links = [...document.querySelectorAll(".top-nav a[href^='#']")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window) || !sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      });
    },
    { rootMargin: "-30% 0px -60% 0px" }
  );
  sections.forEach((section) => observer.observe(section));
}

function setFooterYear() {
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

setFooterYear();
trackActiveSection();
loadPublications();
