// ========================================
// State (localStorage — per-user, per-browser, per-device)
// ========================================

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function isUnlocked(date) {
  return TEST_MODE || todayStr() >= date;
}

function getOpened() {
  try { return JSON.parse(localStorage.getItem('mb_opened') || '[]'); }
  catch { return []; }
}

function markOpened(n) {
  const opened = getOpened();
  if (!opened.includes(n)) {
    opened.push(n);
    localStorage.setItem('mb_opened', JSON.stringify(opened));
  }
}

function loadRings() {
  try { return JSON.parse(localStorage.getItem('mb_rings') || '[]'); }
  catch { return []; }
}

function saveRing(id) {
  const found = loadRings();
  if (!found.includes(id)) {
    found.push(id);
    localStorage.setItem('mb_rings', JSON.stringify(found));
  }
  return found;
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return parseInt(d) + '.' + parseInt(m) + '.';
}

// ========================================
// Doors
// ========================================

function renderDoors() {
  const grid = document.getElementById('doors');
  const opened = getOpened();
  // Keep the ring spot at the top, then add doors
  const ringHTML = grid.querySelector('.ring-spot') ? grid.querySelector('.ring-spot').outerHTML : '';
  const doorsHTML = days.map(day => {
    const unlocked = isUnlocked(day.date);
    const isOpened = opened.includes(day.n);
    const cls = unlocked ? (isOpened ? 'door opened' : 'door') : 'door locked';
    const hint = unlocked
      ? (isOpened ? 'avattu' : 'avaa')
      : 'avautuu ' + formatDate(day.date);
    return `
      <div class="${cls}" data-day="${day.n}">
        <div class="day-num">${day.n}</div>
        <div class="day-label">${day.label}</div>
        <div class="day-hint">${hint}</div>
      </div>
    `;
  }).join('');
  grid.innerHTML = ringHTML + doorsHTML;

  grid.querySelectorAll('.door').forEach(el => {
    el.addEventListener('click', () => {
      const n = parseInt(el.dataset.day);
      const day = days.find(d => d.n === n);
      if (!isUnlocked(day.date)) return;
      openDay(day);
    });
  });

  // Re-bind ring spot inside grid
  bindRingSpots();
}

function openDay(day) {
  markOpened(day.n);
  renderDoors();
  showModal(renderContent(day));
}

function paragraphs(arr) {
  return arr.map(p => `<p>${p}</p>`).join('');
}

function renderContent(day) {
  switch (day.type) {
    case 'welcome': return renderWelcome(day);
    case 'song': return renderSong(day);
    case 'vappu': return renderVappu(day);
    case 'polaroid': return renderPolaroid(day);
    case 'coupons': return renderCoupons(day);
    case 'slideshow': return renderSlideshow(day);
    case 'homecoming': return renderHomecoming(day);
  }
}

function renderWelcome(d) {
  return `
    <h2>${d.title}</h2>
    <div style="position:relative">
      <img class="feature-photo" src="${d.photo}" alt="">
      <button class="ring-spot" data-ring="3" aria-label="löytöesine"
        style="bottom: 6px; right: 6px;">
        <svg viewBox="0 0 32 32"><use href="#gold-ring"/></svg>
      </button>
    </div>
    ${paragraphs(d.paragraphs)}
    <div class="signature">${d.signature}</div>
  `;
}

function extractYoutubeId(s) {
  if (!s || s === 'REPLACE_WITH_YOUTUBE_ID') return null;
  // youtu.be/ID
  let m = s.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (m) return m[1];
  // youtube.com/embed/ID or /shorts/ID (catches iframe src too)
  m = s.match(/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,})/);
  if (m) return m[1];
  // youtube.com/watch?v=ID
  m = s.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (m) return m[1];
  // already plain ID
  if (/^[a-zA-Z0-9_-]{6,15}$/.test(s.trim())) return s.trim();
  return null;
}

function renderSong(d) {
  // If embedHtml is given, inject it directly. Otherwise build from videoId.
  let embedBlock = '';
  let watchUrl = '';
  if (d.embedHtml) {
    embedBlock = `<div class="song-embed">${d.embedHtml}</div>`;
    const m = d.embedHtml.match(/embed\/([a-zA-Z0-9_-]+)/);
    if (m) watchUrl = 'https://www.youtube.com/watch?v=' + m[1];
  } else {
    const raw = (d.videoId || '').trim();
    const isFullEmbed = /^https?:\/\/[^\s]*\/embed\//.test(raw);
    const id = extractYoutubeId(raw);
    const src = isFullEmbed
      ? raw
      : (id ? 'https://www.youtube.com/embed/' + id : '');
    if (id) watchUrl = 'https://www.youtube.com/watch?v=' + id;
    embedBlock = src
      ? `<div class="song-embed"><iframe src="${src}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`
      : `<div class="song-embed" style="display:flex;align-items:center;justify-content:center;color:#888;font-style:italic;background:#f5ede4;text-align:center;padding:20px">[lisää YouTube-iframe tai videon ID koodissa]</div>`;
  }
  return `
    <h2>${d.title}</h2>
    ${embedBlock}
    ${watchUrl ? `<p style="text-align:center;font-size:0.85rem;margin-top:-6px;margin-bottom:14px"><a href="${watchUrl}" target="_blank" rel="noopener" style="color:var(--accent-dark)">jos soitin ei toimi → avaa YouTubessa</a></p>` : ''}
    ${paragraphs(d.paragraphs)}
  `;
}

function renderVappu(d) {
  const gif = d.gifUrl
    ? `<img src="${d.gifUrl}" alt="" style="width:100%;border-radius:12px;margin:16px 0;display:block">`
    : '';
  return `
    <h2>${d.title}</h2>
    <div class="vappu-deco" style="position:relative">
      <span>🎈</span><span>🍩</span><span>🥂</span><span>🎈</span><span>🎓</span>
      <button class="ring-spot" data-ring="4" aria-label="löytöesine"
        style="top: -8px; right: -6px;">
        <svg viewBox="0 0 32 32"><use href="#gold-ring"/></svg>
      </button>
    </div>
    ${gif}
    ${paragraphs(d.paragraphs)}
    <p class="vappu-cheers">${d.cheers}</p>
  `;
}

function renderPolaroid(d) {
  return `
    <h2>${d.title}</h2>
    <div class="polaroid">
      <img src="${d.photo}" alt="">
      <div class="caption">${d.caption}</div>
      <button class="ring-spot" data-ring="5" aria-label="löytöesine"
        style="top: -12px; right: -10px;">
        <svg viewBox="0 0 32 32"><use href="#gold-ring"/></svg>
      </button>
    </div>
    ${paragraphs(d.paragraphs)}
  `;
}

function renderCoupons(d) {
  return `
    <h2>${d.title}</h2>
    <p>${d.intro}</p>
    <div class="coupons" style="position:relative">
      ${d.coupons.map(c => `
        <div class="coupon">
          <div class="label">${c.label}</div>
          <div class="body">${c.body}</div>
        </div>
      `).join('')}
      <button class="ring-spot" data-ring="6" aria-label="löytöesine"
        style="bottom: -22px; right: 0;">
        <svg viewBox="0 0 32 32"><use href="#gold-ring"/></svg>
      </button>
    </div>
  `;
}

function renderSlideshow(d) {
  const slides = d.slides.map((s, i) => `
    <div class="slide ${i === 0 ? 'active' : ''}">
      <img src="${s.photo}" alt="">
      <div class="cap">${s.caption}</div>
    </div>
  `).join('');
  return `
    <h2>${d.title}</h2>
    <div class="slideshow" id="slideshow">
      ${slides}
      <button class="ring-spot" data-ring="7" aria-label="löytöesine"
        style="top: 6px; right: 6px;">
        <svg viewBox="0 0 32 32"><use href="#gold-ring"/></svg>
      </button>
    </div>
    <p style="text-align:center;font-style:italic;color:var(--text-soft)">${d.outro}</p>
  `;
}

function renderHomecoming(d) {
  return `
    <h2>${d.title}</h2>
    <img class="feature-photo" src="${d.photo}" alt="">
    ${paragraphs(d.paragraphs)}
    <div class="countdown">
      <div class="label">kotona</div>
      <div class="time" id="countdown">—</div>
    </div>
    <div class="signature">${d.signature}</div>
  `;
}

// ========================================
// Modal
// ========================================

let slideshowTimer = null;
let countdownTimer = null;

function showModal(html) {
  const modal = document.getElementById('modal');
  const content = document.getElementById('modalContent');
  content.innerHTML = `<button class="modal-close" id="modalClose" aria-label="sulje">×</button>${html}`;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  modal.scrollTop = 0;

  document.getElementById('modalClose').addEventListener('click', closeModal);

  if (document.getElementById('slideshow')) startSlideshow();
  if (document.getElementById('countdown')) startCountdown();

  // Bind any ring spots that were rendered inside the modal
  bindRingSpots();
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.body.style.overflow = '';
  if (slideshowTimer) { clearInterval(slideshowTimer); slideshowTimer = null; }
  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
}

document.getElementById('modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal') closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

function startSlideshow() {
  const slides = document.querySelectorAll('#slideshow .slide');
  let idx = 0;
  slideshowTimer = setInterval(() => {
    slides[idx].classList.remove('active');
    idx = (idx + 1) % slides.length;
    slides[idx].classList.add('active');
  }, 4000);
}

function formatRemaining() {
  const ms = RETURN_DATE - new Date();
  if (ms <= 0) return 'nyt ♡';
  const totalMin = Math.floor(ms / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  const parts = [];
  if (days > 0) parts.push(days + ' pv');
  parts.push(hours + ' h');
  parts.push(mins + ' min');
  return parts.join(' ');
}

function startCountdown() {
  const el = document.getElementById('countdown');
  const update = () => {
    el.textContent = formatRemaining();
    if (RETURN_DATE - new Date() <= 0 && countdownTimer) clearInterval(countdownTimer);
  };
  update();
  countdownTimer = setInterval(update, 30000);
}

function startHeaderCountdown() {
  const wrap = document.getElementById('headerCountdown');
  const el = document.getElementById('headerCountdownTime');
  wrap.style.display = 'inline-block';
  const update = () => { el.textContent = formatRemaining(); };
  update();
  setInterval(update, 30000);
}

// ========================================
// Codes
// ========================================

function normalize(s) {
  return s.toLowerCase().trim()
    .replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/å/g, 'a')
    .replace(/[^a-z0-9]/g, '');
}

let lastWrongIdx = -1;
function pickWrongAnswer() {
  let idx;
  do { idx = Math.floor(Math.random() * wrongAnswers.length); }
  while (wrongAnswers.length > 1 && idx === lastWrongIdx);
  lastWrongIdx = idx;
  return wrongAnswers[idx];
}

document.getElementById('codeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('codeInput');
  const feedback = document.getElementById('codeFeedback');
  const form = e.target;
  const key = normalize(input.value);
  const code = codes[key];
  if (code) {
    const ringId = codeRingMap[key];
    const before = loadRings().length;
    let foundLine = '';
    if (ringId && !loadRings().includes(ringId)) {
      saveRing(ringId);
      updateRingCounter();
      foundLine = '<p style="text-align:center;font-style:italic;color:var(--accent-dark)">…ja löysit sormuksen ✨</p>';
    }
    showModal(`
      <h2>${code.title}</h2>
      ${paragraphs(code.paragraphs)}
      <div class="signature">${code.signature}</div>
      ${foundLine}
    `);
    input.value = '';
    feedback.textContent = '';
    if (loadRings().length >= TOTAL_RINGS && before < TOTAL_RINGS) {
      setTimeout(showRingReveal, 1800);
    }
  } else {
    feedback.textContent = pickWrongAnswer();
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 400);
  }
});

// ========================================
// Ring hunt 💍
// ========================================

function applyRingState() {
  const found = loadRings();
  document.querySelectorAll('.ring-spot').forEach(el => {
    if (found.includes(el.dataset.ring)) el.classList.add('found');
  });
  updateRingCounter();
}

function updateRingCounter() {
  const el = document.getElementById('ringCount');
  if (el) el.textContent = loadRings().length;
}

function bindRingSpots() {
  document.querySelectorAll('.ring-spot').forEach(el => {
    if (el.dataset.bound) return;
    el.dataset.bound = '1';
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (el.classList.contains('found') || el.classList.contains('popping')) return;
      el.classList.add('popping');
      setTimeout(() => {
        const found = saveRing(el.dataset.ring);
        el.classList.add('found');
        updateRingCounter();
        if (found.length >= TOTAL_RINGS) {
          setTimeout(showRingReveal, 400);
        }
      }, 500);
    });
  });
  applyRingState();
}

function showRingReveal() {
  showModal(`
    <h2>Löysit ne kaikki ♡</h2>
    <div class="reveal-hearts">
      <span>♡</span><span>♡</span><span>♡</span><span>♡</span><span>♡</span>
    </div>
    <svg class="reveal-ring" viewBox="0 0 32 32"><use href="#gold-ring"/></svg>
    <p>Hyvä etsijä, Mikaela.</p>
    <p>Mut älä ny innostu — emmä mistään web-sivulta sua kosi.</p>
    <p>Tää on toistaseks vaa pikseleitä. Ihan virtuaalinen sormus. Sormus kuitenkin.</p>
    <p>Mut ehkä pian on joku päivä jolloin tää ei oo enää vaa pikseleitä.</p>
    <p>Ehkä ei vielä huomenna. Ehkä ei seuraavalla viikolla.</p>
    <p>Mut lähempänä ku eilen. Ja huomenna lähempänä ku tänään.</p>
    <div class="signature">😏 ♡</div>
  `);
}

// Footer can re-show the reveal once unlocked (small easter egg)
document.getElementById('footer').addEventListener('click', () => {
  if (loadRings().length >= TOTAL_RINGS) showRingReveal();
});

// ========================================
// Init
// ========================================
if (TEST_MODE) {
  document.getElementById('testBanner').style.display = 'block';
  document.getElementById('resetBtn').addEventListener('click', () => {
    localStorage.removeItem('mb_opened');
    localStorage.removeItem('mb_rings');
    location.reload();
  });
}
renderDoors();
bindRingSpots();
startHeaderCountdown();
