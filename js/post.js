(async () => {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  const esc = s =>
    String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  const renderCard = post => {
    const category = esc(post.category || 'slow-days');
    const title = esc(post.title || '');
    const caption = esc(post.caption || '');
    const dateOrNo = esc(post.number || post.date || '');
    const thumb = esc(post.thumb || post.src || post.image || '');
    const full = esc(post.full || post.image || post.src || '');
    const alt = esc(post.alt || post.title || '');

    return `
      <article class="art-card" data-category="${category}">
        <button class="photo-button" aria-label="Open photo: ${title}">
          <img loading="lazy" data-full="${full}" src="${thumb}" alt="${alt}">
        </button>
        <div class="card-meta">
          <div>
            <h3 class="card-title">${title}</h3>
            <p class="card-caption">${caption}</p>
          </div>
          <time class="card-date">${dateOrNo}</time>
        </div>
      </article>
    `;
  };

  try {
    // Swap DB.products() for whichever method/table holds your gallery items
    const items = await DB.products();
    grid.innerHTML = items.length
      ? items.map(renderCard).join('')
      : '<p class="empty">No moments yet.</p>';
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="empty">Couldn&apos;t load moments right now.</p>';
  }
})();
