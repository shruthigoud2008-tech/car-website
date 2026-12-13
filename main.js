/**
 * NOCTIS — Main Application
 * Handles preloading, single-rAF canvas scrollytelling, word/line reveals,
 * dismantle callouts, lineup accordion, custom headlight cursor, and film grain.
 */
(() => {
  'use strict';

  const CFG = window.NOCTIS_CONFIG;
  if (!CFG) return;

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const padNum = (n, width) => String(n).padStart(width, '0');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------
  const body = document.body;
  const preloader = document.getElementById('preloader');
  const preloaderLine = document.getElementById('preloader-line');
  const preloaderPct = document.getElementById('preloader-pct');

  const navEl = document.getElementById('site-nav');
  const grainCanvas = document.getElementById('film-grain');
  const cursorEl = document.getElementById('cursor');
  const cursorLabel = document.getElementById('cursor-label');

  const heroWrapper = document.getElementById('hero');
  const heroStage = heroWrapper.querySelector('.hero-stage');
  const heroCanvas = document.getElementById('hero-canvas');
  const heroCtx = heroCanvas.getContext('2d', { alpha: false });
  const heroProgressEl = document.getElementById('hero-progress');
  const heroChaptersEl = document.getElementById('hero-chapters');
  const heroReducedEl = document.getElementById('hero-reduced');
  const hudChapterNum = document.getElementById('hud-chapter-num');
  const hudSpeed = document.getElementById('hud-speed');
  const hudDist = document.getElementById('hud-dist');

  const statementSection = document.getElementById('statement');
  const statementEyebrow = document.getElementById('statement-eyebrow');
  const statementTextEl = document.getElementById('statement-text');

  const dismantleWrapper = document.getElementById('dismantle');
  const dismantleStage = dismantleWrapper.querySelector('.dismantle-stage');
  const dismantleCanvas = document.getElementById('dismantle-canvas');
  const dismantleCtx = dismantleCanvas.getContext('2d', { alpha: false });
  const dismantleProgressEl = document.getElementById('dismantle-progress');
  const dismantleEyebrow = document.getElementById('dismantle-eyebrow');
  const dismantleTitle = document.getElementById('dismantle-title');
  const dismantleCalloutsEl = document.getElementById('dismantle-callouts');
  const dismantleReducedEl = document.getElementById('dismantle-reduced');

  const lineupSection = document.getElementById('lineup');
  const lineupEyebrow = document.getElementById('lineup-eyebrow');
  const lineupTitle = document.getElementById('lineup-title');
  const lineupTrack = document.getElementById('lineup-track');

  const reserveBtn = document.getElementById('reserve-btn');
  const reservePanel = document.getElementById('reserve-panel');
  const reserveClose = document.getElementById('reserve-close');
  const reserveModelSelect = document.getElementById('reserve-model');
  const reserveSwatchesEl = document.getElementById('reserve-swatches');
  const reserveEmailInput = document.getElementById('reserve-email');
  const reserveStatusEl = document.getElementById('reserve-status');

  // ---------------------------------------------------------------------------
  // Apply Configurable Heights & Text Content
  // ---------------------------------------------------------------------------
  if (!reducedMotion) {
    heroWrapper.style.height = `${CFG.sections.heroHeightVh}vh`;
    dismantleWrapper.style.height = `${CFG.sections.dismantleHeightVh}vh`;
  }
  statementSection.style.minHeight = `${CFG.sections.statementHeightVh}vh`;
  lineupSection.style.minHeight = `${CFG.sections.lineupHeightVh}vh`;
  document.getElementById('reserve').style.minHeight = `${CFG.sections.reserveHeightVh}vh`;

  statementEyebrow.textContent = CFG.statement.eyebrow;
  dismantleEyebrow.textContent = CFG.dismantle.eyebrow;
  dismantleTitle.textContent = CFG.dismantle.title;
  lineupEyebrow.textContent = CFG.lineup.eyebrow;
  lineupTitle.textContent = CFG.lineup.title;

  // Build masked lines for .reveal-lines headlines
  function wrapLines(el) {
    const raw = el.textContent.trim();
    if (!raw) return;
    const lines = raw.split('\n').map(s => s.trim()).filter(Boolean);
    el.innerHTML = lines
      .map((line, i) => `<span class="line-mask"><span class="line-inner" style="--line-idx:${i}">${line}</span></span>`)
      .join('');
  }
  document.querySelectorAll('.reveal-lines').forEach(wrapLines);

  // Build Statement words
  const statementWords = CFG.statement.text.split(' ');
  statementTextEl.innerHTML = statementWords
    .map(word => `<span class="statement-word">${word}</span>`)
    .join(' ');
  const statementWordEls = Array.from(statementTextEl.querySelectorAll('.statement-word'));

  // ---------------------------------------------------------------------------
  // Build Hero Chapters
  // ---------------------------------------------------------------------------
  const heroChapterNodes = CFG.hero.chapters.map((ch, idx) => {
    const div = document.createElement('div');
    div.className = 'hero-chapter';
    const HeadingTag = ch.isMainTitle ? 'h1' : 'h2';

    let html = `<${HeadingTag} class="display hero-chapter-title"><span class="line-mask"><span class="line-inner">${ch.display}</span></span></${HeadingTag}>`;
    if (ch.subtitle) {
      html += `<p class="body-copy hero-subtitle"><span class="line-mask"><span class="line-inner">${ch.subtitle}</span></span></p>`;
    }
    if (ch.hint) {
      html += `<div class="hero-hint mono"><span class="hero-hint-line" aria-hidden="true"></span><span>${ch.hint}</span></div>`;
    }
    if (ch.specs) {
      html += `<p class="mono hero-specs">${ch.specs}</p>`;
    }
    if (ch.ctaLabel) {
      html += `<a href="${ch.ctaHref}" class="mono hero-cta" data-cursor="VIEW">${ch.ctaLabel} →</a>`;
    }

    div.innerHTML = html;
    heroChaptersEl.appendChild(div);
    return {
      cfg: ch,
      el: div,
      inners: Array.from(div.querySelectorAll('.line-inner')),
      hasCta: Boolean(ch.ctaLabel),
      index: idx
    };
  });

  // ---------------------------------------------------------------------------
  // Build Dismantle Callouts
  // ---------------------------------------------------------------------------
  const calloutSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  calloutSvg.setAttribute('class', 'callout-svg');
  calloutSvg.setAttribute('viewBox', '0 0 100 100');
  calloutSvg.setAttribute('preserveAspectRatio', 'none');
  dismantleCalloutsEl.appendChild(calloutSvg);

  const calloutNodes = CFG.dismantle.callouts.map((c) => {
    const group = document.createElement('div');
    group.className = 'callout-item';

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('class', 'callout-line');
    line.setAttribute('x1', String(c.x));
    line.setAttribute('y1', String(c.y));
    line.setAttribute('x2', String(c.labelX));
    line.setAttribute('y2', String(c.labelY));
    line.style.opacity = '0';
    line.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    calloutSvg.appendChild(line);

    const dot = document.createElement('div');
    dot.className = 'callout-dot';
    dot.style.left = `${c.x}%`;
    dot.style.top = `${c.y}%`;
    group.appendChild(dot);

    const card = document.createElement('div');
    card.className = `callout-card ${c.align === 'right' ? 'align-right' : ''}`;
    card.style.left = `${c.labelX}%`;
    card.style.top = `${c.labelY}%`;
    card.innerHTML = `
      <div class="mono callout-label">${c.label}</div>
      <div class="callout-detail">${c.detail}</div>
    `;
    group.appendChild(card);

    dismantleCalloutsEl.appendChild(group);
    return { cfg: c, group, line };
  });

  // ---------------------------------------------------------------------------
  // Build Lineup Hover Accordion & Reservation Sync
  // ---------------------------------------------------------------------------
  const activeSwatchPerModel = CFG.lineup.models.map(() => 0);
  let openSlideIdx = clamp(CFG.lineup.defaultOpenIndex || 0, 0, CFG.lineup.models.length - 1);
  let hoverTimer = null;
  const slideEls = [];
  const triggerEls = [];

  CFG.lineup.models.forEach((m, idx) => {
    const isOpen = idx === openSlideIdx;

    const slide = document.createElement('article');
    slide.className = `lineup-slide${isOpen ? ' is-open' : ''}`;
    slide.style.setProperty('--slide-idx', String(idx));
    slide.style.setProperty('--closed-pos', m.closedObjectPosition || '82% 58%');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'lineup-trigger';
    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    trigger.setAttribute('aria-label', `${m.number} ${m.name} — ${m.tagline}`);
    trigger.dataset.cursor = isOpen ? 'CONFIGURE' : 'OPEN';

    // Closed state visual
    const closedUi = document.createElement('div');
    closedUi.className = 'lineup-closed-ui';
    closedUi.innerHTML = `
      <span class="mono lineup-num">${m.number}</span>
      <span class="mono lineup-rotated-name">${m.name}</span>
    `;

    const closedImg = document.createElement('img');
    closedImg.className = 'lineup-img-closed';
    closedImg.src = m.image;
    closedImg.alt = '';
    closedImg.loading = 'lazy';
    closedImg.decoding = 'async';

    // Open state visual
    const openMedia = document.createElement('div');
    openMedia.className = 'lineup-open-media';
    const openImg = document.createElement('img');
    openImg.className = 'lineup-img-open';
    openImg.src = m.image;
    openImg.alt = m.alt;
    openImg.loading = 'lazy';
    openImg.decoding = 'async';
    openMedia.appendChild(openImg);

    const openHead = document.createElement('div');
    openHead.className = 'lineup-open-head';
    openHead.innerHTML = `
      <div class="mono lineup-open-num">${m.number} — ${m.name}</div>
      <h3 class="display lineup-model-title">${m.name}</h3>
    `;

    const openFoot = document.createElement('div');
    openFoot.className = 'lineup-open-foot';

    const taglineEl = document.createElement('p');
    taglineEl.className = 'body-copy lineup-tagline lineup-reveal-item';
    taglineEl.textContent = m.tagline;

    const specsEl = document.createElement('div');
    specsEl.className = 'lineup-specs lineup-reveal-item';
    specsEl.innerHTML = m.specs
      .map(sp => `<div><span class="mono lineup-spec-label">${sp.label}</span><span class="mono lineup-spec-val">${sp.value}</span></div>`)
      .join('');

    const actionsEl = document.createElement('div');
    actionsEl.className = 'lineup-actions lineup-reveal-item';

    const swatchRow = document.createElement('div');
    swatchRow.className = 'swatch-row';
    swatchRow.setAttribute('role', 'group');
    swatchRow.setAttribute('aria-label', `${m.name} exterior colours`);

    m.swatches.forEach((sw, swIdx) => {
      const swBtn = document.createElement('button');
      swBtn.type = 'button';
      swBtn.className = `swatch-btn${swIdx === 0 ? ' is-active' : ''}`;
      swBtn.style.backgroundColor = sw.hex;
      swBtn.setAttribute('aria-label', `${sw.name}`);
      swBtn.setAttribute('aria-pressed', swIdx === 0 ? 'true' : 'false');
      swBtn.dataset.cursor = 'VIEW';
      swBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        activeSwatchPerModel[idx] = swIdx;
        swatchRow.querySelectorAll('.swatch-btn').forEach((b, bi) => {
          b.classList.toggle('is-active', bi === swIdx);
          b.setAttribute('aria-pressed', bi === swIdx ? 'true' : 'false');
        });
      });
      swatchRow.appendChild(swBtn);
    });

    const configureLink = document.createElement('a');
    configureLink.href = '#reserve';
    configureLink.className = 'mono configure-link';
    configureLink.textContent = 'Configure →';
    configureLink.dataset.cursor = 'CONFIGURE';
    configureLink.addEventListener('click', () => {
      openReservePanel(idx, activeSwatchPerModel[idx]);
    });

    actionsEl.appendChild(swatchRow);
    actionsEl.appendChild(configureLink);

    openFoot.appendChild(taglineEl);
    openFoot.appendChild(specsEl);
    openFoot.appendChild(actionsEl);

    slide.appendChild(closedImg);
    slide.appendChild(openMedia);
    slide.appendChild(closedUi);
    slide.appendChild(openHead);
    slide.appendChild(trigger);
    slide.appendChild(openFoot);

    // Interactions: hover (debounced 80ms), click/tap, focus, arrow keys
    slide.addEventListener('mouseenter', () => {
      if (window.innerWidth < CFG.motion.mobileBreakpoint) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => setOpenSlide(idx), CFG.motion.lineupHoverDebounceMs);
    });

    slide.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
    });

    trigger.addEventListener('click', () => {
      if (openSlideIdx === idx && window.innerWidth >= CFG.motion.mobileBreakpoint) {
        openReservePanel(idx, activeSwatchPerModel[idx]);
        document.getElementById('reserve').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }
      setOpenSlide(idx);
    });

    trigger.addEventListener('focus', () => {
      setOpenSlide(idx);
    });

    trigger.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % CFG.lineup.models.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + CFG.lineup.models.length) % CFG.lineup.models.length;
      if (next !== null) {
        e.preventDefault();
        setOpenSlide(next);
        triggerEls[next].focus();
      }
    });

    lineupTrack.appendChild(slide);
    slideEls.push(slide);
    triggerEls.push(trigger);
  });

  function setOpenSlide(nextIdx) {
    if (nextIdx === openSlideIdx) return;
    openSlideIdx = nextIdx;
    slideEls.forEach((s, i) => {
      const open = i === openSlideIdx;
      s.classList.toggle('is-open', open);
      triggerEls[i].setAttribute('aria-expanded', open ? 'true' : 'false');
      triggerEls[i].dataset.cursor = open ? 'CONFIGURE' : 'OPEN';
    });
  }

  // Footer quick model links open corresponding slide
  document.querySelectorAll('[data-model-jump]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.modelJump);
      if (!Number.isNaN(idx)) setOpenSlide(idx);
    });
  });

  // ---------------------------------------------------------------------------
  // Reservation Panel
  // ---------------------------------------------------------------------------
  let reserveFinishIdx = 0;
  CFG.lineup.models.forEach((m, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${m.number} — NOCTIS ${m.name}`;
    reserveModelSelect.appendChild(opt);
  });

  function renderReserveSwatches(modelIdx, finishIdx) {
    const model = CFG.lineup.models[modelIdx] || CFG.lineup.models[0];
    reserveFinishIdx = clamp(finishIdx, 0, model.swatches.length - 1);
    reserveSwatchesEl.innerHTML = '';
    model.swatches.forEach((sw, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${i === reserveFinishIdx ? ' is-active' : ''}`;
      btn.style.backgroundColor = sw.hex;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === reserveFinishIdx ? 'true' : 'false');
      btn.setAttribute('aria-label', sw.name);
      btn.dataset.cursor = 'VIEW';
      btn.addEventListener('click', () => renderReserveSwatches(modelIdx, i));
      reserveSwatchesEl.appendChild(btn);
    });
  }

  function openReservePanel(modelIdx = openSlideIdx, finishIdx = 0) {
    reservePanel.hidden = false;
    reserveBtn.setAttribute('aria-expanded', 'true');
    reserveModelSelect.value = String(modelIdx);
    renderReserveSwatches(modelIdx, finishIdx);
    reserveStatusEl.textContent = '';
  }

  reserveBtn.addEventListener('click', () => {
    if (reservePanel.hidden) {
      openReservePanel(openSlideIdx, activeSwatchPerModel[openSlideIdx]);
    } else {
      reservePanel.hidden = true;
      reserveBtn.setAttribute('aria-expanded', 'false');
    }
  });

  reserveClose.addEventListener('click', () => {
    reservePanel.hidden = true;
    reserveBtn.setAttribute('aria-expanded', 'false');
  });

  reserveModelSelect.addEventListener('change', () => {
    renderReserveSwatches(Number(reserveModelSelect.value), 0);
  });

  reservePanel.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = reserveEmailInput.value.trim();
    if (!email || !email.includes('@')) {
      reserveStatusEl.textContent = 'ENTER A VALID CONTACT ADDRESS.';
      reserveEmailInput.focus();
      return;
    }
    const model = CFG.lineup.models[Number(reserveModelSelect.value)];
    const finish = model.swatches[reserveFinishIdx];
    reserveStatusEl.textContent = `REQUEST LOGGED — NOCTIS ${model.name} (${finish.name.toUpperCase()}).`;
  });

  // ---------------------------------------------------------------------------
  // Intersection Observers (Line Reveals & Lineup Entrance)
  // ---------------------------------------------------------------------------
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  document.querySelectorAll('.reveal-lines').forEach((el) => revealObserver.observe(el));

  const lineupObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        lineupSection.classList.add('is-in-view');
        lineupObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  lineupObserver.observe(lineupSection);

  // ---------------------------------------------------------------------------
  // Nav Show/Hide on Scroll Direction
  // ---------------------------------------------------------------------------
  let lastScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 90 && y > lastScrollY + 4) {
      navEl.classList.add('is-hidden');
    } else if (y < lastScrollY - 4 || y <= 90) {
      navEl.classList.remove('is-hidden');
    }
    lastScrollY = y;
  }, { passive: true });

  // ---------------------------------------------------------------------------
  // Reduced Motion Mode (Static Frames, No Pinning)
  // ---------------------------------------------------------------------------
  function buildSequenceUrl(seqCfg, frameIdx, isMobile) {
    const base = isMobile ? seqCfg.mobileBase : seqCfg.desktopBase;
    return `${base}${padNum(frameIdx + 1, seqCfg.pad)}${seqCfg.ext}`;
  }

  if (reducedMotion) {
    const isMobile = window.innerWidth < CFG.motion.mobileBreakpoint;

    // Hero static chapter cards at 0%, 35%, 65%, 100%
    heroReducedEl.hidden = false;
    CFG.hero.chapters.forEach((ch, idx) => {
      const prog = CFG.motion.reducedMotionHeroProgress[idx] ?? 0;
      const frameIdx = Math.round(prog * (CFG.sequences.hero.count - 1));
      const card = document.createElement('article');
      card.className = 'reduced-card';
      card.innerHTML = `
        <img src="${buildSequenceUrl(CFG.sequences.hero, frameIdx, isMobile)}" alt="NOCTIS GT-E ${ch.display}" loading="${idx === 0 ? 'eager' : 'lazy'}">
        <div class="reduced-card-body">
          <span class="mono" style="color: var(--fog)">${ch.id} / 04</span>
          <h2 class="display" style="font-size: clamp(28px, 4vw, 48px)">${ch.display}</h2>
          ${ch.subtitle ? `<p class="body-copy">${ch.subtitle}</p>` : ''}
          ${ch.specs ? `<p class="mono" style="color: var(--xenon)">${ch.specs}</p>` : ''}
        </div>
      `;
      heroReducedEl.appendChild(card);
    });

    // Dismantle static first + last frames
    dismantleReducedEl.hidden = false;
    [0, CFG.sequences.dismantle.count - 1].forEach((frameIdx, i) => {
      const card = document.createElement('article');
      card.className = 'reduced-card';
      const detailHtml = i === 1
        ? CFG.dismantle.callouts.map(c => `<div class="mono" style="color:var(--xenon)">${c.label} — <span style="color:var(--bone)">${c.detail}</span></div>`).join('')
        : '<p class="body-copy">Assembled carbon composite architecture.</p>';
      card.innerHTML = `
        <img src="${buildSequenceUrl(CFG.sequences.dismantle, frameIdx, isMobile)}" alt="NOCTIS GT-E architecture frame ${i === 0 ? 'assembled' : 'exploded'}">
        <div class="reduced-card-body">${detailHtml}</div>
      `;
      dismantleReducedEl.appendChild(card);
    });

    preloaderLine.style.transform = 'scaleX(1)';
    preloaderPct.textContent = '100';
    preloader.classList.add('is-done');
    body.classList.remove('is-loading');
    return;
  }

  // ---------------------------------------------------------------------------
  // Preloader & Sequential Frame Loader (Hero 1-40 -> Hero Rest -> Dismantle)
  // ---------------------------------------------------------------------------
  body.classList.add('is-loading');
  let activeMobile = window.innerWidth < CFG.motion.mobileBreakpoint;

  function createSeqState(seqCfg, canvas, ctx, wrapper) {
    return {
      cfg: seqCfg,
      canvas,
      ctx,
      wrapper,
      frames: new Array(seqCfg.count).fill(null),
      loaded: new Array(seqCfg.count).fill(false),
      target: 0,
      current: 0,
      lastDrawn: -1,
      dirty: true,
      lastDrawRect: { x: 0, y: 0, w: 0, h: 0 },
      isPortrait: false
    };
  }

  const heroState = createSeqState(CFG.sequences.hero, heroCanvas, heroCtx, heroWrapper);
  const dismantleState = createSeqState(CFG.sequences.dismantle, dismantleCanvas, dismantleCtx, dismantleWrapper);

  function loadSingleFrame(seqState, idx, mobileFlag) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = buildSequenceUrl(seqState.cfg, idx, mobileFlag);

      const finish = () => {
        seqState.frames[idx] = img;
        seqState.loaded[idx] = true;
        // Redraw if this frame is near what is currently displayed
        if (Math.abs(Math.round(seqState.current) - idx) <= 2 || seqState.lastDrawn === -1) {
          seqState.dirty = true;
        }
        resolve();
      };

      img.addEventListener('load', () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finish).catch(finish);
        } else {
          finish();
        }
      }, { once: true });

      img.addEventListener('error', () => resolve(), { once: true });
    });
  }

  async function loadRangeInBatches(seqState, start, end, mobileFlag, concurrency, onEach) {
    let cursor = start;
    const workers = Array.from({ length: concurrency }, async () => {
      while (cursor < end) {
        const idx = cursor++;
        await loadSingleFrame(seqState, idx, mobileFlag);
        if (onEach) onEach(idx);
      }
    });
    await Promise.all(workers);
  }

  let loaderToken = 0;
  async function startSequenceLoading(isInitialPreload) {
    const token = ++loaderToken;
    const mobileFlag = activeMobile;

    heroState.frames.fill(null);
    heroState.loaded.fill(false);
    heroState.dirty = true;
    dismantleState.frames.fill(null);
    dismantleState.loaded.fill(false);
    dismantleState.dirty = true;

    const initialCount = Math.min(CFG.sequences.hero.preloadInitial, CFG.sequences.hero.count);
    let initialLoaded = 0;

    // 1. Load hero frames 1..40 first
    await loadRangeInBatches(heroState, 0, initialCount, mobileFlag, 6, () => {
      if (token !== loaderToken || !isInitialPreload) return;
      initialLoaded++;
      const pct = clamp(initialLoaded / initialCount, 0, 1);
      preloaderLine.style.transform = `scaleX(${pct})`;
      preloaderPct.textContent = padNum(Math.round(pct * 100), 3);
    });

    if (token !== loaderToken) return;

    if (isInitialPreload) {
      preloaderLine.style.transform = 'scaleX(1)';
      preloaderPct.textContent = '100';
      preloader.classList.add('is-exiting');
      await new Promise(r => setTimeout(r, 180));
      preloader.classList.add('is-done');
      body.classList.remove('is-loading');
    }

    // 2. Continue loading remaining hero frames in order
    if (initialCount < CFG.sequences.hero.count) {
      await loadRangeInBatches(heroState, initialCount, CFG.sequences.hero.count, mobileFlag, 6);
    }
    if (token !== loaderToken) return;

    // 3. Load dismantle frames in order
    await loadRangeInBatches(dismantleState, 0, CFG.sequences.dismantle.count, mobileFlag, 6);
  }

  startSequenceLoading(true);

  // ---------------------------------------------------------------------------
  // Canvas Resize & Cover / Portrait-Contain Rendering
  // ---------------------------------------------------------------------------
  function resizeSequenceCanvas(seqState, stageEl) {
    const dpr = Math.min(window.devicePixelRatio || 1, CFG.motion.maxDpr);
    const cssW = stageEl.clientWidth || window.innerWidth;
    const cssH = stageEl.clientHeight || window.innerHeight;
    seqState.canvas.width = Math.round(cssW * dpr);
    seqState.canvas.height = Math.round(cssH * dpr);
    seqState.isPortrait = cssH > cssW;
    stageEl.classList.toggle('is-portrait', seqState.isPortrait);
    seqState.dirty = true;
  }

  function resizeAll() {
    resizeSequenceCanvas(heroState, heroStage);
    resizeSequenceCanvas(dismantleState, dismantleStage);
    const nowMobile = window.innerWidth < CFG.motion.mobileBreakpoint;
    if (nowMobile !== activeMobile) {
      activeMobile = nowMobile;
      startSequenceLoading(false);
    }
  }

  window.addEventListener('resize', resizeAll, { passive: true });
  resizeAll();

  function getNearestLoadedImage(seqState, targetIdx) {
    if (seqState.loaded[targetIdx]) return seqState.frames[targetIdx];
    const maxOffset = seqState.frames.length;
    for (let offset = 1; offset < maxOffset; offset++) {
      const right = targetIdx + offset;
      if (right < maxOffset && seqState.loaded[right]) return seqState.frames[right];
      const left = targetIdx - offset;
      if (left >= 0 && seqState.loaded[left]) return seqState.frames[left];
    }
    return null;
  }

  function drawSequenceFrame(seqState, frameIdx) {
    const img = getNearestLoadedImage(seqState, frameIdx);
    const { canvas, ctx } = seqState;
    const cw = canvas.width;
    const ch = canvas.height;

    ctx.fillStyle = '#07080A';
    ctx.fillRect(0, 0, cw, ch);

    if (!img || !img.naturalWidth) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const imgAspect = iw / ih;
    const canvasAspect = cw / ch;

    let dw, dh, dx, dy;
    if (cw >= ch) {
      // Landscape: cover-fit
      if (canvasAspect > imgAspect) {
        dw = cw;
        dh = cw / imgAspect;
      } else {
        dh = ch;
        dw = ch * imgAspect;
      }
    } else {
      // Portrait: contain-fit, vertically centered on --asphalt
      if (canvasAspect > imgAspect) {
        dh = ch;
        dw = ch * imgAspect;
      } else {
        dw = cw;
        dh = cw / imgAspect;
      }
    }

    dx = (cw - dw) * 0.5;
    dy = (ch - dh) * 0.5;

    ctx.drawImage(img, dx, dy, dw, dh);

    // Store CSS-pixel image rect for callout alignment
    const dpr = Math.min(window.devicePixelRatio || 1, CFG.motion.maxDpr);
    seqState.lastDrawRect = {
      x: dx / dpr,
      y: dy / dpr,
      w: dw / dpr,
      h: dh / dpr
    };
  }

  function syncDismantleCalloutBox() {
    const r = dismantleState.lastDrawRect;
    if (!r.w || !r.h) return;
    dismantleCalloutsEl.style.left = `${r.x}px`;
    dismantleCalloutsEl.style.top = `${r.y}px`;
    dismantleCalloutsEl.style.width = `${r.w}px`;
    dismantleCalloutsEl.style.height = `${r.h}px`;
  }

  // ---------------------------------------------------------------------------
  // Film Grain Tile (8fps random shift)
  // ---------------------------------------------------------------------------
  const grainTile = document.createElement('canvas');
  grainTile.width = 128;
  grainTile.height = 128;
  const gtCtx = grainTile.getContext('2d');
  const gtData = gtCtx.createImageData(128, 128);
  for (let i = 0; i < gtData.data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    gtData.data[i] = v;
    gtData.data[i + 1] = v;
    gtData.data[i + 2] = v;
    gtData.data[i + 3] = 255;
  }
  gtCtx.putImageData(gtData, 0, 0);

  const grainCtx = grainCanvas.getContext('2d');
  function paintGrainCanvas() {
    const w = window.innerWidth + 128;
    const h = window.innerHeight + 128;
    if (grainCanvas.width !== w || grainCanvas.height !== h) {
      grainCanvas.width = w;
      grainCanvas.height = h;
    }
    const pattern = grainCtx.createPattern(grainTile, 'repeat');
    if (pattern) {
      grainCtx.fillStyle = pattern;
      grainCtx.fillRect(0, 0, w, h);
    }
  }
  paintGrainCanvas();
  window.addEventListener('resize', paintGrainCanvas, { passive: true });

  // ---------------------------------------------------------------------------
  // Custom Headlight Cursor (Desktop fine pointer only)
  // ---------------------------------------------------------------------------
  const cursorState = {
    enabled: finePointer,
    targetX: -100,
    targetY: -100,
    x: -100,
    y: -100,
    visible: false,
    pressTimer: null
  };

  if (cursorState.enabled) {
    body.classList.add('has-custom-cursor');

    window.addEventListener('mousemove', (e) => {
      cursorState.targetX = e.clientX;
      cursorState.targetY = e.clientY;
      if (!cursorState.visible) {
        cursorState.x = e.clientX;
        cursorState.y = e.clientY;
        cursorState.visible = true;
        cursorEl.classList.add('is-visible');
      }

      const target = e.target.closest('a, button, select, input, [data-cursor]');
      if (target) {
        cursorEl.classList.add('is-bar');
        cursorLabel.textContent = target.dataset.cursor || (target.tagName === 'A' ? 'VIEW' : 'MENU');
      } else {
        cursorEl.classList.remove('is-bar');
        cursorLabel.textContent = '';
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorState.visible = false;
      cursorEl.classList.remove('is-visible');
    });

    window.addEventListener('mousedown', () => {
      cursorEl.classList.add('is-pressed');
      clearTimeout(cursorState.pressTimer);
      cursorState.pressTimer = setTimeout(() => {
        cursorEl.classList.remove('is-pressed');
      }, CFG.motion.cursorClickFlashMs);
    });
  }

  // ---------------------------------------------------------------------------
  // Scroll Progress Helpers
  // ---------------------------------------------------------------------------
  function getStickyProgress(wrapper) {
    const total = wrapper.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-wrapper.getBoundingClientRect().top / total, 0, 1);
  }

  function updateHeroUI(progress) {
    heroProgressEl.style.transform = `scaleX(${progress})`;

    // Last 5% fades canvas smoothly to solid black
    const fadeStart = CFG.hero.canvasFadeStart;
    if (progress > fadeStart) {
      const fadeProgress = clamp((progress - fadeStart) / (1 - fadeStart), 0, 1);
      heroCanvas.style.opacity = String(1 - fadeProgress);
    } else {
      heroCanvas.style.opacity = '1';
    }

    // Left-edge HUD telemetry
    const speed = Math.round(progress * CFG.hero.hud.speedMaxKmh);
    const dist = (progress * CFG.hero.hud.distanceMaxKm).toFixed(1);
    hudSpeed.textContent = padNum(speed, 3);
    hudDist.textContent = dist;

    let activeChapter = '01';
    heroChapterNodes.forEach((node) => {
      const { start, end, fadeOutEnd, id } = node.cfg;
      let opacity = 0;
      let lineY = 105;

      if (progress >= start && progress <= fadeOutEnd) {
        activeChapter = id;
        const enterSpan = Math.max(0.03, (end - start) * 0.35);
        const enterT = start === 0 && progress < 0.04 ? 1 : clamp((progress - start) / enterSpan, 0, 1);
        const exitT = progress > end && fadeOutEnd > end
          ? 1 - clamp((progress - end) / (fadeOutEnd - end), 0, 1)
          : 1;
        opacity = enterT * exitT;
        lineY = (1 - enterT) * 105;
      }

      node.el.style.opacity = opacity.toFixed(3);
      node.el.classList.toggle('is-interactive', node.hasCta && opacity > 0.35);
      node.inners.forEach((inner, i) => {
        const staggeredY = clamp(lineY + i * 12 * (lineY > 0 ? 1 : 0), 0, 105);
        inner.style.transition = 'none';
        inner.style.transform = `translate3d(0, ${staggeredY}%, 0)`;
      });
    });

    hudChapterNum.textContent = activeChapter;
  }

  function updateStatementUI() {
    const rect = statementSection.getBoundingClientRect();
    const vh = window.innerHeight;
    // Word reveal runs while section enters mid-screen through leaving upper-third
    const startY = vh * 0.85;
    const endY = -rect.height * 0.15;
    const p = clamp((startY - rect.top) / (startY - endY), 0, 1);

    const totalWords = statementWordEls.length;
    for (let i = 0; i < totalWords; i++) {
      const wStart = (i / totalWords) * 0.85;
      const wSpan = 0.22;
      const wp = clamp((p - wStart) / wSpan, 0, 1);
      statementWordEls[i].style.opacity = (0.15 + wp * 0.85).toFixed(3);
    }
  }

  function updateDismantleUI(progress) {
    dismantleProgressEl.style.transform = `scaleX(${progress})`;

    const revealStart = CFG.dismantle.calloutRevealStart;
    const step = CFG.dismantle.calloutRevealStep;
    calloutNodes.forEach((node, idx) => {
      const shown = progress >= revealStart + idx * step;
      node.group.classList.toggle('is-shown', shown);
      node.line.style.opacity = shown ? '1' : '0';
    });
  }

  // ---------------------------------------------------------------------------
  // Single requestAnimationFrame Loop
  // ---------------------------------------------------------------------------
  let lastGrainMs = 0;
  const grainIntervalMs = 1000 / CFG.motion.grainFps;

  function tick(now) {
    // 1. Hero scrollytelling
    const heroP = getStickyProgress(heroWrapper);
    heroState.target = Math.round(heroP * (heroState.cfg.count - 1));
    heroState.current += (heroState.target - heroState.current) * CFG.motion.frameLerp;
    const heroFrame = Math.round(heroState.current);
    if (heroFrame !== heroState.lastDrawn || heroState.dirty) {
      drawSequenceFrame(heroState, heroFrame);
      heroState.lastDrawn = heroFrame;
      heroState.dirty = false;
    }
    updateHeroUI(heroP);

    // 2. Statement word-by-word scroll progress
    updateStatementUI();

    // 3. Dismantle scrollytelling
    const dismantleP = getStickyProgress(dismantleWrapper);
    dismantleState.target = Math.round(dismantleP * (dismantleState.cfg.count - 1));
    dismantleState.current += (dismantleState.target - dismantleState.current) * CFG.motion.frameLerp;
    const dismantleFrame = Math.round(dismantleState.current);
    if (dismantleFrame !== dismantleState.lastDrawn || dismantleState.dirty) {
      drawSequenceFrame(dismantleState, dismantleFrame);
      syncDismantleCalloutBox();
      dismantleState.lastDrawn = dismantleFrame;
      dismantleState.dirty = false;
    }
    updateDismantleUI(dismantleP);

    // 4. Custom headlight cursor lerp
    if (cursorState.enabled && cursorState.visible) {
      cursorState.x += (cursorState.targetX - cursorState.x) * CFG.motion.cursorLerp;
      cursorState.y += (cursorState.targetY - cursorState.y) * CFG.motion.cursorLerp;
      cursorEl.style.transform = `translate3d(${cursorState.x}px, ${cursorState.y}px, 0)`;
    }

    // 5. Film grain shift (~8fps)
    if (now - lastGrainMs >= grainIntervalMs) {
      lastGrainMs = now;
      const gx = ((Math.random() - 0.5) * 64) | 0;
      const gy = ((Math.random() - 0.5) * 64) | 0;
      grainCanvas.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
