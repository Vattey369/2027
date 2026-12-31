(() => {
  const cfg = window.SURPRISE_CONFIG || {};

  // Populate customizable text from config.js
  function applyConfig() {
    document.title = `For ${cfg.recipientName || 'My Love'} ✨ Happy ${cfg.nextYear || '2027'}`;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el && text !== undefined) el.textContent = text;
    };

    setText('cover-badge', cfg.dateBadge);
    setText('cover-name', cfg.recipientName);
    setText('cover-subtitle', cfg.coverSubtitle);
    setText('brand-pill', `${cfg.currentYear || '2026'} → ${cfg.nextYear || '2027'}`);

    setText('hero-eyebrow', cfg.heroEyebrow);
    setText('hero-title-prefix', cfg.heroTitlePrefix);
    setText('hero-name', cfg.recipientName);
    setText('hero-subtitle', cfg.heroSubtitle);

    if (cfg.personA) setText('person-a-label', cfg.personA.label);
    if (cfg.personB) setText('person-b-label', cfg.personB.label);

    setText('letter-tag', cfg.letterTag);
    setText('letter-greeting', cfg.letterGreeting);
    setText('letter-signature', cfg.signature);
    setText('letter-signature-sub', cfg.signatureSub);

    const letterBody = document.getElementById('letter-body');
    if (letterBody) {
      letterBody.innerHTML = '';
      (cfg.letterParagraphs || []).forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        letterBody.appendChild(p);
      });
      if (cfg.letterQuote) {
        const q = document.createElement('p');
        q.className = 'prayer-quote';
        q.textContent = cfg.letterQuote;
        letterBody.appendChild(q);
      }
    }

    // Movie section
    const moviesSection = document.getElementById('movies-section');
    if (cfg.movieSection && cfg.movieSection.enabled) {
      setText('movie-eyebrow', cfg.movieSection.eyebrow);
      setText('movie-heading', cfg.movieSection.heading);
      setText('movie-subheading', cfg.movieSection.subheading);
      setText('movie-badge', cfg.movieSection.badge);
      setText('movie-title', cfg.movieSection.title);
      setText('movie-note', cfg.movieSection.note);
      setText('movie-tag', cfg.movieSection.tag);

      const movieLink = document.getElementById('movie-link');
      if (movieLink) {
        if (cfg.movieSection.linkUrl) {
          movieLink.href = cfg.movieSection.linkUrl;
          movieLink.textContent = cfg.movieSection.linkLabel || 'Learn More ↗';
        } else {
          movieLink.style.display = 'none';
        }
      }
    } else if (moviesSection) {
      moviesSection.style.display = 'none';
    }

    // Song section
    const songSection = document.getElementById('song-section');
    if (cfg.songSection && cfg.songSection.enabled && cfg.songSection.youtubeVideoId) {
      setText('song-badge', cfg.songSection.badge);
      setText('song-title', cfg.songSection.title);
      setText('song-artist', cfg.songSection.artist);
      setText('song-note', cfg.songSection.note);

      const videoId = cfg.songSection.youtubeVideoId;
      const songBtn = document.getElementById('song-link-btn');
      if (songBtn) {
        songBtn.href = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
      }
    } else if (songSection) {
      songSection.style.display = 'none';
    }

    // Dreams section
    setText('dreams-eyebrow', cfg.dreamsEyebrow);
    setText('dreams-heading', cfg.dreamsHeading);
    setText('dreams-subheading', cfg.dreamsSubheading);

    const dreamsGrid = document.getElementById('dreams-grid');
    if (dreamsGrid) {
      dreamsGrid.innerHTML = '';
      (cfg.dreams || []).forEach((item) => {
        const btn = document.createElement('button');
        btn.className = 'dream-card glass-panel';
        btn.dataset.wish = item.title;

        const icon = document.createElement('div');
        icon.className = 'dream-icon';
        icon.textContent = item.icon || '✨';

        const h3 = document.createElement('h3');
        h3.textContent = item.title;

        const p = document.createElement('p');
        p.textContent = item.text;

        btn.append(icon, h3, p);
        dreamsGrid.appendChild(btn);
      });
    }

    // Finale
    setText('finale-heading', cfg.finaleHeading);
    setText('finale-text', cfg.finaleText);
    setText('finale-btn-label', cfg.finaleButton);
  }

  applyConfig();

  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');

  const coverOverlay = document.getElementById('cover-overlay');
  const openBtn = document.getElementById('open-surprise-btn');
  const mainContent = document.getElementById('main-content');
  const burstBtn = document.getElementById('firework-burst-btn');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const grandFinaleBtn = document.getElementById('grand-finale-btn');
  const wishToast = document.getElementById('wish-toast');

  const personATimeEl = document.getElementById('person-a-time');
  const personADateEl = document.getElementById('person-a-date');
  const personBTimeEl = document.getElementById('person-b-time');
  const personBDateEl = document.getElementById('person-b-date');
  const countdownBannerEl = document.getElementById('countdown-banner');

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let soundEnabled = true;
  let audioCtx = null;

  const stars = [];
  const rockets = [];
  const particles = [];

  const PALETTES = [
    ['#fde6b1', '#f7cf78', '#fff7e0'],
    ['#ff9ec4', '#ff7eb3', '#ffd6e7'],
    ['#a78bfa', '#c4b5fd', '#f5d0fe'],
    ['#67e8f9', '#a5f3fc', '#fde68a'],
  ];

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(140, Math.floor((width * height) / 9000));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.02 + 0.005,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function initAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playSparkleChime(pitchBoost = 0) {
    if (!soundEnabled || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      const baseFreq = notes[Math.floor(Math.random() * notes.length)] + pitchBoost;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.22);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch {
      // Ignore audio errors
    }
  }

  function launchRocket(targetX, targetY, isHeart = false) {
    const startX = width * (0.2 + Math.random() * 0.6);
    const startY = height + 10;
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const tx = targetX ?? width * (0.15 + Math.random() * 0.7);
    const ty = targetY ?? height * (0.12 + Math.random() * 0.42);
    const frames = 34 + Math.random() * 14;

    rockets.push({
      x: startX,
      y: startY,
      vx: (tx - startX) / frames,
      vy: (ty - startY) / frames,
      targetY: ty,
      palette,
      isHeart,
      trail: [],
    });
  }

  function explode(x, y, palette, isHeart) {
    playSparkleChime(isHeart ? 120 : 0);

    if (isHeart) {
      const count = 64;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const scale = 0.24 + Math.random() * 0.05;
        particles.push({
          x,
          y,
          vx: hx * scale,
          vy: hy * scale,
          color: i % 2 === 0 ? '#ff7eb3' : '#fde6b1',
          alpha: 1,
          decay: 0.012 + Math.random() * 0.006,
          size: 2.3,
          gravity: 0.035,
        });
      }
      return;
    }

    const count = 58 + Math.floor(Math.random() * 28);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5.2 + 1.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.013 + Math.random() * 0.01,
        size: Math.random() * 2.2 + 1.1,
        gravity: 0.055,
      });
    }
  }

  function celebrateBurst(count = 5, includeHeart = true) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const isHeart = includeHeart && i === Math.floor(count / 2);
        launchRocket(
          width * (0.15 + Math.random() * 0.7),
          height * (0.14 + Math.random() * 0.36),
          isHeart
        );
      }, i * 190);
    }
  }

  function animate(time) {
    ctx.fillStyle = 'rgba(5, 6, 17, 0.22)';
    ctx.fillRect(0, 0, width, height);

    for (const s of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed * 0.1 + s.phase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;

      for (let j = 0; j < r.trail.length; j++) {
        const pt = r.trail[j];
        ctx.globalAlpha = ((j + 1) / r.trail.length) * 0.65;
        ctx.fillStyle = r.palette[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (r.y <= r.targetY) {
        explode(r.x, r.y, r.palette, r.isHeart);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= 0.982;
      p.vy *= 0.982;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(animate);
  }

  function updateClocks() {
    const now = new Date();
    const timeOpts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    const dateOpts = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };

    const tzA = cfg.personA?.timezone || 'Asia/Phnom_Penh';
    const tzB = cfg.personB?.timezone || 'Europe/Paris';

    personATimeEl.textContent = new Intl.DateTimeFormat('en-US', { ...timeOpts, timeZone: tzA }).format(now);
    personADateEl.textContent = new Intl.DateTimeFormat('en-US', { ...dateOpts, timeZone: tzA }).format(now);
    personBTimeEl.textContent = new Intl.DateTimeFormat('en-US', { ...timeOpts, timeZone: tzB }).format(now);
    personBDateEl.textContent = new Intl.DateTimeFormat('en-US', { ...dateOpts, timeZone: tzB }).format(now);

    const target = new Date(cfg.countdownTargetISO || '2027-01-01T00:00:00+01:00').getTime();
    const diff = target - now.getTime();

    if (diff <= 0) {
      countdownBannerEl.textContent =
        cfg.afterMidnightMessage || '✨ Happy 2027! May this year bring us everything we dreamed of ✨';
    } else {
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      countdownBannerEl.textContent = `⏳ ${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s ${cfg.countdownLabel || 'until 2027'}`;
    }
  }

  openBtn.addEventListener('click', () => {
    initAudio();
    coverOverlay.classList.add('is-dismissed');
    mainContent.classList.remove('is-hidden');
    celebrateBurst(6, true);
  });

  burstBtn.addEventListener('click', () => {
    initAudio();
    celebrateBurst(4, true);
  });

  soundBtn.addEventListener('click', () => {
    initAudio();
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? '🔊 Sound On' : '🔇 Muted';
    soundBtn.setAttribute('aria-pressed', String(soundEnabled));
  });

  grandFinaleBtn.addEventListener('click', () => {
    initAudio();
    celebrateBurst(9, true);
    wishToast.textContent = cfg.finaleToast || '💖 Sent with all my love!';
  });

  document.querySelectorAll('.dream-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      initAudio();
      const rect = card.getBoundingClientRect();
      launchRocket(rect.left + rect.width / 2, Math.max(90, rect.top - 40), true);
      const wishName = card.dataset.wish || 'Our Dream';
      wishToast.textContent = `✨ Wish sealed in the sky: ${wishName}`;
      e.stopPropagation();
    });
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('button') || !coverOverlay.classList.contains('is-dismissed')) return;
    initAudio();
    launchRocket(e.clientX, Math.min(e.clientY, height * 0.65), Math.random() < 0.25);
  });

  setInterval(() => {
    if (document.visibilityState === 'visible') {
      launchRocket(undefined, undefined, Math.random() < 0.2);
    }
  }, 2400);

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  updateClocks();
  setInterval(updateClocks, 1000);
  requestAnimationFrame(animate);
})();
