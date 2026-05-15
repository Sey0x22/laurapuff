// ============================================
//   pour Laura — interactions
// ============================================

// ----- Reveal on scroll -----
const revealEls = document.querySelectorAll(
  '.section-head, .bento-card, .vs-card, .callout, .brain-step, .risk, .trap, .tl-item, .tracker, .help-card, .finale-quote, .stat-card'
);
revealEls.forEach((el) => el.classList.add('reveal'));

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        // small stagger inside same parent
        setTimeout(() => e.target.classList.add('in'), Math.min(i * 40, 240));
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
);
revealEls.forEach((el) => io.observe(el));

// ----- Animated counters in hero -----
const counters = document.querySelectorAll('[data-count]');
const counterIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const duration = 1600;
      const start = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const val = Math.round(target * ease(p));
        el.textContent = val.toLocaleString('fr-FR');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counterIO.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
counters.forEach((c) => counterIO.observe(c));

// ----- VS bars: animate fill on view -----
const fills = document.querySelectorAll('.vs-fill');
const fillIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const target = e.target.style.getPropertyValue('--p') || '0%';
        e.target.style.setProperty('--p', '0%');
        // force reflow
        // eslint-disable-next-line no-unused-expressions
        e.target.offsetWidth;
        requestAnimationFrame(() => e.target.style.setProperty('--p', target));
        fillIO.unobserve(e.target);
      }
    });
  },
  { threshold: 0.4 }
);
fills.forEach((f) => fillIO.observe(f));

// ============================================
//   TRACKER — jours sans puff
//   Persistance multi-navigateur via URL hash (#d=YYYY-MM-DD)
//   + cache localStorage pour le navigateur courant
// ============================================
const STORAGE_KEY = 'laura.quitDate.v1';
const HASH_KEY = 'd';

const trackerForm = document.getElementById('trackerForm');
const trackerDisplay = document.getElementById('trackerDisplay');
const quitDateInput = document.getElementById('quitDate');
const startBtn = document.getElementById('startTracker');
const resetBtn = document.getElementById('resetTracker');
const daysCountEl = document.getElementById('daysCount');
const moneySavedEl = document.getElementById('moneySaved');
const puffsSkippedEl = document.getElementById('puffsSkipped');
const nicotineFreeEl = document.getElementById('nicotineFree');
const saveLinkEl = document.getElementById('saveLink');
const shareBtn = document.getElementById('shareBtn');
const copyBtn = document.getElementById('copyBtn');
const copyLabel = document.getElementById('copyLabel');

// hypothèses moyennes pour ado consommatrice quotidienne
const PUFFS_PER_WEEK = 2;
const PRICE_PER_PUFF = 9;
const NICOTINE_PER_PUFF_MG = 40;

// init form date = today
const today = new Date();
const isoToday = today.toISOString().split('T')[0];
if (quitDateInput) quitDateInput.value = isoToday;

// ----- Hash helpers (priorité absolue : c'est le "lien personnel" de Laura) -----
function readHashDate() {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const d = params.get(HASH_KEY);
  if (!d) return null;
  // valide format YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  return d;
}

function writeHashDate(iso) {
  const params = new URLSearchParams();
  params.set(HASH_KEY, iso);
  // history.replaceState pour ne pas spammer l'historique
  history.replaceState(null, '', '#' + params.toString());
}

function clearHash() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

function buildShareURL(iso) {
  const url = new URL(window.location.href);
  url.hash = HASH_KEY + '=' + iso;
  return url.toString();
}

// ----- Render -----
function renderTracker(quitISO) {
  const quit = new Date(quitISO + 'T00:00:00');
  if (isNaN(quit.getTime())) return;

  const now = new Date();
  const ms = now - quit;
  const days = Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
  const puffsAvoided = Math.round((days / 7) * PUFFS_PER_WEEK);
  const moneySaved = Math.round(puffsAvoided * PRICE_PER_PUFF);
  const nicotineSaved = Math.round(puffsAvoided * NICOTINE_PER_PUFF_MG);

  daysCountEl.textContent = days.toLocaleString('fr-FR');
  moneySavedEl.textContent = moneySaved.toLocaleString('fr-FR') + '€';
  puffsSkippedEl.textContent = puffsAvoided.toLocaleString('fr-FR');
  nicotineFreeEl.textContent = nicotineSaved.toLocaleString('fr-FR') + ' mg';

  // affiche le lien à sauvegarder
  if (saveLinkEl) saveLinkEl.textContent = buildShareURL(quitISO);

  trackerForm.hidden = true;
  trackerDisplay.hidden = false;
}

// ----- Init : ordre de priorité = 1) URL hash  2) localStorage -----
(function initTracker() {
  const fromHash = readHashDate();
  const fromLocal = localStorage.getItem(STORAGE_KEY);

  if (fromHash) {
    // l'URL fait foi (Laura est arrivée par son lien sauvegardé)
    localStorage.setItem(STORAGE_KEY, fromHash);
    renderTracker(fromHash);
  } else if (fromLocal) {
    // pas d'URL mais on a un cache local → on remet aussi dans l'URL
    writeHashDate(fromLocal);
    renderTracker(fromLocal);
  }
})();

// ----- Lancer compteur -----
if (startBtn) {
  startBtn.addEventListener('click', () => {
    const v = quitDateInput.value;
    if (!v) return;
    localStorage.setItem(STORAGE_KEY, v);
    writeHashDate(v);
    renderTracker(v);
    confetti();
    // scroll doux vers la save-box pour bien l'inviter à sauvegarder
    setTimeout(() => {
      const box = document.querySelector('.save-box');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 600);
  });
}

// ----- Reset -----
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    if (!confirm('Tu veux vraiment remettre à zéro ton compteur ?')) return;
    localStorage.removeItem(STORAGE_KEY);
    clearHash();
    trackerDisplay.hidden = true;
    trackerForm.hidden = false;
  });
}

// ----- Partage natif (iOS / Android share sheet) -----
if (shareBtn) {
  shareBtn.addEventListener('click', async () => {
    const iso = localStorage.getItem(STORAGE_KEY) || readHashDate();
    if (!iso) return;
    const url = buildShareURL(iso);
    const shareData = {
      title: 'Mon compteur sans puff',
      text: 'Voilà mon compteur de jours sans puff 💪 — garde le lien :',
      url: url
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast('✓ Lien partagé — sauvegarde-le !', true);
      } catch (e) {
        // user cancelled, no-op
      }
    } else {
      // fallback : copier
      copyToClipboard(url);
    }
  });
}

// ----- Copier dans le presse-papier -----
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    const iso = localStorage.getItem(STORAGE_KEY) || readHashDate();
    if (!iso) return;
    copyToClipboard(buildShareURL(iso));
  });
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      // fallback iOS Safari ancien / http
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (copyLabel) {
      const old = copyLabel.textContent;
      copyLabel.textContent = '✓ Copié !';
      setTimeout(() => (copyLabel.textContent = old), 1800);
    }
    toast('✓ Lien copié — colle-le dans WhatsApp / Notes', true);
  } catch (e) {
    toast('Impossible de copier — sélectionne le lien à la main');
  }
}

// ----- Toast util -----
let toastEl;
function toast(msg, success) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.toggle('success', !!success);
  toastEl.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// auto-refresh days every minute (in case page stays open)
setInterval(() => {
  const v = readHashDate() || localStorage.getItem(STORAGE_KEY);
  if (v) renderTracker(v);
}, 60_000);

// si l'utilisateur change manuellement le hash de l'URL, on suit
window.addEventListener('hashchange', () => {
  const d = readHashDate();
  if (d) {
    localStorage.setItem(STORAGE_KEY, d);
    renderTracker(d);
  }
});

// ----- Tiny confetti (no deps) -----
function confetti() {
  const colors = ['#ff4d8d', '#8b5cf6', '#22d3ee', '#fbbf24'];
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  c.width = innerWidth; c.height = innerHeight;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const parts = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2,
    y: innerHeight / 2,
    vx: (Math.random() - 0.5) * 14,
    vy: (Math.random() - 1) * 14,
    g: 0.35,
    s: 4 + Math.random() * 6,
    c: colors[(Math.random() * colors.length) | 0],
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3
  }));
  let frame = 0;
  (function loop() {
    frame++;
    ctx.clearRect(0, 0, c.width, c.height);
    parts.forEach((p) => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.5);
      ctx.restore();
    });
    if (frame < 130) requestAnimationFrame(loop);
    else c.remove();
  })();
}

// ----- subtle parallax on orbs -----
const orbs = document.querySelectorAll('.orb');
let raf = null;
window.addEventListener('mousemove', (e) => {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    const x = (e.clientX / innerWidth - 0.5) * 30;
    const y = (e.clientY / innerHeight - 0.5) * 30;
    orbs.forEach((o, i) => {
      const k = (i + 1) * 0.5;
      o.style.transform = `translate(${x * k}px, ${y * k}px)`;
    });
    raf = null;
  });
}, { passive: true });
