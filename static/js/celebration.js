/**
 * Dynamic Birthday Greeting & Celebration Choreography
 * Streams live wishes from FastAPI (/api/wish/stream with JSON fallback to /api/wish)
 * and renders subtle, editorial pastel petals & golden candle sparkles.
 */
(() => {
  const body = document.body;
  const recipient = body.dataset.recipient || "Gudiya Jii";
  const age = body.dataset.age || "23rd";
  const fallbackLines = [
    body.dataset.line1 || `Cheers to the ${age} birthday.`,
    body.dataset.line2 || `Wishing you all the very best wishes for the day ${recipient}.`,
  ];

  const lineEls = [
    document.getElementById("wish-line-0"),
    document.getElementById("wish-line-1"),
  ];
  const infinityEl = document.getElementById("infinity-accent");
  const replayBtn = document.getElementById("replay-btn");
  const celebrateBtn = document.getElementById("celebrate-btn");
  const cakeTrigger = document.getElementById("cake-trigger");
  const cakeHint = document.getElementById("cake-hint");

  let activeEventSource = null;
  let candlesLit = true;

  /* ------------------------------------------------------------------------
     1. Live Streaming Wish Renderer (SSE -> FastAPI)
     ------------------------------------------------------------------------ */

  function clearWishDisplay() {
    lineEls.forEach((el) => {
      if (el) el.innerHTML = "";
    });
    if (infinityEl) {
      infinityEl.classList.remove("is-visible");
    }
  }

  function appendWord(lineIdx, text, highlight = false) {
    const container = lineEls[lineIdx];
    if (!container) return;

    const span = document.createElement("span");
    span.className = highlight ? "wish-word wish-word--accent" : "wish-word";
    span.textContent = text;
    container.appendChild(span);
  }

  function finishWishReveal() {
    if (infinityEl) {
      infinityEl.classList.add("is-visible");
    }
    // Gentle celebratory shower once the full wish finishes streaming
    spawnCelebrationBurst(window.innerWidth * 0.5, window.innerHeight * 0.34, 28);
  }

  async function renderFallbackFromApi() {
    let lines = fallbackLines;
    try {
      const qs = new URLSearchParams({ name: recipient, age }).toString();
      const res = await fetch(`/api/wish?${qs}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.lines) && data.lines.length >= 2) {
          lines = data.lines;
        }
      }
    } catch {
      // Fall back to server-rendered dataset lines cleanly
    }

    const highlightTokens = new Set([age, ...recipient.split(/\s+/)]);
    let delay = 220;

    lines.forEach((line, lineIdx) => {
      line.split(" ").forEach((word) => {
        const clean = word.replace(/[.,!?]+$/, "");
        const isAccent = highlightTokens.has(clean);
        window.setTimeout(() => appendWord(lineIdx, word, isAccent), delay);
        delay += 105;
      });
      delay += 220;
    });

    window.setTimeout(finishWishReveal, delay + 140);
  }

  function startDynamicWishStream() {
    if (activeEventSource) {
      activeEventSource.close();
      activeEventSource = null;
    }

    clearWishDisplay();

    if (typeof window.EventSource === "undefined") {
      renderFallbackFromApi();
      return;
    }

    const qs = new URLSearchParams({ name: recipient, age }).toString();
    let receivedAnyWord = false;
    const es = new EventSource(`/api/wish/stream?${qs}`);
    activeEventSource = es;

    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "word") {
          receivedAnyWord = true;
          appendWord(payload.line, payload.text, Boolean(payload.highlight));
        } else if (payload.type === "complete") {
          es.close();
          activeEventSource = null;
          finishWishReveal();
        }
      } catch {
        // Ignore malformed frame
      }
    };

    es.onerror = () => {
      es.close();
      activeEventSource = null;
      if (!receivedAnyWord) {
        renderFallbackFromApi();
      } else {
        finishWishReveal();
      }
    };
  }

  /* ------------------------------------------------------------------------
     2. Soft Pastel Petals & Golden Sparkles Ambient Canvas
     ------------------------------------------------------------------------ */

  const canvas = document.getElementById("ambient-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let width = window.innerWidth;
  let height = window.innerHeight;

  const PETAL_COLORS = [
    "rgba(236, 168, 185, 0.72)",
    "rgba(245, 198, 210, 0.78)",
    "rgba(218, 134, 158, 0.62)",
    "rgba(244, 211, 146, 0.68)",
  ];

  const ambientParticles = [];
  const burstParticles = [];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createAmbientParticle(randomY = false) {
    const isPetal = Math.random() > 0.42;
    return {
      isPetal,
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -18,
      size: isPetal ? 4.5 + Math.random() * 5.5 : 1.5 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.42,
      vy: isPetal ? 0.36 + Math.random() * 0.48 : 0.16 + Math.random() * 0.3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      alpha: isPetal ? 0.42 + Math.random() * 0.32 : 0.32 + Math.random() * 0.38,
    };
  }

  function spawnCelebrationBurst(originX, originY, count = 42) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 5.2;
      const isStar = Math.random() > 0.62;
      burstParticles.push({
        isStar,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        gravity: 0.08 + Math.random() * 0.04,
        size: isStar ? 3.2 + Math.random() * 3.6 : 5 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.14,
        life: 1,
        decay: 0.0085 + Math.random() * 0.008,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      });
    }
  }

  function drawPetal(p, alpha) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFourPointStar(p, alpha) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.2, s, 0);
    ctx.quadraticCurveTo(s * 0.2, s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.2, -s, 0);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.2, 0, -s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animateCanvas() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Gentle floating ambient petals & golden specks
    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.swayPhase += 0.015;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.28;
      p.y += p.vy;
      p.angle += p.spin;

      if (p.y > height + 20 || p.x < -30 || p.x > width + 30) {
        ambientParticles[i] = createAmbientParticle(false);
        continue;
      }

      if (p.isPetal) {
        drawPetal(p, p.alpha);
      } else {
        drawFourPointStar(p, p.alpha);
      }
    }

    // Interactive celebration burst particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;
      p.life -= p.decay;

      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (p.isStar) {
        drawFourPointStar(p, p.life);
      } else {
        drawPetal(p, p.life * 0.92);
      }
    }

    window.requestAnimationFrame(animateCanvas);
  }

  /* ------------------------------------------------------------------------
     3. Interactive Controls (Replay, Celebrate, Cake Wish Toggle)
     ------------------------------------------------------------------------ */

  function handleCakeWish() {
    if (!cakeTrigger) return;
    const rect = cakeTrigger.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.18;

    candlesLit = !candlesLit;
    cakeTrigger.classList.toggle("candles-blown", !candlesLit);

    if (!candlesLit) {
      spawnCelebrationBurst(cx, cy, 58);
      if (cakeHint) cakeHint.textContent = "Wish made! Tap again to relight ✦";
    } else {
      spawnCelebrationBurst(cx, cy, 24);
      if (cakeHint) cakeHint.textContent = "Tap the cake to make a wish ✦";
    }
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      startDynamicWishStream();
    });
  }

  if (celebrateBtn) {
    celebrateBtn.addEventListener("click", () => {
      spawnCelebrationBurst(window.innerWidth * 0.5, window.innerHeight * 0.32, 65);
    });
  }

  if (cakeTrigger) {
    cakeTrigger.addEventListener("click", handleCakeWish);
    cakeTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCakeWish();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Initialize
     ------------------------------------------------------------------------ */

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    const ambientCount = window.innerWidth < 640 ? 12 : 20;
    for (let i = 0; i < ambientCount; i++) {
      ambientParticles.push(createAmbientParticle(true));
    }
    window.requestAnimationFrame(animateCanvas);
  }

  startDynamicWishStream();
})();
