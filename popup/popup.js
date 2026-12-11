const $ = (id) => document.getElementById(id);

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const MONTHS_SHORT = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];

let style = "apa";
let meta = {
  title: "",
  author: "",
  site: "",
  year: "n.d.",
  dateStr: "",
  doi: "",
  volume: "",
  issue: "",
  pages: "",
  isArticle: false,
  url: ""
};

function toast(m) {
  const t = $("toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseAuthors(rawAuthor) {
  const txt = (rawAuthor || "").trim();
  if (!txt) return [];
  const parts = txt.split(/\s*;\s*|\s+and\s+/i).map((s) => s.trim()).filter(Boolean);
  return parts.map((p) => {
    if (p.includes(",")) {
      const [last, first] = p.split(",").map((x) => x.trim());
      return { first: first || "", last: last || p };
    }
    const tokens = p.split(/\s+/).filter(Boolean);
    if (tokens.length === 1) return { first: "", last: tokens[0] };
    return { first: tokens.slice(0, -1).join(" "), last: tokens[tokens.length - 1] };
  });
}

function initialsFrom(first) {
  if (!first) return "";
  return first.split(/[\s-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + ".").join(" ");
}

function formatAuthorsAPA(authors) {
  if (!authors.length) return "";
  const formatted = authors.map((a) => {
    const ini = initialsFrom(a.first);
    return ini ? `${a.last}, ${ini}` : a.last;
  });
  if (formatted.length === 1) return formatted[0];
  if (formatted.length === 2) return `${formatted[0]}, & ${formatted[1]}`;
  if (formatted.length <= 20) return `${formatted.slice(0, -1).join(", ")}, & ${formatted[formatted.length - 1]}`;
  return `${formatted.slice(0, 19).join(", ")}, ... ${formatted[formatted.length - 1]}`;
}

function formatAuthorsMLA(authors) {
  if (!authors.length) return "";
  const firstFull = authors[0].first ? `${authors[0].last}, ${authors[0].first}` : authors[0].last;
  if (authors.length === 1) return firstFull;
  if (authors.length === 2) {
    const second = authors[1].first ? `${authors[1].first} ${authors[1].last}` : authors[1].last;
    return `${firstFull}, and ${second}`;
  }
  return `${firstFull}, et al.`;
}

function formatAuthorsChicago(authors) {
  if (!authors.length) return "";
  const firstFull = authors[0].first ? `${authors[0].last}, ${authors[0].first}` : authors[0].last;
  if (authors.length === 1) return firstFull;
  const rest = authors.slice(1).map((a) => (a.first ? `${a.first} ${a.last}` : a.last));
  if (rest.length === 1) return `${firstFull}, and ${rest[0]}`;
  return `${firstFull}, ${rest.slice(0, -1).join(", ")}, and ${rest[rest.length - 1]}`;
}

function parseDateParts(yearOrDate, rawDateStr) {
  const src = (yearOrDate && /\d{4}-\d{1,2}/.test(yearOrDate)) ? yearOrDate : (rawDateStr || yearOrDate || "");
  const full = src.match(/\b((?:19|20)\d{2})[-/](\d{1,2})(?:[-/](\d{1,2}))?\b/);
  if (full) {
    const yr = full[1];
    const mo = Math.max(1, Math.min(12, parseInt(full[2], 10)));
    const dy = full[3] ? parseInt(full[3], 10) : null;
    return {
      year: yr,
      monthLong: MONTHS[mo - 1],
      monthShort: MONTHS_SHORT[mo - 1],
      day: dy
    };
  }
  const yrOnly = (yearOrDate || rawDateStr || "").match(/\b(19|20)\d{2}\b/);
  return { year: yrOnly ? yrOnly[0] : "n.d.", monthLong: "", monthShort: "", day: null };
}

function formatCitation(m, st) {
  const authors = parseAuthors(m.author);
  const dp = parseDateParts(m.year, m.dateStr);
  const yr = dp.year || "n.d.";
  const ti = (m.title || "").trim() || "Untitled";
  const si = (m.site || "").trim() || "Web";
  const doi = (m.doi || "").trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
  const doiLink = doi ? `https://doi.org/${doi}` : "";
  const url = m.url || "";
  const locRef = doiLink || url;

  const firstLast = authors.length ? authors[0].last : si;
  const inTextAuthor = authors.length === 0
    ? si
    : authors.length === 1
      ? authors[0].last
      : authors.length === 2
        ? `${authors[0].last} & ${authors[1].last}`
        : `${authors[0].last} et al.`;

  if (st === "mla") {
    const auStr = formatAuthorsMLA(authors);
    const dateStr = dp.day ? `${dp.day} ${dp.monthShort} ${yr}` : dp.monthShort ? `${dp.monthShort} ${yr}` : yr;
    const volIss = [m.volume ? `vol. ${m.volume}` : "", m.issue ? `no. ${m.issue}` : "", m.pages ? `pp. ${m.pages}` : ""].filter(Boolean).join(", ");
    const html = `${auStr ? `${escHtml(auStr)}. ` : ""}"${escHtml(ti)}." <i>${escHtml(si)}</i>${volIss ? `, ${escHtml(volIss)}` : ""}, ${escHtml(dateStr)}${locRef ? `, ${escHtml(locRef)}` : ""}.`;
    const plain = `${auStr ? `${auStr}. ` : ""}"${ti}." ${si}${volIss ? `, ${volIss}` : ""}, ${dateStr}${locRef ? `, ${locRef}` : ""}.`;
    return { html, plain, inText: `(${authors.length > 2 ? `${firstLast} et al.` : firstLast})` };
  }

  if (st === "chi") {
    const auStr = formatAuthorsChicago(authors);
    const dateStr = dp.day ? `${dp.monthLong} ${dp.day}, ${yr}` : dp.monthLong ? `${dp.monthLong} ${yr}` : yr;
    const volIss = m.volume ? ` ${m.volume}${m.issue ? `, no. ${m.issue}` : ""}` : "";
    const html = `${auStr ? `${escHtml(auStr)}. ` : ""}"${escHtml(ti)}." <i>${escHtml(si)}</i>${escHtml(volIss)} (${escHtml(dateStr)})${m.pages ? `: ${escHtml(m.pages)}` : ""}. ${escHtml(locRef)}.`;
    const plain = `${auStr ? `${auStr}. ` : ""}"${ti}." ${si}${volIss} (${dateStr})${m.pages ? `: ${m.pages}` : ""}. ${locRef}.`;
    return { html, plain, inText: `(${inTextAuthor.replace("&", "and")} ${yr})` };
  }

  if (st === "harv") {
    const auStr = formatAuthorsAPA(authors).replace(", & ", " and ") || si;
    const html = `${escHtml(auStr)} (${escHtml(yr)}) '${escHtml(ti)}', <i>${escHtml(si)}</i>${m.volume ? `, ${escHtml(m.volume)}${m.issue ? `(${escHtml(m.issue)})` : ""}` : ""}${m.pages ? `, pp. ${escHtml(m.pages)}` : ""}. Available at: ${escHtml(locRef)}.`;
    const plain = `${auStr} (${yr}) '${ti}', ${si}${m.volume ? `, ${m.volume}${m.issue ? `(${m.issue})` : ""}` : ""}${m.pages ? `, pp. ${m.pages}` : ""}. Available at: ${locRef}.`;
    return { html, plain, inText: `(${inTextAuthor.replace("&", "and")}, ${yr})` };
  }

  if (st === "bib") {
    const key = (firstLast.replace(/[^a-z]/gi, "").toLowerCase() || "ref") + (yr.replace(/\D/g, "") || "nd");
    const isArt = Boolean(m.isArticle || m.volume || m.issue || doi);
    const bibAu = authors.length
      ? authors.map((a) => (a.first ? `${a.last}, ${a.first}` : a.last)).join(" and ")
      : si;
    const lines = [
      `@${isArt ? "article" : "misc"}{${key},`,
      `  author = {${bibAu}},`,
      `  title = {${ti}},`,
      isArt ? `  journal = {${si}},` : `  howpublished = {${si}},`,
      `  year = {${yr}},`,
      dp.monthLong ? `  month = {${dp.monthLong.toLowerCase().slice(0, 3)}},` : "",
      m.volume ? `  volume = {${m.volume}},` : "",
      m.issue ? `  number = {${m.issue}},` : "",
      m.pages ? `  pages = {${m.pages}},` : "",
      doi ? `  doi = {${doi}},` : "",
      url ? `  url = {${url}}` : ""
    ].filter(Boolean);
    const plain = lines.join("\n").replace(/,\n\}$/, "\n}") + "\n}";
    return { html: `<pre style="margin:0;font-size:11px;white-space:pre-wrap">${escHtml(plain)}</pre>`, plain, inText: `\\cite{${key}}` };
  }

  // Default APA 7
  const auStr = formatAuthorsAPA(authors);
  const apaDate = dp.day ? `${yr}, ${dp.monthLong} ${dp.day}` : dp.monthLong ? `${yr}, ${dp.monthLong}` : yr;
  const volPart = m.volume ? `, <i>${escHtml(m.volume)}</i>${m.issue ? `(${escHtml(m.issue)})` : ""}` : "";
  const volPlain = m.volume ? `, ${m.volume}${m.issue ? `(${m.issue})` : ""}` : "";
  const pagePart = m.pages ? `, ${m.pages}` : "";
  const html = `${auStr ? `${escHtml(auStr)}. ` : ""}(${escHtml(apaDate)}). ${escHtml(ti)}. <i>${escHtml(si)}</i>${volPart}${escHtml(pagePart)}. ${escHtml(locRef)}`;
  const plain = `${auStr ? `${auStr}. ` : ""}(${apaDate}). ${ti}. ${si}${volPlain}${pagePart}. ${locRef}`;
  return { html, plain, inText: `(${inTextAuthor}, ${yr})` };
}

function readInputsIntoMeta() {
  meta.author = $("fAuthor").value;
  meta.year = $("fYear").value;
  meta.title = $("fTitle").value;
  meta.site = $("fSite").value;
  meta.doi = $("fDoi").value;
}

function updateView() {
  readInputsIntoMeta();
  const f = formatCitation(meta, style);
  $("citeOut").innerHTML = f.html;
  $("inTextPill").textContent = f.inText;
  document.querySelectorAll("#styleGroup .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.st === style));
}

async function renderBasket() {
  const { cmBasket = [] } = await chrome.storage.local.get("cmBasket");
  $("basketCount").textContent = String(cmBasket.length);
  $("copyAllBtn").disabled = !cmBasket.length;
  $("dlBibBtn").disabled = !cmBasket.length;
  $("clearBasketBtn").disabled = !cmBasket.length;

  const bl = $("basketList");
  bl.textContent = "";
  if (!cmBasket.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Click \"+ Basket\" to collect sources for your paper.";
    bl.appendChild(empty);
    return;
  }

  cmBasket.forEach((it, idx) => {
    const row = document.createElement("div");
    row.className = "list-item";
    const sp = document.createElement("span");
    sp.className = "truncate";
    sp.style.cursor = "pointer";
    sp.title = "Click to load into editor";
    sp.textContent = `${it.author || it.site} (${it.year || "n.d."}) — ${it.title}`;
    sp.addEventListener("click", () => {
      meta = { ...it };
      $("fAuthor").value = meta.author || "";
      $("fYear").value = meta.dateStr || meta.year || "";
      $("fTitle").value = meta.title || "";
      $("fSite").value = meta.site || "";
      $("fDoi").value = meta.doi || "";
      updateView();
      toast("Loaded source into editor");
    });

    const rm = document.createElement("button");
    rm.className = "btn btn-ghost";
    rm.textContent = "×";
    rm.style.padding = "2px 6px";
    rm.addEventListener("click", async () => {
      cmBasket.splice(idx, 1);
      await chrome.storage.local.set({ cmBasket });
      renderBasket();
    });
    row.append(sp, rm);
    bl.appendChild(row);
  });
}

async function extractFromActivePage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const g = (sel) => document.querySelector(sel)?.getAttribute("content")?.trim() || "";
        const gAll = (sel) => [...document.querySelectorAll(sel)].map((el) => el.getAttribute("content")?.trim()).filter(Boolean);

        // Scan all JSON-LD nodes including full @graph arrays
        const candidates = [];
        for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
          try {
            const parsed = JSON.parse(s.textContent || "");
            const stack = [parsed];
            while (stack.length) {
              const cur = stack.shift();
              if (!cur || typeof cur !== "object") continue;
              if (Array.isArray(cur)) { stack.push(...cur); continue; }
              if (Array.isArray(cur["@graph"])) stack.push(...cur["@graph"]);
              const t = Array.isArray(cur["@type"]) ? cur["@type"].join(" ") : (cur["@type"] || "");
              if (/Article|NewsArticle|ScholarlyArticle|BlogPosting|Report|WebPage/i.test(t) || cur.headline || cur.author) {
                candidates.push({ score: /ScholarlyArticle|Article|NewsArticle|BlogPosting/i.test(t) ? 2 : 1, obj: cur });
              }
            }
          } catch {
            // Ignore invalid JSON-LD
          }
        }
        candidates.sort((a, b) => b.score - a.score);
        const ld = candidates[0]?.obj || {};

        const extractLdAuthors = (au) => {
          if (!au) return [];
          const arr = Array.isArray(au) ? au : [au];
          return arr.map((x) => (typeof x === "string" ? x : x?.name || "")).map((s) => s.trim()).filter(Boolean);
        };

        const metaAuthors = gAll('meta[name="citation_author"]');
        const ldAuthors = extractLdAuthors(ld.author);
        const fallbackAuthor = g('meta[name="author"]') || g('meta[name="dc.creator"]') || "";
        const authors = metaAuthors.length ? metaAuthors : (ldAuthors.length ? ldAuthors : (fallbackAuthor ? [fallbackAuthor] : []));

        const title = g('meta[name="citation_title"]') || ld.headline || ld.name || g('meta[property="og:title"]') || document.title;
        const journal = g('meta[name="citation_journal_title"]') || g('meta[name="citation_conference_title"]') || "";
        const site = journal || ld.publisher?.name || g('meta[property="og:site_name"]') || location.hostname.replace(/^www\./, "");
        const rawDate = g('meta[name="citation_publication_date"]') || g('meta[name="citation_date"]') || ld.datePublished || g('meta[property="article:published_time"]') || document.querySelector("time[datetime]")?.getAttribute("datetime") || "";
        const isoMatch = rawDate.match(/\b((?:19|20)\d{2})(?:[-/](\d{1,2})(?:[-/](\d{1,2}))?)?\b/);
        const dateStr = isoMatch ? [isoMatch[1], isoMatch[2], isoMatch[3]].filter(Boolean).map((p, i) => (i > 0 ? p.padStart(2, "0") : p)).join("-") : "";
        const yr = isoMatch ? isoMatch[1] : "n.d.";

        const doiHref = document.querySelector('a[href*="doi.org/"]')?.getAttribute("href") || "";
        const doiFromHref = (doiHref.match(/doi\.org\/(10\.\d{4,9}\/[^\s?#]+)/i) || [])[1] || "";
        const doi = g('meta[name="citation_doi"]') || g('meta[name="dc.identifier"]') || doiFromHref;
        const volume = g('meta[name="citation_volume"]');
        const issue = g('meta[name="citation_issue"]');
        const firstPage = g('meta[name="citation_firstpage"]');
        const lastPage = g('meta[name="citation_lastpage"]');
        const pages = firstPage ? (lastPage ? `${firstPage}-${lastPage}` : firstPage) : "";

        const u = new URL(location.href);
        [...u.searchParams.keys()].forEach((k) => { if (/^(utm_|fbclid|gclid)/i.test(k)) u.searchParams.delete(k); });

        return {
          title,
          author: authors.join("; "),
          site,
          year: yr,
          dateStr,
          doi,
          volume,
          issue,
          pages,
          isArticle: Boolean(journal || volume || doi || /ScholarlyArticle|Article/i.test(JSON.stringify(ld["@type"] || ""))),
          url: u.toString()
        };
      }
    });
    if (result) meta = result;
  } catch {
    meta = {
      title: tab?.title || "",
      author: "",
      site: "",
      year: "n.d.",
      dateStr: "",
      doi: "",
      volume: "",
      issue: "",
      pages: "",
      isArticle: false,
      url: tab?.url || ""
    };
  }

  $("fAuthor").value = meta.author || "";
  $("fYear").value = meta.dateStr || meta.year || "";
  $("fTitle").value = meta.title || "";
  $("fSite").value = meta.site || "";
  $("fDoi").value = meta.doi || "";
  updateView();
}

const initReady = (async () => {
  await extractFromActivePage();
  await renderBasket();
})();

["fAuthor", "fYear", "fTitle", "fSite", "fDoi"].forEach((id) => $(id).addEventListener("input", updateView));
document.querySelectorAll("#styleGroup .seg-btn").forEach((b) => {
  b.addEventListener("click", () => {
    style = b.dataset.st;
    updateView();
  });
});

$("reextractBtn").addEventListener("click", async () => {
  await extractFromActivePage();
  toast("Re-extracted from page");
});

async function copyRichAndPlain(html, plain, msg) {
  try {
    await navigator.clipboard.write([new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([plain], { type: "text/plain" })
    })]);
    toast(msg);
  } catch {
    await navigator.clipboard.writeText(plain);
    toast(msg);
  }
}

$("copyBtn").addEventListener("click", async () => {
  const f = formatCitation(meta, style);
  await copyRichAndPlain(f.html, f.plain, style === "bib" ? "Copied BibTeX!" : "Copied with italics!");
});

$("inTextPill").addEventListener("click", () => {
  navigator.clipboard.writeText($("inTextPill").textContent);
  toast("Copied in-text citation!");
});

$("saveBtn").addEventListener("click", async () => {
  await initReady;
  updateView();
  const { cmBasket = [] } = await chrome.storage.local.get("cmBasket");
  const idx = cmBasket.findIndex((x) => x.url === meta.url);
  if (idx !== -1) {
    cmBasket[idx] = { ...meta };
    await chrome.storage.local.set({ cmBasket });
    toast("Updated in basket!");
  } else {
    cmBasket.unshift({ ...meta });
    await chrome.storage.local.set({ cmBasket });
    toast("Added to basket!");
  }
  await renderBasket();
});

$("copyAllBtn").addEventListener("click", async () => {
  const { cmBasket = [] } = await chrome.storage.local.get("cmBasket");
  if (!cmBasket.length) { toast("Basket is empty"); return; }
  const formatted = cmBasket.map((m) => formatCitation(m, style));
  const html = formatted.map((f) => `<p>${f.html}</p>`).join("");
  const plain = formatted.map((f) => f.plain).join("\n\n");
  await copyRichAndPlain(html, plain, `Copied ${cmBasket.length} references (${style.toUpperCase()})!`);
});

$("dlBibBtn").addEventListener("click", async () => {
  const { cmBasket = [] } = await chrome.storage.local.get("cmBasket");
  if (!cmBasket.length) return toast("Basket is empty");
  const bib = cmBasket.map((m) => formatCitation(m, "bib").plain).join("\n\n");
  const url = URL.createObjectURL(new Blob([bib], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "citemint-bibliography.bib";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast("Exported .bib!");
});

$("clearBasketBtn").addEventListener("click", () => {
  $("basketConfirmBar").hidden = false;
});
$("basketCancelBtn").addEventListener("click", () => {
  $("basketConfirmBar").hidden = true;
});
$("basketOkBtn").addEventListener("click", async () => {
  $("basketConfirmBar").hidden = true;
  await chrome.storage.local.set({ cmBasket: [] });
  toast("Bibliography cleared");
  await renderBasket();
});
