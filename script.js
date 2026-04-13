const $ = (sel, root = document) => root.querySelector(sel);

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalize(s) {
  return String(s ?? "")
    .toLowerCase()
    .replaceAll(/\s+/g, " ")
    .trim();
}

function shuffledCopy(arr) {
  const a = Array.isArray(arr) ? arr.slice() : [];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renderCards(items) {
  const grid = $("#grid");
  grid.innerHTML = items
    .map((it) => {
      const displayNo = escapeHtml(it.displayNo ?? it.no ?? "");
      const topic = escapeHtml(it.topic ?? "");
      const title = escapeHtml(it.title ?? "");
      const body = escapeHtml(it.body ?? "");
      return `
        <article class="card">
          <div class="cardInner">
            <div class="cardTop">
              <div class="badge" aria-label="编号与主题">
                <span class="badgeNo">${displayNo}</span>
                <span class="topic">${topic}</span>
              </div>
            </div>
            <h2 class="title">${title}</h2>
            <p class="body">${body}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

function bindSearch(allItems) {
  const input = $("#search");
  const empty = $("#empty");

  const index = allItems.map((it) => {
    const hay = normalize([it.no, it.topic, it.title, it.body].join(" "));
    return { it, hay };
  });

  const apply = () => {
    const q = normalize(input.value);
    const base = q
      ? index.filter((x) => x.hay.includes(q)).map((x) => x.it)
      : allItems;

    const shuffled = shuffledCopy(base).map((it, idx) => ({
      ...it,
      displayNo: idx + 1
    }));

    renderCards(shuffled);
    empty.hidden = shuffled.length !== 0;
  };

  input.addEventListener("input", apply, { passive: true });
  apply();
}

function setMeta(meta) {
  const siteTitle = meta?.siteTitle ?? "黄然丨泛财经领域内容作品选集";
  const author = meta?.author ?? "黄然";
  const tagline = meta?.tagline ?? "财经，科技，商业及社会热点追踪";

  document.title = siteTitle;
  $("#brandTitle").textContent = siteTitle;
  $("#brandMeta").textContent = `${author} · ${tagline}`;
  $("#heroTitle").textContent = siteTitle;
  $("#heroSub").textContent = tagline;
  $("#footerLeft").textContent = `${author} · ${new Date().getFullYear()}`;
}

async function loadContent() {
  // 优先读外部 JSON（需要通过本地服务器打开，避免 file:// CORS 限制）
  try {
    const res = await fetch("./content.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    // fallback：若用户直接双击打开 index.html（file://），就用内嵌内容
    const embedded = $("#embeddedContent");
    if (embedded?.textContent?.trim()) return JSON.parse(embedded.textContent);
    return { meta: {}, items: [] };
  }
}

async function main() {
  const data = await loadContent();
  setMeta(data.meta);
  const items = Array.isArray(data.items) ? data.items : [];
  bindSearch(items);
}

main();
