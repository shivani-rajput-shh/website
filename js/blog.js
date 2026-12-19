const POSTS_URL = document.currentScript.dataset.json;
console.log("posts are at: "+POSTS_URL);

const state = {
  posts: [],
  activeTag: "all",
  query: "",
};

const els = {
  galleryGrid: document.getElementById("gallery-grid"),
  feedView: document.getElementById("feed-view"),
  postsList: document.getElementById("posts-list"),
  tagFilters: document.getElementById("tag-filters"),
  searchInput: document.getElementById("search-input"),
  statusMsg: document.getElementById("status-msg"),
  reader: document.getElementById("post-reader"),
  backBtn: document.getElementById("back-btn"),
  readerTitle: document.getElementById("reader-title"),
  readerMeta: document.getElementById("reader-meta"),
  readerContent: document.getElementById("reader-content"),
};

function formatMeta(post) {
  const parts = [];
  if (post.date) parts.push(post.date);
  if (Array.isArray(post.tags) && post.tags.length) parts.push(post.tags.join(", "));
  return parts.join(" • ");
}

function getFilteredPosts() {
  const q = state.query.trim().toLowerCase();
  return state.posts.filter((post) => {
    const matchesTag =
      state.activeTag === "all" ||
      post.category === state.activeTag ||
      (Array.isArray(post.tags) && post.tags.includes(state.activeTag));

    const matchesQuery =
      !q ||
      (post.title || "").toLowerCase().includes(q) ||
      (post.excerpt || "").toLowerCase().includes(q) ||
      (post.category || "").toLowerCase().includes(q) ||
      (Array.isArray(post.tags) && post.tags.some((t) => t.toLowerCase().includes(q)));

    return matchesTag && matchesQuery;
  });
}

function renderGalleryGrid() {
  if (!els.galleryGrid) return;

  const filtered = getFilteredPosts();
  if (!filtered.length) {
    els.galleryGrid.innerHTML = '<p class="empty">No moments found.</p>';
    return;
  }

  els.galleryGrid.innerHTML = filtered
    .map((post) => {
      const category = post.category || (Array.isArray(post.tags) && post.tags[0]) || "slow-days";
      const title = post.title || "Untitled";
      const caption = post.excerpt || "";
      const dateLabel = post.date || "";
      const thumb = post.src|| post.image || "";
      const full = post.full ?? post.image ?? "";
      const alt = post.alt || title;

      return `
        <article class="art-card" data-category="${category.replace(/"/g, "&quot;")}">
          <button class="photo-button" aria-label="Open photo: ${title.replace(/"/g, "&quot;")}">
            <img loading="lazy" class="thumbnail" data-full="${full.replace(/"/g, "&quot;")}" src="${thumb.replace(/"/g, "&quot;")}" alt="${alt.replace(/"/g, "&quot;")}">
          </button>
          <div class="card-meta">
            <div>
              <h3 class="card-title">${title}</h3>
              <p class="card-caption">${caption}</p>
            </div>
            <time class="card-date">${dateLabel}</time>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderTags() {
  if (!els.tagFilters) return;
  const tagSet = new Set();
  state.posts.forEach((p) => (p.tags || []).forEach((t) => tagSet.add(t)));
  const tags = ["all", ...Array.from(tagSet)];

  els.tagFilters.textContent = "";
  tags.forEach((tag) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tag-btn${state.activeTag === tag ? " active" : ""}`;
    btn.textContent = tag === "all" ? "All" : `#${tag}`;
    btn.addEventListener("click", () => {
      state.activeTag = tag;
      renderTags();
      renderPosts();
      renderGalleryGrid();
    });
    els.tagFilters.appendChild(btn);
  });
}

function renderPosts() {
  if (!els.postsList) return;
  const filtered = getFilteredPosts();
  els.postsList.textContent = "";

  if (!state.posts.length) {
    if (els.statusMsg) els.statusMsg.textContent = "No posts in posts.json yet.";
    return;
  }

  if (!filtered.length) {
    if (els.statusMsg) els.statusMsg.textContent = "No matching posts found.";
    return;
  }

  if (els.statusMsg) els.statusMsg.textContent = "";

  filtered.forEach((post) => {
    const card = document.createElement("article");
    card.className = "post-card";

    const meta = document.createElement("div");
    meta.className = "post-meta";
    meta.textContent = formatMeta(post);

    const title = document.createElement("h2");
    title.className = "post-title";
    title.textContent = post.title || "Untitled";

    const excerpt = document.createElement("p");
    excerpt.className = "post-excerpt";
    excerpt.textContent = post.excerpt || "";

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.textContent = "Read →";
    openBtn.addEventListener("click", () => openPost(post.slug, true));

    card.append(meta, title, excerpt, openBtn);
    els.postsList.appendChild(card);
  });
}

function openPost(slug, updateHash = false) {
  if (!els.reader || !els.feedView) return;
  const post = state.posts.find((p) => p.slug === slug);
  if (!post) {
    closePost(false);
    return;
  }

  if (updateHash) {
    history.pushState(null, "", `#${encodeURIComponent(post.slug)}`);
  }

  if (els.readerTitle) els.readerTitle.textContent = post.title || "Untitled";
  if (els.readerMeta) els.readerMeta.textContent = formatMeta(post);
  if (els.readerContent) els.readerContent.innerHTML = post.content || "";

  els.feedView.classList.add("hidden");
  els.reader.classList.add("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closePost(clearHash = true) {
  if (!els.reader || !els.feedView) return;
  els.reader.classList.remove("open");
  els.feedView.classList.remove("hidden");
  if (clearHash && location.hash) {
    history.pushState(null, "", location.pathname + location.search);
  }
}

function syncWithHash() {
  if (!els.reader) return;
  const slug = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (slug) {
    openPost(slug, false);
  } else {
    closePost(false);
  }
}

async function init() {
  els.searchInput?.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderPosts();
    renderGalleryGrid();
  });

  els.backBtn?.addEventListener("click", () => closePost(true));
  if (els.reader) window.addEventListener("hashchange", syncWithHash);

  try {
    const res = await fetch(POSTS_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.posts = Array.isArray(data) ? data : [];
    renderTags();
    renderPosts();
    renderGalleryGrid();
    syncWithHash();
  } catch (err) {
    if (els.statusMsg) {
      els.statusMsg.textContent = `Could not load posts: ${err.message}`;
    } else if (els.galleryGrid) {
      els.galleryGrid.innerHTML = `<p class="empty">Could not load posts: ${err.message}</p>`;
    }
  }
}

init();
