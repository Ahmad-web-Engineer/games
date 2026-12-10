(function () {
  let allGames = [];
  let activeGenre = "All";
  let searchQuery = "";

  const $ = (s) => document.querySelector(s);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openPlayer(game) {
    $("#player-title").textContent = game.title;
    $("#player-controls").textContent = `Controls: ${game.controls || "Keyboard / Touch"}`;
    $("#player-newtab").href = game.path;
    $("#player-frame").src = game.path;
    $("#player-modal").hidden = false;
  }

  function closePlayer() {
    $("#player-modal").hidden = true;
    $("#player-frame").src = "about:blank";
  }

  function renderFeatured() {
    const feat = allGames.find((g) => g.featured) || allGames[0];
    if (!feat) return;
    $("#featured-spotlight").innerHTML = `
      <div>
        <span class="spotlight-badge">⭐ ${escapeHtml(feat.badge || "Featured Game")}</span>
        <h1>${escapeHtml(feat.title)}</h1>
        <p>${escapeHtml(feat.description)}</p>
        <div class="spotlight-meta">
          <span class="meta-chip">🌍 ${feat.worlds || 1} Worlds</span>
          <span class="meta-chip">🕹️ ${escapeHtml(feat.controls)}</span>
          <span class="meta-chip">⭐ ${escapeHtml(feat.rating || "4.9")}</span>
        </div>
        <div class="spotlight-cta">
          <button type="button" class="btn-play" data-play-id="${escapeHtml(feat.id)}">▶ Play Now</button>
          <a href="${escapeHtml(feat.path)}" target="_blank" rel="noopener" class="btn-ghost">Launch Fullscreen ↗</a>
        </div>
      </div>
      <div class="spotlight-preview" style="background:${escapeHtml(feat.accent)};">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:1.1rem;">${escapeHtml(feat.genre)}</strong>
          <span class="stat-pill" style="background:rgba(7,11,20,0.6);">3D WebGL</span>
        </div>
        <div class="preview-worlds">
          <span>🌴 Sunny Meadow</span>
          <span>🏜️ Desert Dunes</span>
          <span>❄️ Snowy Peaks</span>
          <span>🍬 Candy Land</span>
          <span>🌌 Night Sky</span>
        </div>
      </div>
    `;
  }

  function renderLibrary() {
    const genres = ["All", ...new Set(allGames.map((g) => g.genre).filter(Boolean))];
    $("#genre-filters").innerHTML = genres
      .map(
        (g) =>
          `<button type="button" class="filter-btn ${g === activeGenre ? "active" : ""}" data-genre="${escapeHtml(g)}">${escapeHtml(g)}</button>`
      )
      .join("");

    const q = searchQuery.trim().toLowerCase();
    const filtered = allGames.filter((g) => {
      const matchGenre = activeGenre === "All" || g.genre === activeGenre;
      const hay = `${g.title} ${g.tagline} ${g.description} ${(g.tags || []).join(" ")}`.toLowerCase();
      return matchGenre && (!q || hay.includes(q));
    });

    $("#total-games-count").textContent = String(allGames.length);

    const cards = filtered
      .map(
        (g) => `
        <article class="game-card">
          <div class="game-thumb" style="background:${escapeHtml(g.accent)};">
            <span class="stat-pill" style="align-self:flex-start;background:rgba(7,11,20,0.65);">${escapeHtml(g.genre)}</span>
            <strong style="font-size:1.15rem;text-shadow:0 2px 10px rgba(0,0,0,0.45);">${escapeHtml(g.title)}</strong>
          </div>
          <div class="game-body">
            <h3>${escapeHtml(g.tagline)}</h3>
            <p>${escapeHtml(g.description)}</p>
            <div class="game-tags">
              ${(g.tags || []).map((t) => `<span class="game-tag">${escapeHtml(t)}</span>`).join("")}
            </div>
            <div class="game-actions">
              <button type="button" class="btn-play-sm" data-play-id="${escapeHtml(g.id)}">▶ Play Game</button>
              <a href="${escapeHtml(g.path)}" target="_blank" rel="noopener" class="btn-ghost-sm">New Tab ↗</a>
            </div>
          </div>
        </article>`
      )
      .join("");

    const addSlot = `
      <div class="game-card upcoming-card">
        <div style="font-size:2rem;margin-bottom:8px;">🕹️</div>
        <strong style="color:#f8fafc;margin-bottom:6px;">More Games Coming Soon</strong>
        <span style="font-size:0.82rem;">Drop new HTML games into <code>games/</code> and register them in <code>games.json</code> to show them here automatically.</span>
      </div>`;

    $("#games-grid").innerHTML = cards + addSlot;
  }

  async function init() {
    try {
      const res = await fetch("games.json", { cache: "no-store" });
      allGames = await res.json();
    } catch {
      allGames = [];
    }

    renderFeatured();
    renderLibrary();

    $("#search-input")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderLibrary();
    });

    $("#genre-filters")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-genre]");
      if (!btn) return;
      activeGenre = btn.dataset.genre;
      renderLibrary();
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-play-id]");
      if (!btn) return;
      const game = allGames.find((g) => g.id === btn.dataset.playId);
      if (game) openPlayer(game);
    });

    $("#player-close")?.addEventListener("click", closePlayer);
    $("#player-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "player-modal") closePlayer();
    });
    $("#player-fullscreen")?.addEventListener("click", () => {
      const frame = $("#player-frame");
      if (frame?.requestFullscreen) frame.requestFullscreen();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
