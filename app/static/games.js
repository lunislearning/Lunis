/* Luni mini games: small rewards that unlock as a child's rank goes up.
   Plain canvas 2D, a handful of shapes per frame, no images, so they run on the
   slowest classroom laptop. Three games:
     flight - tap to keep Luni flying through gaps in the night meadow   (Glow)
     trail  - steer Luni around, each star makes the light trail longer  (Lantern)
     catch  - move Luni to catch falling stars, dodge the raindrops      (Beacon)
   Uses t(), el(), $() and show() from app.js. */
(function () {
  const W = 360, H = 480;
  const C = { navy: "#16233B", sky: "#22335A", gold: "#FCC419", goldD: "#D9A400", wing: "#DCE5F8",
    sage: "#4E8A63", sageD: "#2F5A3E", terra: "#C9603F", blue: "#7DB8E8", white: "#fff" };
  let cv, ctx, raf = 0, game = null, last = 0, id = "", dpr = 1;
  const SKY = Array.from({ length: 34 }, (_, i) => [(i * 97) % W, (i * 53) % (H - 90), 0.6 + (i % 3) * 0.5]);

  /* ---------- drawing ---------- */
  function luni(x, y, s, tilt, flap) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0); ctx.scale(s, s);
    const g = ctx.createRadialGradient(0, 14, 2, 0, 14, 26);
    g.addColorStop(0, "rgba(252,196,25,.55)"); g.addColorStop(1, "rgba(252,196,25,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 14, 26, 0, 7); ctx.fill();
    const wa = 0.5 + Math.sin(flap || 0) * 0.35;
    ctx.fillStyle = C.wing;
    ctx.save(); ctx.rotate(-wa); ctx.beginPath(); ctx.ellipse(-11, -2, 10, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.rotate(wa); ctx.beginPath(); ctx.ellipse(11, -2, 10, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = C.gold; ctx.strokeStyle = C.goldD; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 13, 8, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.ellipse(0, 4, 9, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -9, 12, 0, 7); ctx.fill();
    ctx.strokeStyle = C.navy; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-4, -19); ctx.quadraticCurveTo(-6, -25, -10, -27); ctx.moveTo(4, -19); ctx.quadraticCurveTo(6, -25, 10, -27); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(-10, -27, 2.4, 0, 7); ctx.arc(10, -27, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(-4.5, -10, 3.6, 0, 7); ctx.arc(4.5, -10, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(-3.8, -9.6, 1.8, 0, 7); ctx.arc(5.2, -9.6, 1.8, 0, 7); ctx.fill();
    ctx.restore();
  }
  // a star you can't miss: soft glow, chunky points, light rim
  function star(x, y, r, col, rot) {
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.1);
    g.addColorStop(0, "rgba(252,196,25,.45)"); g.addColorStop(1, "rgba(252,196,25,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, 7); ctx.fill();
    ctx.rotate(rot || 0); ctx.fillStyle = col || C.gold; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.52 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.strokeStyle = "#FFF1B0"; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
  // Levels: every few points the game steps up. d runs 0 (level 1) to 1 (level 10, the
  // hardest it gets), so it keeps getting harder while staying playable.
  const MAX_LV = 10;
  function level(s, per) { return Math.min(MAX_LV, 1 + Math.floor(s.score / per)); }
  function hard(s, per) { return (level(s, per) - 1) / (MAX_LV - 1); }
  function night(scroll) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.navy); g.addColorStop(1, C.sky);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    SKY.forEach(p => { const x = ((p[0] - (scroll || 0) * 0.08) % W + W) % W; ctx.fillRect(x, p[1], p[2], p[2]); });
    ctx.fillStyle = "#F3EAC2"; ctx.beginPath(); ctx.arc(300, 64, 22, 0, 7); ctx.fill();
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(310, 58, 19, 0, 7); ctx.fill();
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); }

  /* ---------- game 1: Night Flight ---------- */
  const flight = {
    per: 4,
    reset() { return { y: H / 2, vy: 0, gates: [], t: 1.1, score: 0, scroll: 0, flap: 0, started: false }; },
    tap(s) { s.started = true; s.vy = -360; },
    key(s, k) { if (k === " " || k === "ArrowUp" || k === "w") { flight.tap(s); return true; } },
    step(s, dt) {
      s.flap += dt * (s.vy < 0 ? 26 : 9);
      if (!s.started) { s.y = H / 2 + Math.sin(s.flap / 4) * 8; return; }
      // starts brisk and keeps getting faster, tighter and (from 6) the gaps drift
      const d = hard(s, flight.per), lv = level(s, flight.per);
      const sp = 150 + d * 115;
      s.scroll += sp * dt; s.vy = Math.min(s.vy + 1450 * dt, 520); s.y += s.vy * dt;
      if (s.y < 16) { s.y = 16; s.vy = 0; }
      s.t -= dt;
      if (s.t <= 0) {
        s.t = 1.6 - d * 0.5;
        const prev = s.gates.length ? s.gates[s.gates.length - 1].gy : H / 2;
        // the next gap can be far from the last one, so every gate needs a decision
        let gy = 110 + Math.random() * (H - 250);
        if (Math.abs(gy - prev) < 60) gy = prev + (gy < prev ? -1 : 1) * (60 + Math.random() * 90);
        gy = Math.max(105, Math.min(H - 140, gy));
        s.gates.push({ x: W + 30, gy, base: gy, gap: 140 - d * 42, done: false,
          drift: lv >= 3 ? (Math.random() < 0.5 ? -1 : 1) * (15 + d * 40) : 0, ph: Math.random() * 6 });
      }
      for (const g of s.gates) {
        g.x -= sp * dt;
        if (g.drift) { g.ph += dt * 1.8; g.gy = Math.max(100, Math.min(H - 135, g.base + Math.sin(g.ph) * g.drift)); }
        if (!g.done && g.x + 27 < 90) { g.done = true; s.score++; }
        const inX = 90 + 12 > g.x - 27 && 90 - 12 < g.x + 27;
        if (inX && (s.y - 11 < g.gy - g.gap / 2 || s.y + 11 > g.gy + g.gap / 2)) return "over";
      }
      s.gates = s.gates.filter(g => g.x > -60);
      if (s.y > H - 34) return "over";
    },
    draw(s) {
      night(s.scroll);
      for (const g of s.gates) {
        const top = g.gy - g.gap / 2, bot = g.gy + g.gap / 2;
        ctx.fillStyle = C.sageD; rrect(g.x - 27, -10, 54, top + 10, 14); rrect(g.x - 27, bot, 54, H - bot + 10, 14);
        ctx.fillStyle = C.sage; rrect(g.x - 27, -10, 22, top + 10, 11); rrect(g.x - 27, bot, 22, H - bot + 10, 11);
        ctx.fillStyle = "#8CC7A0";
        for (let yy = top - 22; yy > 0; yy -= 46) { ctx.beginPath(); ctx.ellipse(g.x + 18, yy, 9, 5, 0.6, 0, 7); ctx.fill(); }
        for (let yy = bot + 24; yy < H; yy += 46) { ctx.beginPath(); ctx.ellipse(g.x - 18, yy, 9, 5, -0.6, 0, 7); ctx.fill(); }
        if (!g.done) star(g.x, g.gy, 13, C.gold, s.scroll / 60);
      }
      ctx.fillStyle = C.sageD; ctx.fillRect(0, H - 22, W, 22);
      ctx.fillStyle = C.sage;
      for (let x = -((s.scroll) % 24); x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, H - 22); ctx.lineTo(x + 6, H - 34); ctx.lineTo(x + 12, H - 22); ctx.fill(); }
      luni(90, s.y, 1, Math.max(-0.4, Math.min(0.6, s.vy / 700)), s.flap);
    }
  };

  /* ---------- game 2: Light Trail ---------- */
  const COLS = 15, ROWS = 20, CELL = 24;
  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const trail = {
    per: 3,
    reset() { const s = { body: [[7, 12], [7, 13], [7, 14]], dir: [0, -1], q: [], acc: 0, score: 0, star: null, glow: 0, started: false }; trail.place(s); return s; },
    place(s) { let p; do { p = [Math.floor(Math.random() * COLS), Math.floor(Math.random() * ROWS)]; } while (s.body.some(b => b[0] === p[0] && b[1] === p[1])); s.star = p; },
    turn(s, d) {
      s.started = true;
      const cur = s.q.length ? s.q[s.q.length - 1] : s.dir;
      if (d[0] === -cur[0] && d[1] === -cur[1]) return;
      if (d[0] === cur[0] && d[1] === cur[1]) return;
      if (s.q.length < 3) s.q.push(d);
    },
    tap(s) { s.started = true; },
    key(s, k) { const d = DIRS[k] || DIRS[k.toLowerCase && k.toLowerCase()]; if (d) { trail.turn(s, d); return true; } },
    step(s, dt) {
      s.glow += dt;
      if (!s.started) return;
      s.acc += dt; const every = 0.15 - hard(s, trail.per) * 0.08;
      while (s.acc >= every) {
        s.acc -= every;
        if (s.q.length) s.dir = s.q.shift();
        const h = s.body[0], n = [h[0] + s.dir[0], h[1] + s.dir[1]];
        if (n[0] < 0 || n[1] < 0 || n[0] >= COLS || n[1] >= ROWS) return "over";
        const eat = n[0] === s.star[0] && n[1] === s.star[1];
        const bodyToCheck = eat ? s.body : s.body.slice(0, -1);
        if (bodyToCheck.some(b => b[0] === n[0] && b[1] === n[1])) return "over";
        s.body.unshift(n);
        if (eat) { s.score++; trail.place(s); } else s.body.pop();
      }
    },
    draw(s) {
      night(0);
      ctx.fillStyle = "rgba(255,255,255,.05)";
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if ((x + y) % 2) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      const cx = c => c[0] * CELL + CELL / 2, cy = c => c[1] * CELL + CELL / 2;
      star(cx(s.star), cy(s.star), 11.5 + Math.sin(s.glow * 5) * 1.2, C.gold, s.glow);
      for (let i = s.body.length - 1; i >= 1; i--) {
        const b = s.body[i], f = 1 - i / (s.body.length + 2);
        ctx.fillStyle = "rgba(252,196,25," + (0.35 + f * 0.6).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(cx(b), cy(b), 5 + f * 5, 0, 7); ctx.fill();
      }
      const h = s.body[0];
      luni(cx(h), cy(h) + 2, 0.62, Math.atan2(s.dir[1], s.dir[0]) + Math.PI / 2 - (s.dir[1] === -1 ? 0 : 0), s.glow * 20);
    }
  };

  /* ---------- game 3: Star Catch ---------- */
  const catcher = {
    per: 6,
    reset() { return { x: W / 2, tx: W / 2, items: [], t: 0.6, score: 0, lives: 3, time: 0, hit: 0, started: false, keys: {} }; },
    tap(s, px) { s.started = true; if (px != null) s.tx = px; },
    key(s, k, up) { if (k === "ArrowLeft" || k === "ArrowRight" || k === "a" || k === "d") { s.keys[k] = !up; s.started = true; return true; } },
    step(s, dt) {
      s.time += dt; s.hit = Math.max(0, s.hit - dt);
      if (!s.started) return;
      const kv = ((s.keys.ArrowRight || s.keys.d) ? 1 : 0) - ((s.keys.ArrowLeft || s.keys.a) ? 1 : 0);
      if (kv) s.tx = s.x + kv * 60;
      s.x += (Math.max(24, Math.min(W - 24, s.tx)) - s.x) * Math.min(1, dt * 9);
      s.t -= dt;
      if (s.t <= 0) {
        const d = hard(s, catcher.per), lv = level(s, catcher.per);
        s.t = 0.8 - d * 0.48;
        const rain = Math.random() < 0.25 + d * 0.27;
        s.items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: 150 + Math.random() * 80 + d * 110, rain, r: Math.random() * 6,
          sway: lv >= 4 && !rain ? (Math.random() - 0.5) * (40 + d * 90) : 0 });
      }
      for (const it of s.items) {
        it.y += it.v * dt; if (it.sway) { it.x += it.sway * dt; if (it.x < 14 || it.x > W - 14) it.sway *= -1; }
        if (!it.gone && it.y > H - 92 && it.y < H - 44 && Math.abs(it.x - s.x) < 28) {
          it.gone = true;
          if (it.rain) { s.lives--; s.hit = 0.5; if (s.lives <= 0) return "over"; } else s.score++;
        }
      }
      s.items = s.items.filter(it => !it.gone && it.y < H + 20);
    },
    draw(s) {
      night(s.time * 20);
      ctx.fillStyle = C.sageD; ctx.fillRect(0, H - 22, W, 22);
      for (const it of s.items) {
        if (it.rain) { ctx.fillStyle = C.blue; ctx.beginPath(); ctx.moveTo(it.x, it.y - 15); ctx.quadraticCurveTo(it.x + 11, it.y + 3, it.x, it.y + 10); ctx.quadraticCurveTo(it.x - 11, it.y + 3, it.x, it.y - 15); ctx.fill(); }
        else star(it.x, it.y, 15, C.gold, it.r + s.time * 2);
      }
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < s.lives ? C.gold : "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.arc(W - 20 - i * 20, 22, 6, 0, 7); ctx.fill(); }
      if (s.hit) { ctx.fillStyle = "rgba(125,184,232," + (s.hit * 0.5).toFixed(2) + ")"; ctx.fillRect(0, 0, W, H); }
      luni(s.x, H - 64, 1.05, (s.tx - s.x) / 300, s.time * 18);
    }
  };

  const GAMES = { flight, trail, catch: catcher };

  /* ---------- shell: screen, loop, input, scores ---------- */
  const bestKey = () => "lb_game_best_" + ((window.ME && ME.username) || "").toLowerCase() + "_" + id;
  function best() { return +(localStorage.getItem(bestKey()) || 0); }
  function setScore() { $("#gameScore").textContent = String(game ? game.score : 0); $("#gameBest").textContent = t("game_best").replace("{n}", best()); }
  function size() {
    // as big as fits: the stage's width, and the screen's height minus the header
    const box = $("#gameStage");
    const w = Math.max(240, Math.min(box.parentNode.clientWidth || W, 440, (window.innerHeight - 170) * W / H));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = w + "px"; cv.style.height = (w * H / W) + "px";
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function overlay(kind) {
    const o = $("#gameOver"); o.innerHTML = "";
    if (!kind) { o.classList.add("hidden"); return; }
    o.classList.remove("hidden");
    if (kind === "ready") {
      o.appendChild(el("p", "game-how", t("game_how_" + id)));
      const st = window.GSTAT;
      if (st) {
        if (!st.on || st.plays_left <= 0) { blocked(!st.on ? "off" : "plays"); return; }
        o.appendChild(el("p", "game-plays", gameInfoLine(st)));
      }
      const b = el("button", "btn primary", t("game_start")); b.onclick = start; o.appendChild(b); b.focus();
    } else {
      const sc = game.score, prev = best(), nb = sc > prev;
      if (nb) localStorage.setItem(bestKey(), String(sc));
      o.appendChild(el("div", "game-over-n", String(sc)));
      o.appendChild(el("p", "game-over-l", nb && sc > 0 ? t("game_new_best") : t("game_best").replace("{n}", Math.max(prev, sc))));
      const b = el("button", "btn primary", t("game_again")); b.onclick = () => { game = GAMES[id].reset(); overlay("ready"); setScore(); paint(); }; o.appendChild(b); b.focus();
      setScore();
    }
  }
  let _font = "";
  function uiFont() { return _font || (_font = getComputedStyle(document.body).fontFamily || "sans-serif"); }
  function paint() {
    if (!game) return;
    GAMES[id].draw(game);
    if (!game.started) return;
    // level label, and a banner for a moment when a new level starts
    ctx.save(); ctx.font = "700 13px " + uiFont(); ctx.textBaseline = "top"; ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.fillText(t("game_level").replace("{n}", game.lvl || 1), 12, 12);
    if (game.banner > 0) {
      const a = Math.min(1, game.banner / 0.4);
      ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(14,22,38,.7)"; rrect(W / 2 - 92, 150 - 26, 184, 52, 16);
      ctx.fillStyle = C.gold; ctx.font = "800 26px " + uiFont();
      ctx.fillText(t("game_level").replace("{n}", game.lvl), W / 2, 151);
    }
    ctx.restore();
  }
  const post = (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.assign({ session: getSession() }, b || {})) }).then(r => r.json());
  let inRound = false;
  // every round costs one play and the clock runs against the teacher's daily limit;
  // the server keeps both counts, so reloading or a second tab doesn't reset them
  async function start() {
    const o = $("#gameOver"); o.querySelectorAll("button").forEach(b => b.disabled = true);
    let r = null;
    try { r = await post("/api/game/start", { game: id }); } catch (e) {}
    if (r) window.GSTAT = r;
    if (!r || !r.ok) { blocked(r ? r.error : "net"); return; }
    inRound = true;
    overlay(null); GAMES[id].tap(game); loop();
  }
  function endRound() {
    if (!inRound) return; inRound = false;
    post("/api/game/end").then(r => { if (r) window.GSTAT = r; }).catch(() => {});
  }
  function blocked(err) {
    const o = $("#gameOver"); o.innerHTML = ""; o.classList.remove("hidden");
    o.appendChild(el("p", "game-how", t(err === "off" ? "game_off" : err === "plays" ? "game_out_plays" : "trouble")));
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; endRound(); }
  function loop() {
    stop(); last = performance.now();
    const tick = now => {
      if ($("#game").classList.contains("hidden")) { stop(); return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const before = game.score, res = GAMES[id].step(game, dt);
      if (game.score !== before) {
        setScore();
        const lv = level(game, GAMES[id].per);
        if (lv > (game.lvl || 1)) { game.lvl = lv; game.banner = 1.6; }
      }
      if (game.banner > 0) game.banner -= dt;
      paint();
      if (res === "over") { stop(); overlay("over"); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function playing() { return raf && !$("#game").classList.contains("hidden"); }
  function wire() {
    cv = $("#gameCanvas"); ctx = cv.getContext("2d");
    let sx = 0, sy = 0;
    const local = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    cv.addEventListener("pointerdown", e => {
      e.preventDefault(); sx = e.clientX; sy = e.clientY;
      if (!playing()) return;
      GAMES[id].tap(game, id === "catch" ? local(e) : null);
    });
    cv.addEventListener("pointermove", e => { if (playing() && id === "catch" && (e.buttons || e.pointerType === "mouse")) game.tx = local(e); });
    cv.addEventListener("pointerup", e => {
      if (!playing() || id !== "trail") return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      trail.turn(game, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    });
    document.querySelectorAll("#gamePad [data-dir]").forEach(b => b.addEventListener("pointerdown", e => {
      e.preventDefault(); if (playing()) trail.turn(game, DIRS[b.dataset.dir]);
    }));
    document.addEventListener("keydown", e => {
      if ($("#game").classList.contains("hidden") || !game) return;
      if (!playing()) return;
      if (GAMES[id].key(game, e.key)) e.preventDefault();
    });
    document.addEventListener("keyup", e => { if (playing() && id === "catch") GAMES[id].key(game, e.key, true); });
    window.addEventListener("resize", () => { if (!$("#game").classList.contains("hidden")) { size(); paint(); } });
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing()) { stop(); overlay("ready"); } });
  }
  // one still frame of a game, for the hub's game cards (the real drawing code, so the
  // card shows exactly what the child will play)
  function preview(gid, canvas) {
    const keep = ctx, pw = canvas.clientWidth || 300, ph = canvas.clientHeight || 180, r = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = pw * r; canvas.height = ph * r;
    ctx = canvas.getContext("2d");
    const sc = pw / W; ctx.setTransform(sc * r, 0, 0, sc * r, 0, 0);
    ctx.translate(0, -(H - ph / sc) * (gid === "catch" ? 1 : 0.5));   // Star Catch: show Luni at the bottom
    let st;
    if (gid === "flight") {
      st = flight.reset(); st.started = true; st.y = 236; st.vy = -200; st.flap = 2; st.scroll = 60;
      st.gates = [{ x: 205, gy: 250, gap: 118, done: false }, { x: 345, gy: 205, gap: 118, done: false }];
    } else if (gid === "trail") {
      st = trail.reset(); st.started = true; st.glow = 0.4;
      st.body = [[9, 10], [8, 10], [7, 10], [6, 10], [5, 10], [5, 11], [4, 11], [3, 11]]; st.dir = [1, 0]; st.star = [12, 9];
    } else {
      st = catcher.reset(); st.started = true; st.x = 170; st.tx = 170; st.time = 1.3;
      st.items = [{ x: 90, y: 300, rain: false, r: 0.3 }, { x: 240, y: 280, rain: true }, { x: 165, y: 350, rain: false, r: 1 }, { x: 300, y: 330, rain: false, r: 2 }, { x: 50, y: 370, rain: true }];
    }
    GAMES[gid].draw(st);
    ctx = keep;
  }
  window.LGames = {
    preview, best: gid => +(localStorage.getItem("lb_game_best_" + ((window.ME && ME.username) || "").toLowerCase() + "_" + gid) || 0),
    async open(gid, title) {
      if (!cv) wire();
      id = gid; game = GAMES[id].reset();
      $("#gameTitle").textContent = title;
      $("#gamePad").classList.toggle("hidden", id !== "trail");
      show("game"); size(); setScore(); paint(); overlay("ready");
      await gameStatus(); if (!raf && game && !game.started) overlay("ready");
    },
    stop
  };
})();
