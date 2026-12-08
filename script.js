(function () {
  "use strict";

  const config = window.SCRAPBOOK_CONFIG;
  if (!config) {
    console.error("SCRAPBOOK_CONFIG not found. Make sure content.js is loaded before script.js.");
    return;
  }

  // Apply page title from config
  if (config.meta && config.meta.pageTitle) {
    document.title = config.meta.pageTitle;
  }

  // Session audio state (music starts on first tap of the envelope)
  const audio = new Audio();
  if (config.music && config.music.src) {
    audio.src = config.music.src;
    audio.loop = true;
    audio.preload = "auto";
  }

  const musicToggleBtn = document.getElementById("music-toggle");
  let isMuted = false;
  try {
    isMuted = sessionStorage.getItem("scrapbook_muted") === "true";
  } catch (_) {
    isMuted = false;
  }

  function applyMuteUI() {
    audio.muted = isMuted;
    musicToggleBtn.classList.toggle("is-muted", isMuted);
    musicToggleBtn.setAttribute("aria-pressed", String(isMuted));
    const label = isMuted
      ? (config.music && config.music.unmuteLabel) || "Play music"
      : (config.music && config.music.muteLabel) || "Mute music";
    musicToggleBtn.setAttribute("aria-label", label);
    musicToggleBtn.title = label;
  }

  applyMuteUI();

  function startMusicSafely() {
    if (!audio.src || isMuted) return;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore if assets/music.mp3 is not added yet or blocked
      });
    }
  }

  musicToggleBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    try {
      sessionStorage.setItem("scrapbook_muted", String(isMuted));
    } catch (_) {
      // Ignore storage restrictions
    }
    applyMuteUI();
    if (!isMuted && introOpened && audio.paused) {
      startMusicSafely();
    }
  });

  // =========================================================================
  // SCENE 1: INTRO ENVELOPE
  // =========================================================================
  const introScene = document.getElementById("intro-scene");
  const envelopeBtn = document.getElementById("envelope-btn");
  const introCardTitle = document.getElementById("intro-card-title");
  const introCardSubtitle = document.getElementById("intro-card-subtitle");
  const introPrompt = document.getElementById("intro-prompt");
  const scrapbookExperience = document.getElementById("scrapbook-experience");

  introCardTitle.textContent = config.intro.cardTitle;
  introCardSubtitle.textContent = config.intro.cardSubtitle;
  introPrompt.textContent = config.intro.promptText;
  envelopeBtn.setAttribute("aria-label", config.intro.envelopeAriaLabel || config.intro.promptText);

  let introOpened = false;
  const prefersReducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Smooth 3D pointer tilt on desktop hover
  if (!prefersReducedMotionQuery.matches) {
    introScene.addEventListener("pointermove", (e) => {
      if (introOpened || e.pointerType === "touch") return;
      const rect = envelopeBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width * 0.75)));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height * 0.75)));
      envelopeBtn.classList.add("is-tilting");
      envelopeBtn.style.setProperty("--tilt-y", `${(dx * 13).toFixed(2)}deg`);
      envelopeBtn.style.setProperty("--tilt-x", `${(-dy * 10).toFixed(2)}deg`);
    });

    introScene.addEventListener("pointerleave", () => {
      if (introOpened) return;
      envelopeBtn.classList.remove("is-tilting");
      envelopeBtn.style.removeProperty("--tilt-x");
      envelopeBtn.style.removeProperty("--tilt-y");
    });
  }

  function spawnBouquetPetalBurst() {
    const burst = document.getElementById("bouquet-burst");
    if (!burst || prefersReducedMotionQuery.matches) return;
    const colors = ["#f7c5d3", "#f3a6bc", "#fffdf8", "#fbe4ea", "#e57a9b"];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      p.className = "burst-petal";
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() * 0.35 - 0.17);
      const dist = 65 + Math.random() * 85;
      p.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--by", `${Math.sin(angle) * dist - 30}px`);
      p.style.setProperty("--br", `${Math.round(Math.random() * 320 - 160)}deg`);
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${(Math.random() * 0.12).toFixed(2)}s`;
      burst.appendChild(p);
    }
  }

  envelopeBtn.addEventListener("click", () => {
    if (introOpened) return;
    introOpened = true;

    startMusicSafely();
    envelopeBtn.classList.remove("is-tilting");
    envelopeBtn.style.removeProperty("--tilt-x");
    envelopeBtn.style.removeProperty("--tilt-y");
    envelopeBtn.classList.add("is-open");
    spawnBouquetPetalBurst();

    const prefersReducedMotion = prefersReducedMotionQuery.matches;
    const transitionDelay = prefersReducedMotion ? 350 : 1050;

    window.setTimeout(() => {
      introScene.classList.add("is-leaving");
      window.setTimeout(() => {
        introScene.hidden = true;
        scrapbookExperience.hidden = false;
        requestAnimationFrame(() => {
          scrapbookExperience.classList.add("is-visible");
        });
        document.dispatchEvent(new CustomEvent("scrapbook:enter"));
      }, prefersReducedMotion ? 200 : 550);
    }, transitionDelay);
  });

  // =========================================================================
  // SHARED POLAROID & SVG HELPERS
  // =========================================================================
  const WASHI_TAPE_SVG = `
    <svg class="washi-tape" viewBox="0 0 80 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 3L76 1L73 21L2 23Z" fill="#f5c7d4" fill-opacity="0.72" stroke="#e4a9ba" stroke-opacity="0.55" stroke-width="1"/>
      <path d="M10 6L68 4" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 5"/>
    </svg>
  `.trim();

  function createPolaroidElement(photoData) {
    const figure = document.createElement("figure");
    figure.className = "polaroid";

    // Use configured rotation or a subtle deterministic fallback
    const rot =
      typeof photoData.rotation === "number"
        ? photoData.rotation
        : (Math.random() * 6 - 3).toFixed(2);
    figure.style.setProperty("--rot", `${rot}deg`);

    if (photoData.hasTape) {
      figure.insertAdjacentHTML("beforeend", WASHI_TAPE_SVG);
    }

    const frame = document.createElement("div");
    frame.className = "polaroid__frame";

    const img = document.createElement("img");
    img.className = "polaroid__img";
    img.src = photoData.src;
    img.alt = photoData.caption || "Scrapbook photo";
    img.loading = "lazy";
    frame.appendChild(img);
    figure.appendChild(frame);

    if (photoData.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "polaroid__caption";
      cap.textContent = photoData.caption;
      figure.appendChild(cap);
    }

    if (photoData.sticker) {
      const sticker = document.createElement("span");
      sticker.className = "sticker-label";
      sticker.textContent = photoData.sticker;
      figure.appendChild(sticker);
    }

    figure.dataset.photoSrc = photoData.src;
    figure.dataset.photoCaption = photoData.caption || "";
    figure.tabIndex = 0;
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", `View photo: ${photoData.caption || "Scrapbook photo"}`);

    return figure;
  }

  // =========================================================================
  // SCENE 2: RING-BINDER BOOK
  // =========================================================================
  const binderEl = document.getElementById("binder");
  const ringsEl = document.getElementById("binder-rings");
  const leftPageEl = document.getElementById("book-page-left");
  const rightPageEl = document.getElementById("book-page-right");
  const flipLeafEl = document.getElementById("book-flip-leaf");
  const flipFrontEl = flipLeafEl.querySelector(".binder__flip-face--front");
  const flipBackEl = flipLeafEl.querySelector(".binder__flip-face--back");
  const prevBtn = document.getElementById("book-prev-zone");
  const nextBtn = document.getElementById("book-next-zone");
  const indicatorEl = document.getElementById("book-page-indicator");
  const continueHintEl = document.getElementById("book-continue-hint");

  // Render 6 metal binder rings
  for (let i = 0; i < 6; i += 1) {
    const ring = document.createElement("span");
    ring.className = "binder-ring";
    ringsEl.appendChild(ring);
  }

  // Build ordered list of book pages: Page 1 (cover) + config.book.pages
  const allBookPages = [
    { type: "cover" },
    ...(config.book.pages || []).map((page) => ({ type: "content", data: page }))
  ];

  function renderBookPageInto(container, pageIndex) {
    container.innerHTML = "";
    const pageDef = allBookPages[pageIndex];

    if (!pageDef) {
      const blank = document.createElement("div");
      blank.className = "page-blank-end";
      blank.innerHTML = `<span>&#10022;</span>`;
      container.appendChild(blank);
      return;
    }

    if (pageDef.type === "cover") {
      const wrap = document.createElement("div");
      wrap.className = "page-cover";

      const ageEl = document.createElement("h1");
      ageEl.className = "page-cover__age";
      ageEl.textContent = config.book.age;

      const msgEl = document.createElement("p");
      msgEl.className = "page-cover__message";
      msgEl.textContent = config.book.coverMessage;

      wrap.appendChild(ageEl);
      wrap.appendChild(msgEl);

      if (config.book.coverPhoto) {
        wrap.appendChild(createPolaroidElement(config.book.coverPhoto));
      }

      container.appendChild(wrap);
      return;
    }

    // Standard content page (1-2 polaroids + handwritten caption)
    const { photos = [], caption = "" } = pageDef.data;
    const wrap = document.createElement("div");
    wrap.className = "page-spread-content";

    const photosWrap = document.createElement("div");
    photosWrap.className =
      "page-photos " + (photos.length > 1 ? "page-photos--double" : "page-photos--single");

    photos.slice(0, 2).forEach((photo) => {
      photosWrap.appendChild(createPolaroidElement(photo));
    });

    wrap.appendChild(photosWrap);

    if (caption) {
      const capEl = document.createElement("p");
      capEl.className = "page-caption";
      capEl.textContent = caption;
      wrap.appendChild(capEl);
    }

    container.appendChild(wrap);
  }

  const desktopMql = window.matchMedia("(min-width: 820px)");
  let currentStep = 0;
  let isFlipping = false;

  function isDesktopSpread() {
    return desktopMql.matches;
  }

  function getTotalSteps() {
    return isDesktopSpread() ? Math.ceil(allBookPages.length / 2) : allBookPages.length;
  }

  function updateBookUI() {
    const totalSteps = getTotalSteps();
    if (currentStep >= totalSteps) currentStep = totalSteps - 1;
    if (currentStep < 0) currentStep = 0;

    if (isDesktopSpread()) {
      const leftIdx = currentStep * 2;
      const rightIdx = leftIdx + 1;
      renderBookPageInto(leftPageEl, leftIdx);
      renderBookPageInto(rightPageEl, rightIdx);
      const startNum = leftIdx + 1;
      const endNum = Math.min(rightIdx + 1, allBookPages.length);
      indicatorEl.textContent =
        startNum === endNum
          ? `Page ${startNum} of ${allBookPages.length}`
          : `Pages ${startNum}–${endNum} of ${allBookPages.length}`;
    } else {
      renderBookPageInto(rightPageEl, currentStep);
      indicatorEl.textContent = `Page ${currentStep + 1} of ${allBookPages.length}`;
    }

    prevBtn.disabled = currentStep === 0;
    nextBtn.disabled = currentStep >= totalSteps - 1;

    if (config.book.continueHint && currentStep >= totalSteps - 1) {
      continueHintEl.textContent = config.book.continueHint;
      continueHintEl.hidden = false;
    } else {
      continueHintEl.hidden = true;
    }
  }

  function goToStep(direction) {
    const totalSteps = getTotalSteps();
    const targetStep = currentStep + direction;
    if (isFlipping || targetStep < 0 || targetStep >= totalSteps) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      currentStep = targetStep;
      updateBookUI();
      return;
    }

    isFlipping = true;
    const desktop = isDesktopSpread();
    const duration = desktop ? 650 : 550;

    // Populate flip leaf faces
    if (desktop) {
      if (direction > 0) {
        renderBookPageInto(flipFrontEl, currentStep * 2 + 1);
        renderBookPageInto(flipBackEl, targetStep * 2);
      } else {
        renderBookPageInto(flipFrontEl, targetStep * 2 + 1);
        renderBookPageInto(flipBackEl, currentStep * 2);
      }
    } else {
      const outIdx = direction > 0 ? currentStep : targetStep;
      renderBookPageInto(flipFrontEl, outIdx);
      flipBackEl.innerHTML = "";
    }

    flipLeafEl.classList.remove("is-flipping-next", "is-flipping-prev");
    flipLeafEl.classList.add("is-active");
    // Force reflow so animation restarts cleanly
    void flipLeafEl.offsetWidth;
    flipLeafEl.classList.add(direction > 0 ? "is-flipping-next" : "is-flipping-prev");

    if (direction > 0) {
      if (desktop) {
        // Reveal new right page underneath while leaf flips over to the left
        renderBookPageInto(rightPageEl, targetStep * 2 + 1);
      } else {
        // Reveal next page underneath as current page flips away
        renderBookPageInto(rightPageEl, targetStep);
      }
    } else if (desktop) {
      // Reveal previous left page underneath while leaf flips back to the right
      renderBookPageInto(leftPageEl, targetStep * 2);
    }

    window.setTimeout(() => {
      currentStep = targetStep;
      flipLeafEl.classList.remove("is-active", "is-flipping-next", "is-flipping-prev");
      updateBookUI();
      isFlipping = false;
    }, duration);
  }

  prevBtn.addEventListener("click", () => goToStep(-1));
  nextBtn.addEventListener("click", () => goToStep(1));

  // Keyboard arrow navigation
  document.addEventListener("keydown", (e) => {
    if (scrapbookExperience.hidden) return;
    if (e.key === "ArrowRight") {
      goToStep(1);
    } else if (e.key === "ArrowLeft") {
      goToStep(-1);
    }
  });

  // Swipe navigation on the binder
  let touchStartX = 0;
  let touchStartY = 0;

  binderEl.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  binderEl.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        goToStep(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  desktopMql.addEventListener("change", () => {
    currentStep = 0;
    updateBookUI();
  });

  // Initial render
  updateBookUI();

  // =========================================================================
  // SCENE 3: VERTICAL SCRAPBOOK SCROLL
  // =========================================================================
  const scrollHeadingEl = document.getElementById("scroll-heading");
  const scrollListEl = document.getElementById("scroll-list");
  const scrollItems = config.scrollItems || (config.scrollSection && config.scrollSection.items) || [];

  scrollHeadingEl.textContent = config.scrollSectionHeading || "";

  scrollItems.forEach((item, idx) => {
    const row = document.createElement("article");
    row.className = "scroll-item" + (idx % 2 === 1 ? " scroll-item--reverse" : "");

    const polaroidEl = createPolaroidElement(item.photo);
    polaroidEl.classList.add("reveal-on-scroll");

    const noteEl = document.createElement("div");
    noteEl.className = "scroll-item__note reveal-on-scroll";
    const pEl = document.createElement("p");
    pEl.textContent = item.paragraph;
    noteEl.appendChild(pEl);

    row.appendChild(polaroidEl);
    row.appendChild(noteEl);
    scrollListEl.appendChild(row);
  });

  const revealEls = document.querySelectorAll(".reveal-on-scroll");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  // =========================================================================
  // SCENE 4: FILM STRIP (touch + mouse drag with scroll-snap)
  // =========================================================================
  const filmHeadingEl = document.getElementById("filmstrip-heading");
  const filmTrackEl = document.getElementById("filmstrip-track");
  const filmCaptionEl = document.getElementById("filmstrip-caption");
  const filmPhotos = (config.filmStrip && config.filmStrip.photos) || [];

  filmHeadingEl.textContent = (config.filmStrip && config.filmStrip.heading) || "";
  if (filmCaptionEl) {
    const capText = (config.filmStrip && config.filmStrip.caption) || "";
    filmCaptionEl.textContent = capText;
    filmCaptionEl.hidden = !capText;
  }

  filmPhotos.forEach((item) => {
    const frame = document.createElement("figure");
    frame.className = "filmstrip__frame";
    frame.dataset.photoSrc = item.src;
    frame.dataset.photoCaption = item.caption || "";
    frame.tabIndex = 0;
    frame.setAttribute("role", "button");
    frame.setAttribute("aria-label", `View photo: ${item.caption || "Film frame"}`);

    const imgWrap = document.createElement("div");
    imgWrap.className = "filmstrip__img-wrap";
    const img = document.createElement("img");
    img.className = "filmstrip__img";
    img.src = item.src;
    img.alt = item.caption || "Film strip photo";
    img.loading = "lazy";
    imgWrap.appendChild(img);
    frame.appendChild(imgWrap);

    if (item.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "filmstrip__caption";
      cap.textContent = item.caption;
      frame.appendChild(cap);
    }

    filmTrackEl.appendChild(frame);
  });

  let isMouseDown = false;
  let dragStartX = 0;
  let dragStartScrollLeft = 0;
  let suppressFilmClick = false;

  filmTrackEl.addEventListener("mousedown", (e) => {
    isMouseDown = true;
    suppressFilmClick = false;
    dragStartX = e.pageX;
    dragStartScrollLeft = filmTrackEl.scrollLeft;
    filmTrackEl.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!isMouseDown) return;
    const dx = e.pageX - dragStartX;
    if (Math.abs(dx) > 6) {
      suppressFilmClick = true;
    }
    filmTrackEl.scrollLeft = dragStartScrollLeft - dx;
  });

  function stopFilmDrag() {
    if (!isMouseDown) return;
    isMouseDown = false;
    filmTrackEl.classList.remove("is-dragging");
    window.setTimeout(() => {
      suppressFilmClick = false;
    }, 60);
  }

  window.addEventListener("mouseup", stopFilmDrag);
  filmTrackEl.addEventListener("mouseleave", stopFilmDrag);

  // =========================================================================
  // LIGHTBOX
  // =========================================================================
  const lightboxEl = document.getElementById("lightbox");
  const lightboxBackdropEl = document.getElementById("lightbox-backdrop");
  const lightboxCloseEl = document.getElementById("lightbox-close");
  const lightboxImgEl = document.getElementById("lightbox-img");
  const lightboxCaptionEl = document.getElementById("lightbox-caption");

  function openLightbox(src, caption) {
    if (!src) return;
    lightboxImgEl.src = src;
    lightboxImgEl.alt = caption || "Scrapbook photo";
    lightboxCaptionEl.textContent = caption || "";
    lightboxCaptionEl.hidden = !caption;
    lightboxEl.hidden = false;
    document.body.classList.add("is-lightbox-open");
    lightboxCloseEl.focus();
  }

  function closeLightbox() {
    if (lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    lightboxImgEl.src = "";
    document.body.classList.remove("is-lightbox-open");
  }

  document.addEventListener("click", (e) => {
    const target = e.target.closest(".polaroid, .filmstrip__frame");
    if (!target) return;
    if (target.classList.contains("filmstrip__frame") && suppressFilmClick) return;
    openLightbox(target.dataset.photoSrc, target.dataset.photoCaption);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightboxEl.hidden) {
      closeLightbox();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      const target = document.activeElement;
      if (target && (target.classList.contains("polaroid") || target.classList.contains("filmstrip__frame"))) {
        e.preventDefault();
        openLightbox(target.dataset.photoSrc, target.dataset.photoCaption);
      }
    }
  });

  lightboxBackdropEl.addEventListener("click", closeLightbox);
  lightboxCloseEl.addEventListener("click", closeLightbox);

  // =========================================================================
  // OPEN WHEN... SECTION (3 mini envelopes before Finale)
  // =========================================================================
  const openWhenHeadingEl = document.getElementById("open-when-heading");
  const openWhenGridEl = document.getElementById("open-when-grid");
  const openWhenItems = Array.isArray(config.openWhen) ? config.openWhen : [];

  openWhenHeadingEl.textContent = config.openWhenHeading || "Open when...";

  openWhenItems.forEach((item) => {
    const wrapper = document.createElement("div");
    wrapper.className = "open-when-item";

    const btn = document.createElement("button");
    btn.className = "mini-envelope";
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", item.label || "Open note");

    btn.innerHTML = `
      <span class="mini-envelope__back"></span>
      <span class="mini-envelope__card">
        <span class="mini-envelope__card-dot">&#10022;</span>
      </span>
      <span class="mini-envelope__pocket"></span>
      <span class="mini-envelope__flap"></span>
    `;

    const labelSpan = document.createElement("span");
    labelSpan.className = "mini-envelope__label";
    labelSpan.textContent = item.label || "";
    btn.appendChild(labelSpan);

    const noteEl = document.createElement("div");
    noteEl.className = "open-when-note";
    noteEl.hidden = true;
    noteEl.textContent = item.text || "";

    btn.addEventListener("click", () => {
      const opening = !btn.classList.contains("is-open");
      btn.classList.toggle("is-open", opening);
      btn.setAttribute("aria-expanded", String(opening));
      if (opening) {
        noteEl.hidden = false;
        requestAnimationFrame(() => {
          noteEl.classList.add("is-visible");
        });
      } else {
        noteEl.classList.remove("is-visible");
        noteEl.hidden = true;
      }
    });

    wrapper.appendChild(btn);
    wrapper.appendChild(noteEl);
    openWhenGridEl.appendChild(wrapper);
  });

  // =========================================================================
  // SCENE 5: FINALE LETTER, CONFETTI & REPLAY
  // =========================================================================
  const finalePaperEl = document.getElementById("finale-paper");
  const finaleLetterEl = document.getElementById("finale-letter");
  const finaleOutroEl = document.getElementById("finale-outro");
  const finaleEndEl = document.getElementById("finale-end");
  const replayBtn = document.getElementById("replay-btn");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  const fullLetterText = config.letter || (config.finale && config.finale.letterText) || "";
  finaleEndEl.textContent = (config.finale && config.finale.endText) || "The End";
  replayBtn.textContent = (config.finale && config.finale.replayText) || "Replay";

  let finaleTriggered = false;
  let typingTimer = null;
  let confettiRaf = null;

  function showFinaleOutro() {
    finaleOutroEl.hidden = false;
    requestAnimationFrame(() => {
      finaleOutroEl.classList.add("is-visible");
    });
  }

  function launchConfetti() {
    if (!confettiCtx) return;
    const width = (confettiCanvas.width = window.innerWidth);
    const height = (confettiCanvas.height = window.innerHeight);
    const colors = ["#e57a9b", "#a8c6df", "#f7df8f", "#f6c4d3", "#9cb99e"];
    const pieces = Array.from({ length: 75 }, () => ({
      x: width * (0.2 + Math.random() * 0.6),
      y: height * 0.25 + (Math.random() * 40 - 20),
      vx: (Math.random() - 0.5) * 9,
      vy: -(Math.random() * 7 + 3),
      size: Math.random() * 6 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      alpha: 1
    }));

    function tick() {
      confettiCtx.clearRect(0, 0, width, height);
      let alive = false;

      pieces.forEach((p) => {
        p.vy += 0.18;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > height * 0.78) {
          p.alpha -= 0.03;
        }
        if (p.alpha > 0 && p.y < height + 20) {
          alive = true;
          confettiCtx.save();
          confettiCtx.globalAlpha = Math.max(0, p.alpha);
          confettiCtx.translate(p.x, p.y);
          confettiCtx.rotate(p.rot);
          confettiCtx.fillStyle = p.color;
          confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          confettiCtx.restore();
        }
      });

      if (alive) {
        confettiRaf = requestAnimationFrame(tick);
      } else {
        confettiCtx.clearRect(0, 0, width, height);
        confettiRaf = null;
      }
    }

    confettiRaf = requestAnimationFrame(tick);
  }

  function startFinale() {
    if (finaleTriggered) return;
    finaleTriggered = true;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      finaleLetterEl.textContent = fullLetterText;
      showFinaleOutro();
      return;
    }

    let charIndex = 0;
    finaleLetterEl.textContent = "";

    function typeNext() {
      if (charIndex < fullLetterText.length) {
        charIndex += 1;
        finaleLetterEl.textContent = fullLetterText.slice(0, charIndex);
        typingTimer = window.setTimeout(typeNext, 22);
      } else {
        typingTimer = null;
        launchConfetti();
        showFinaleOutro();
      }
    }

    typeNext();
  }

  let finaleObserver = null;
  if ("IntersectionObserver" in window) {
    finaleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startFinale();
            finaleObserver.unobserve(finalePaperEl);
          }
        });
      },
      { threshold: 0.25 }
    );
    finaleObserver.observe(finalePaperEl);
  } else {
    startFinale();
  }

  replayBtn.addEventListener("click", () => {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
    if (confettiCtx) {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }

    // Reset finale
    finaleTriggered = false;
    finaleLetterEl.textContent = "";
    finaleOutroEl.classList.remove("is-visible");
    finaleOutroEl.hidden = true;
    if (finaleObserver) {
      finaleObserver.observe(finalePaperEl);
    }

    // Reset book to Page 1
    currentStep = 0;
    updateBookUI();
    filmTrackEl.scrollLeft = 0;

    // Reset intro envelope
    scrapbookExperience.classList.remove("is-visible");
    scrapbookExperience.hidden = true;
    introScene.hidden = false;
    introScene.classList.remove("is-leaving");
    envelopeBtn.classList.remove("is-open");
    const burst = document.getElementById("bouquet-burst");
    if (burst) burst.innerHTML = "";
    introOpened = false;

    window.scrollTo({ top: 0, behavior: "auto" });
  });
})();
