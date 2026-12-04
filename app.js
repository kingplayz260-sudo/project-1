(() => {
  "use strict";

  const cfg = window.BIRTHDAY_CONFIG || {};

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  const stages = {
    popup: document.getElementById("stage-popup"),
    greetings: document.getElementById("stage-greetings"),
    gift: document.getElementById("stage-gift"),
  };
  const stageDots = document.querySelectorAll("[data-stage-dot]");

  const soundToggleBtn = document.getElementById("sound-toggle");
  const soundLabel = document.getElementById("sound-label");

  const btnOpenGreetings = document.getElementById("btn-open-greetings");
  const btnOpenGiftStage = document.getElementById("btn-open-gift-stage");
  const btnBackGreetings = document.getElementById("btn-back-greetings");
  const btnModalBack = document.getElementById("btn-modal-back");

  const cornerButtons = document.querySelectorAll(".corner-btn");
  const giftBoxWrap = document.getElementById("gift-box-wrap");
  const sealStatusText = document.getElementById("seal-status-text");
  const giftModal = document.getElementById("gift-reveal-modal");
  const btnCopyCode = document.getElementById("btn-copy-code");
  const copyBtnLabel = document.getElementById("copy-btn-label");
  const btnReplayConfetti = document.getElementById("btn-replay-confetti");

  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  let soundEnabled = true;
  let audioCtx = null;
  let activeStage = "popup";
  const unlockedCorners = new Set();
  let revealTimer = null;

  // --------------------------------------------------------------------------
  // HYDRATE CONTENT FROM config.js
  // --------------------------------------------------------------------------
  function hydrateContent() {
    if (cfg.pageTitle) document.title = cfg.pageTitle;

    setText("popup-eyebrow", cfg.popup?.eyebrow);
    setText("popup-heading", cfg.popup?.heading);
    setText("popup-recipient", cfg.recipientName);
    setText("popup-dob", cfg.birthdayDate);
    setText("popup-subtitle", cfg.popup?.subtitle);
    setText("popup-btn-text", cfg.popup?.buttonText);

    const popupBgWrap = document.getElementById("popup-bg-photo");
    const popupBgImg = document.getElementById("popup-bg-img");
    if (popupBgWrap && popupBgImg) {
      if (cfg.popup?.bgPhotoUrl) {
        popupBgImg.src = cfg.popup.bgPhotoUrl;
        popupBgWrap.hidden = false;
        popupBgImg.addEventListener(
          "error",
          () => {
            popupBgWrap.hidden = true;
          },
          { once: true }
        );
      } else {
        popupBgWrap.hidden = true;
      }
    }

    setText("greetings-date", cfg.birthdayDate);
    setText("greetings-hero-title", cfg.greetings?.heroTitle);
    setText("greetings-hero-lead", cfg.greetings?.heroLead);
    setText("photo-caption", cfg.photoCaption);

    const initialEl = document.getElementById("portrait-initial");
    const monogramSource = cfg.recipientNickname || cfg.recipientName;
    if (initialEl && monogramSource) {
      const cleanName = monogramSource.replace(/[^A-Za-z0-9]/g, "");
      initialEl.textContent = cleanName ? cleanName[0].toUpperCase() : "✨";
    }

    const photoEl = document.getElementById("recipient-photo");
    const fallbackEl = document.getElementById("portrait-fallback");
    if (photoEl && fallbackEl && cfg.photoUrl) {
      photoEl.src = cfg.photoUrl;
      photoEl.alt = `${cfg.recipientName || "Birthday"} portrait`;
      photoEl.hidden = false;
      fallbackEl.hidden = true;
      photoEl.addEventListener(
        "error",
        () => {
          photoEl.hidden = true;
          fallbackEl.hidden = false;
        },
        { once: true }
      );
    }

    const grid = document.getElementById("greetings-grid");
    if (grid && Array.isArray(cfg.greetings?.cards)) {
      grid.replaceChildren();
      cfg.greetings.cards.forEach((item, idx) => {
        const card = document.createElement("article");
        card.className = "glass-panel greeting-card reveal-item";
        card.style.transitionDelay = `${Math.min(idx * 90, 270)}ms`;

        const tag = document.createElement("span");
        tag.className = "greeting-card__tag";
        tag.textContent = item.tag || "";

        const title = document.createElement("h3");
        title.className = "greeting-card__title";
        title.textContent = item.title || "";

        const body = document.createElement("p");
        body.className = "greeting-card__body";
        body.textContent = item.body || "";

        card.append(tag, title, body);
        grid.appendChild(card);
      });
    }

    setText("signature-label", cfg.greetings?.signatureLabel);
    setText("signature-name", cfg.greetings?.signatureName);
    setText("scroll-teaser", cfg.greetings?.scrollTeaser);
    setText("next-stage-eyebrow", cfg.greetings?.nextStageEyebrow);
    setText("next-stage-title", cfg.greetings?.nextStageTitle);
    setText("next-stage-btn-text", cfg.greetings?.nextStageButton);

    setText("gift-stage-title", cfg.giftStage?.title);
    setText("gift-stage-instruction", cfg.giftStage?.instruction);
    document.querySelectorAll(".corner-btn__text").forEach((el) => {
      if (cfg.giftStage?.cornerButtonLabel) {
        el.textContent = cfg.giftStage.cornerButtonLabel;
      }
    });

    const gc = cfg.giftStage?.giftCard;
    if (gc) {
      setText("gift-card-badge", gc.badge);
      setText("gift-modal-title", gc.heading);
      setText("gift-brand-label", gc.brandLabel);
      setText("gift-card-type", gc.cardType);
      setText("gift-card-amount", gc.amount);
      setText("gift-card-message", gc.message);
      setText("gift-claim-code", gc.claimCode);
      setText("gift-redeem-hint", gc.redeemHint);
      setText("gift-redeem-link-text", gc.redeemLinkText);
      const redeemLink = document.getElementById("gift-redeem-link");
      if (redeemLink && gc.redeemUrl) {
        redeemLink.href = gc.redeemUrl;
      }
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  // --------------------------------------------------------------------------
  // SUBTLE WEB AUDIO CHIMES (NO EXTERNAL AUDIO FILES REQUIRED)
  // --------------------------------------------------------------------------
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, delay = 0, duration = 0.28, gainPeak = 0.06) {
    const context = ensureAudio();
    if (!context) return;

    const now = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(context.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playUnlockChime(step) {
    const scale = [523.25, 587.33, 659.25, 783.99];
    playTone(scale[Math.min(step - 1, scale.length - 1)], 0, 0.3, 0.07);
  }

  function playCelebrationChord() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      playTone(freq, idx * 0.08, 0.5, 0.075);
    });
  }

  soundToggleBtn?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundLabel.textContent = soundEnabled ? "Sound On" : "Muted";
    if (soundEnabled) playTone(659.25, 0, 0.2, 0.05);
  });

  // --------------------------------------------------------------------------
  // STAGE TRANSITIONS
  // --------------------------------------------------------------------------
  function switchStage(targetKey) {
    if (activeStage === targetKey || !stages[targetKey]) return;
    const currentEl = stages[activeStage];
    const nextEl = stages[targetKey];

    currentEl.classList.remove("stage--active");
    activeStage = targetKey;
    document.body.dataset.stage = targetKey;

    stageDots.forEach((dot) => {
      dot.classList.toggle("is-active", dot.dataset.stageDot === targetKey);
    });

    window.setTimeout(() => {
      currentEl.hidden = true;
      nextEl.hidden = false;
      window.scrollTo(0, 0);

      requestAnimationFrame(() => {
        nextEl.classList.add("stage--active");
        if (targetKey === "greetings") {
          observeRevealItems();
        }
      });
    }, 320);
  }

  btnOpenGreetings?.addEventListener("click", () => {
    playTone(587.33, 0, 0.22, 0.06);
    playTone(783.99, 0.08, 0.3, 0.06);
    burstConfetti(window.innerWidth / 2, window.innerHeight / 2, 42);
    switchStage("greetings");
  });

  btnOpenGiftStage?.addEventListener("click", () => {
    playTone(659.25, 0, 0.22, 0.06);
    playTone(880, 0.08, 0.3, 0.06);
    switchStage("gift");
  });

  function returnToGreetings() {
    if (revealTimer) {
      window.clearTimeout(revealTimer);
      revealTimer = null;
    }
    if (giftModal) giftModal.hidden = true;
    switchStage("greetings");
  }

  btnBackGreetings?.addEventListener("click", returnToGreetings);
  btnModalBack?.addEventListener("click", returnToGreetings);

  giftModal?.addEventListener("click", (event) => {
    if (event.target === giftModal) {
      giftModal.hidden = true;
    }
  });

  giftBoxWrap?.addEventListener("click", () => {
    if (unlockedCorners.size === 4 && giftModal) {
      giftModal.hidden = false;
    }
  });

  // --------------------------------------------------------------------------
  // STAGE 2: SCROLL REVEAL OBSERVER
  // --------------------------------------------------------------------------
  let revealObserver = null;

  function observeRevealItems() {
    const items = document.querySelectorAll("#stage-greetings .reveal-item");
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    items.forEach((item) => revealObserver.observe(item));
  }

  // --------------------------------------------------------------------------
  // STAGE 3: 4-CORNER GIFT UNLOCK LOGIC
  // --------------------------------------------------------------------------
  cornerButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const corner = btn.dataset.corner;
      if (!corner || unlockedCorners.has(corner)) return;

      unlockedCorners.add(corner);
      btn.classList.add("is-unlocked");
      btn.setAttribute("aria-pressed", "true");

      const beam = document.getElementById(`beam-${corner}`);
      beam?.classList.add("is-active");

      const pip = document.querySelector(`[data-pip="${corner}"]`);
      pip?.classList.add("is-lit");

      const count = unlockedCorners.size;
      giftBoxWrap?.setAttribute("data-unlocked", String(count));
      nudgeGiftBox();

      const rect = btn.getBoundingClientRect();
      burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);

      if (count < 4) {
        playUnlockChime(count);
        if (sealStatusText) {
          sealStatusText.textContent = `${count} of 4 seals unlocked`;
        }
      } else {
        if (sealStatusText) {
          sealStatusText.textContent = "4 of 4 seals unlocked — Opening your gift!";
        }
        playCelebrationChord();
        burstConfetti(window.innerWidth / 2, window.innerHeight / 2, 95);

        revealTimer = window.setTimeout(() => {
          if (giftModal) giftModal.hidden = false;
        }, 680);
      }
    });
  });

  function nudgeGiftBox() {
    if (!giftBoxWrap) return;
    giftBoxWrap.classList.remove("is-shaking");
    void giftBoxWrap.offsetWidth;
    giftBoxWrap.classList.add("is-shaking");
  }

  // Copy Amazon Claim Code
  btnCopyCode?.addEventListener("click", async () => {
    const code = document.getElementById("gift-claim-code")?.textContent?.trim() || "";
    if (!code) return;

    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(code);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const temp = document.createElement("textarea");
      temp.value = code;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(temp);
    }

    if (copied && copyBtnLabel) {
      btnCopyCode.classList.add("is-copied");
      copyBtnLabel.textContent = "Copied!";
      playTone(880, 0, 0.18, 0.05);
      window.setTimeout(() => {
        btnCopyCode.classList.remove("is-copied");
        copyBtnLabel.textContent = "Copy Code";
      }, 2200);
    }
  });

  btnReplayConfetti?.addEventListener("click", () => {
    playCelebrationChord();
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 90);
  });

  // --------------------------------------------------------------------------
  // AMBIENT SPARKLES & CONFETTI CANVAS
  // --------------------------------------------------------------------------
  const ambientMotes = [];
  const confettiPieces = [];
  const palette = ["#FFE3DC", "#F4B2A6", "#F6D5B0", "#E88F84", "#FFFFFF"];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientMotes() {
    ambientMotes.length = 0;
    const count = prefersReducedMotion ? 0 : Math.min(38, Math.floor(window.innerWidth / 34));
    for (let i = 0; i < count; i += 1) {
      ambientMotes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1 + Math.random() * 2.2,
        vy: -0.15 - Math.random() * 0.28,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.24 + Math.random() * 0.5,
        isHeart: i % 3 === 0,
        size: 6 + Math.random() * 6,
      });
    }
  }

  function drawMiniHeart(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
    ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
    ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function burstConfetti(originX, originY, amount = 45) {
    if (prefersReducedMotion || !ctx) return;
    for (let i = 0; i < amount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 6.5;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: palette[i % palette.length],
        life: 1,
      });
    }
  }

  function animateCanvas() {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const mote of ambientMotes) {
      mote.x += mote.vx;
      mote.y += mote.vy;
      if (mote.y < -10) mote.y = window.innerHeight + 10;
      if (mote.x < -10) mote.x = window.innerWidth + 10;
      if (mote.x > window.innerWidth + 10) mote.x = -10;

      ctx.globalAlpha = mote.alpha;
      if (mote.isHeart) {
        ctx.fillStyle = "#F4B2A6";
        drawMiniHeart(mote.x, mote.y, mote.size);
      } else {
        ctx.fillStyle = "#FFD8CF";
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = confettiPieces.length - 1; i >= 0; i -= 1) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.985;
      p.rot += p.vRot;
      p.life -= 0.013;

      if (p.life <= 0) {
        confettiPieces.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animateCanvas);
  }

  // --------------------------------------------------------------------------
  // BOOTSTRAP
  // --------------------------------------------------------------------------
  document.body.dataset.stage = activeStage;
  hydrateContent();
  resizeCanvas();
  initAmbientMotes();
  if (!prefersReducedMotion && ctx) {
    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    initAmbientMotes();
  });
})();
