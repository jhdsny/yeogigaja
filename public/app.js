'use strict';

const state = {
  places: [],
  marks: {},
  quiz: { step: 0, answers: {}, hoods: [], hideVisited: true, pool: [], shownIds: [], picks: null },
  browse: { category: '', area: '', indoor: '', price: '', search: '', wantOnly: false, hideVisited: false, bundleOnly: false, limit: 30 },
  map: null,
  markers: {},
  page: 'quiz',
  course: { group: null, picks: [] },
};

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

/* Lucide-style inline SVG icons (stroke, 24 viewBox) */
const ICONS = {
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  dices: '<rect width="12" height="12" x="2" y="10" rx="2"/><path d="m17.92 14 3.5-3.5a2.12 2.12 0 0 0 0-3L17.5 3.5a2.12 2.12 0 0 0-3 0L10 8"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  moonStar: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
  tram: '<rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><circle cx="8.5" cy="14.5" r=".5"/><circle cx="15.5" cy="14.5" r=".5"/>',
  shoppingBag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  shuffle: '<path d="M2 18h4l10-12h4"/><path d="m18 4 2 2-2 2"/><path d="M2 6h4l2.5 3"/><path d="M13.5 15 16 18h4"/><path d="m18 16 2 2-2 2"/>',
  sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
};
function icon(name) {
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* category band colors (pastel, kept in dark mode too) */
const CATEGORIES = {
  '맛집': { fg: '#ea580c', bg: '#ffedd5', icon: 'utensils' },
  '카페': { fg: '#b45309', bg: '#fef3c7', icon: 'coffee' },
  '액티비티·체험': { fg: '#0f766e', bg: '#ccfbf1', icon: 'sparkles' },
  '전시·공연': { fg: '#7c3aed', bg: '#ede9fe', icon: 'ticket' },
  '산책·야경': { fg: '#15803d', bg: '#dcfce7', icon: 'moonStar' },
  '여행·근교': { fg: '#0369a1', bg: '#e0f2fe', icon: 'tram' },
  '쇼핑': { fg: '#be185d', bg: '#fce7f3', icon: 'shoppingBag' },
  '기타': { fg: '#6b7280', bg: '#f3f4f6', icon: 'heart' },
};
const catStyle = (c) => CATEGORIES[c] || CATEGORIES['기타'];

function toast(msg, actionLabel, actionFn) {
  const el = $('#toast');
  el.innerHTML = '';
  el.appendChild(document.createTextNode(msg));
  if (actionLabel && actionFn) {
    const btn = document.createElement('button');
    btn.className = 'toast-action';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => {
      el.classList.remove('show');
      clearTimeout(toast._t);
      actionFn();
    });
    el.appendChild(btn);
  }
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), actionLabel ? 6000 : 2200);
}

function markOf(id) { return state.marks[id] || {}; }
function activePlaces() { return state.places.filter((p) => !markOf(p.id).deleted); }
function visiblePlaces() { return activePlaces().filter((p) => !p.is_bundle); }
function bundleChildren(id) { return state.places.filter((p) => p.bundle_id === id && !markOf(p.id).deleted); }

function updateSubtitle() {
  const active = visiblePlaces();
  const want = active.filter((p) => markOf(p.id).want).length;
  const visited = active.filter((p) => markOf(p.id).visited).length;
  const deleted = state.places.filter((p) => !p.is_bundle && markOf(p.id).deleted).length;
  let text = `서로 보내둔 릴스 ${active.length}곳`;
  if (want) text += ` · 찜 ${want}곳`;
  if (visited) text += ` · 다녀옴 ${visited}곳`;
  if (deleted) text += ` · 삭제 ${deleted}곳`;
  $('#subtitle').textContent = text;
}

async function setMark(id, patch) {
  const prev = { ...markOf(id) };
  const next = { ...prev, ...patch };
  if (!next.want && !next.visited && !next.deleted) delete state.marks[id];
  else state.marks[id] = next;
  updateSubtitle();
  renderAllCards();
  try {
    const res = await fetch('/api/marks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!res.ok) throw new Error('save failed');
    const data = await res.json();
    state.marks = data.marks || {};
    updateSubtitle();
    renderAllCards();
  } catch {
    if (prev.want || prev.visited || prev.deleted) state.marks[id] = prev;
    else delete state.marks[id];
    updateSubtitle();
    renderAllCards();
    toast('저장에 실패했어요. 다시 시도해 주세요.');
  }
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-mark]');
  if (btn) {
    const id = btn.dataset.id;
    const key = btn.dataset.mark;
    setMark(id, { [key]: !markOf(id)[key] });
    return;
  }
  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    const id = delBtn.dataset.delete;
    const place = state.places.find((p) => p.id === id);
    if (confirm(`'${place ? place.title : '이 장소'}'를 삭제할까요? 상대방 화면에서도 사라져요.`)) {
      setMark(id, { deleted: true });
      toast('삭제했어요.', '되돌리기', () => setMark(id, { deleted: false }));
    }
    return;
  }
  const pinBtn = e.target.closest('[data-pin]');
  if (pinBtn) {
    const id = pinBtn.dataset.pin;
    $('#map').scrollIntoView({ behavior: 'smooth', block: 'center' });
    const marker = state.markers[id];
    if (marker && state.map) {
      state.map.flyTo({ center: marker._lngLat, zoom: Math.max(state.map.getZoom(), 13), duration: 700 });
      setTimeout(() => marker.togglePopup(), 750);
    }
  }
});

/* ---------- place card ---------- */

function cardHtml(place, reasons, opts = {}) {
  const mark = markOf(place.id);
  const cs = catStyle(place.category);
  const reasonHtml = reasons && reasons.length
    ? `<div class="reason-chips">${reasons.map((r) => `<span class="reason-chip">${esc(r)}</span>`).join('')}</div>`
    : '';
  const metaBits = [
    ...(place.vibe || []).slice(0, 3).map((v) => `#${v}`),
    place.indoor || '',
    place.price_level ? '₩'.repeat(place.price_level) : '',
  ].filter(Boolean).join(' · ');
  const imgHtml = place.image
    ? `<a class="card-img-link" href="${esc(place.url)}" target="_blank" rel="noopener" aria-label="원본 릴스 보기">
        <img class="card-img" src="${esc(place.image)}" alt="" loading="lazy" onerror="this.closest('.card-img-link').remove()">
        <span class="play-overlay">${icon('play')}</span>
      </a>`
    : '';
  const anim = opts.deal ? ` deal-in" style="animation-delay:${(opts.index || 0) * 90}ms` : '';
  return `
  <article class="card${mark.visited ? ' visited' : ''}${anim}" data-card="${esc(place.id)}">
    <a class="card-band" href="${esc(place.url)}" target="_blank" rel="noopener" style="background:${cs.bg};color:${cs.fg}" aria-label="원본 릴스 보기">
      <span class="cat">${icon(cs.icon)}${esc(place.category)}${place.is_bundle ? `<span class="bundle-badge">묶음 ${place.bundle_count || bundleChildren(place.id).length}곳</span>` : ''}</span>
      ${place.area ? `<span class="area">${icon('pin')}${esc(place.area)}</span>` : ''}
    </a>
    ${imgHtml}
    <div class="card-body">
      ${mark.visited ? '<span class="stamp">다녀옴</span>' : ''}
      <h3><a class="card-title-link" href="${esc(place.url)}" target="_blank" rel="noopener">${esc(place.title)}</a></h3>
      <p class="summary">${esc(place.summary)}</p>
      ${reasonHtml}
      ${metaBits ? `<div class="meta">${esc(metaBits)}</div>` : ''}
      ${place.address ? `<div class="meta">${esc(place.address)}</div>` : ''}
      ${place.bundle_title ? `<div class="meta bundle-origin">‘${esc(place.bundle_title)}’ 묶음에서</div>` : ''}
      ${place.is_bundle ? `<details class="bundle-details"><summary>구성 장소 ${bundleChildren(place.id).length}곳 보기</summary><ul>${bundleChildren(place.id).map((c) => `<li>${esc(c.title)}${c.area ? ` <span>· ${esc(c.area)}</span>` : ''}</li>`).join('')}</ul></details>` : ''}
    </div>
    <div class="card-actions">
      <button class="act-btn act-want${mark.want ? ' on' : ''}" data-mark="want" data-id="${esc(place.id)}" aria-label="가고싶어" title="가고싶어">${icon('heart')}</button>
      <button class="act-btn act-visited${mark.visited ? ' on' : ''}" data-mark="visited" data-id="${esc(place.id)}">${icon('check')}다녀옴</button>
      ${opts.browse && place.lat && place.lng ? `<button class="act-btn act-pin" data-pin="${esc(place.id)}" aria-label="지도에서 보기" title="지도에서 보기">${icon('pin')}</button>` : ''}
      <button class="act-btn act-delete" data-delete="${esc(place.id)}" aria-label="삭제" title="삭제">${icon('trash')}</button>
    </div>
  </article>`;
}

/* ---------- 오늘 뭐하지 (quiz) ---------- */

const HOODS = ['망원', '연남', '성수', '종로', '여의도', '노량진', '해방촌', '용산', '관악', '봉천'];
const QUIZ = [
  {
    key: 'mood', q: '오늘은 뭐 하고 싶어?', cols2: true,
    options: [
      { label: '맛있는 거 먹자', sub: '맛집 탐방이 최고', cats: ['맛집'] },
      { label: '감성 충전', sub: '카페에서 사진도 찍고', cats: ['카페'] },
      { label: '신나게 놀자', sub: '이색 체험, 액티비티', cats: ['액티비티·체험', '쇼핑'] },
      { label: '힐링·로맨틱', sub: '조용히 걷고 야경 보기', cats: ['산책·야경', '카페'] },
      { label: '전시·공연 보기', sub: '문화생활 하는 날', cats: ['전시·공연'] },
      { label: '멀리 떠나자', sub: '근교·여행으로 슝', cats: ['여행·근교'] },
    ],
    wide: { label: '아무거나 골라줘', sub: '조건 없이 랜덤으로', cats: null },
  },
  {
    key: 'indoor', q: '실내가 좋아, 밖이 좋아?',
    options: [
      { label: '실내에서', value: '실내' },
      { label: '밖에서', value: '실외' },
      { label: '상관없어', value: null },
    ],
  },
  {
    key: 'area', q: '어디쯤으로 갈까?',
    options: [
      { label: '서울 안에서', value: 'seoul' },
      { label: '근교·여행으로', value: 'outside' },
      { label: '상관없어', value: null },
    ],
  },
  {
    key: 'budget', q: '예산은 어느 정도?',
    options: [
      { label: '가볍게', sub: '₩', max: 1 },
      { label: '적당히', sub: '₩₩', max: 2 },
      { label: '제대로', sub: '₩₩₩', max: 3 },
      { label: '상관없어', max: null },
    ],
  },
];

function isOutsideSeoul(p) {
  if (p.category === '여행·근교') return true;
  if (p.lat && p.lng) return !(p.lat >= 37.42 && p.lat <= 37.72 && p.lng >= 126.75 && p.lng <= 127.19);
  return false;
}

function scorePlace(place, answers, hoods) {
  let score = 0;
  const reasons = [];
  if (answers.mood && answers.mood.cats) {
    if (answers.mood.cats.includes(place.category)) {
      score += 4;
      reasons.push(`${place.category}이라서`);
    } else score -= 3;
  }
  if (answers.indoor && answers.indoor.value) {
    if (place.indoor === answers.indoor.value) { score += 3; reasons.push(`${place.indoor}라서`); }
    else if (place.indoor === '둘다') { score += 2; reasons.push('실내외 둘다 가능'); }
    else score -= 4;
  }
  if (answers.area && answers.area.value) {
    const outside = isOutsideSeoul(place);
    if (answers.area.value === 'outside' && outside) { score += 3; reasons.push('서울 밖 나들이'); }
    if (answers.area.value === 'seoul' && !outside) score += 2;
    if (answers.area.value === 'seoul' && outside) score -= 3;
    if (answers.area.value === 'outside' && !outside) score -= 2;
  }
  if (hoods && hoods.length && place.area && hoods.includes(place.area)) {
    score += 5;
    reasons.push(`${place.area}이라서`);
  }
  if (answers.budget && answers.budget.max) {
    if (place.price_level && place.price_level <= answers.budget.max) {
      score += 2; reasons.push('예산에 맞아서');
    } else if (place.price_level && place.price_level > answers.budget.max) score -= 3;
  }
  if (markOf(place.id).want) { score += 2; reasons.push('찜해둔 곳'); }
  return { score, reasons: reasons.slice(0, 3) };
}

function tileHtml(opt, idx, selected) {
  return `<button class="tile${selected ? ' selected' : ''}" data-quiz="${idx}">
    <span class="t-label">${esc(opt.label)}</span>
    ${opt.sub ? `<span class="t-sub">${esc(opt.sub)}</span>` : ''}
  </button>`;
}

function renderQuiz() {
  const box = $('#quizBox');
  const result = $('#quizResult');
  const { step, answers } = state.quiz;
  if (step >= QUIZ.length) {
    box.innerHTML = '';
    renderQuizResult();
    return;
  }
  result.innerHTML = '';
  const q = QUIZ[step];
  const allOpts = q.wide ? [...q.options, q.wide] : q.options;
  const selectedIdx = answers[q.key] ? allOpts.indexOf(answers[q.key]) : -1;
  let html = `
    <div class="pop-in">
      <div class="progress">${QUIZ.map((_, i) => `<i class="${i <= step ? 'done' : ''}"></i>`).join('')}</div>
      <p class="quiz-step-label">질문 ${step + 1} / ${QUIZ.length}</p>
      <h2 class="quiz-q">${esc(q.q)}</h2>
      <div class="tile-grid${q.cols2 ? ' cols2' : ''}">
        ${q.options.map((o, i) => tileHtml(o, i, i === selectedIdx)).join('')}
      </div>
      ${q.wide ? `<button class="tile wide${selectedIdx === q.options.length ? ' selected' : ''}" data-quiz="${q.options.length}">
        <span class="t-label">${esc(q.wide.label)}</span>
        <span class="t-sub">${esc(q.wide.sub)}</span>
      </button>` : ''}`;
  if (q.key === 'area') {
    html += `
      <p class="hood-label">끌리는 동네가 있으면 골라줘 (선택, 여러 개 가능)</p>
      <div class="chip-row" id="hoodChips">
        ${HOODS.map((h) => `<button class="chip${state.quiz.hoods.includes(h) ? ' active' : ''}" data-hood="${esc(h)}">${esc(h)}</button>`).join('')}
      </div>
      <button class="next-btn" id="quizNext">다음</button>`;
  }
  html += `
      <div class="quiz-nav">
        ${step > 0 ? '<button data-quiz-back>이전 질문</button>' : ''}
        ${step > 0 || Object.keys(answers).length ? '<button data-quiz-reset>처음부터</button>' : ''}
      </div>
    </div>`;
  box.innerHTML = html;

  box.querySelectorAll('[data-quiz]').forEach((btn) => {
    btn.addEventListener('click', () => {
      answers[q.key] = allOpts[Number(btn.dataset.quiz)];
      if (q.key === 'area') { renderQuiz(); return; }
      state.quiz.step += 1;
      if (state.quiz.step >= QUIZ.length) { buildPool(); state.quiz.picks = null; }
      renderQuiz();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  box.querySelectorAll('[data-hood]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const h = btn.dataset.hood;
      const i = state.quiz.hoods.indexOf(h);
      if (i >= 0) state.quiz.hoods.splice(i, 1);
      else state.quiz.hoods.push(h);
      btn.classList.toggle('active');
    });
  });
  const next = $('#quizNext');
  if (next) next.addEventListener('click', () => {
    state.quiz.step += 1;
    renderQuiz();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const back = box.querySelector('[data-quiz-back]');
  if (back) back.addEventListener('click', () => { state.quiz.step -= 1; renderQuiz(); });
  const reset = box.querySelector('[data-quiz-reset]');
  if (reset) reset.addEventListener('click', resetQuiz);
}

function resetQuiz() {
  state.quiz = { step: 0, answers: {}, hoods: [], hideVisited: state.quiz.hideVisited, pool: [], shownIds: [], picks: null };
  renderQuiz();
}

function buildPool() {
  const { answers, hoods, hideVisited } = state.quiz;
  state.quiz.pool = visiblePlaces()
    .filter((p) => !(hideVisited && markOf(p.id).visited))
    .map((p) => ({ place: p, ...scorePlace(p, answers, hoods) }))
    .sort((a, b) => b.score - a.score);
  state.quiz.shownIds = [];
}

function pickRecommendations() {
  const pool = state.quiz.pool;
  const topScore = pool.length ? pool[0].score : 0;
  let candidates = pool.filter((x) => x.score >= topScore - 3 && !state.quiz.shownIds.includes(x.place.id));
  if (candidates.length < 5) {
    state.quiz.shownIds = [];
    candidates = pool.filter((x) => x.score >= topScore - 3);
  }
  const picks = [...candidates].sort(() => Math.random() - 0.5).slice(0, 5);
  state.quiz.shownIds.push(...picks.map((x) => x.place.id));
  state.quiz.picks = picks;
}

function renderQuizResult() {
  const result = $('#quizResult');
  if (!state.quiz.picks) pickRecommendations();
  const picks = state.quiz.picks || [];
  result.innerHTML = `
    <div class="pop-in">
      <h2 class="result-title">오늘은 여기 어때?</h2>
      <p class="result-sub">조건에 맞는 곳 5장을 뽑았어요. 마음에 안 들면 다시 뽑아보세요.</p>
      <div class="result-actions">
        <button class="pill-btn primary" id="quizReroll">${icon('shuffle')}다시 뽑기</button>
        <button class="pill-btn" id="quizRestart">${icon('sliders')}조건 바꾸기</button>
        <button class="pill-btn${state.quiz.hideVisited ? ' toggle-on' : ''}" id="quizHideVisited">${icon('eyeOff')}다녀온 곳 빼기</button>
      </div>
      <div class="card-grid">
        ${picks.length
          ? picks.map((x, i) => cardHtml(x.place, x.reasons, { deal: true, index: i })).join('')
          : '<p class="empty">조건에 맞는 곳이 없어요. 조건을 바꿔보세요.</p>'}
      </div>
    </div>`;
  $('#quizReroll').addEventListener('click', () => { pickRecommendations(); renderQuizResult(); });
  $('#quizRestart').addEventListener('click', resetQuiz);
  $('#quizHideVisited').addEventListener('click', () => {
    state.quiz.hideVisited = !state.quiz.hideVisited;
    buildPool();
    state.quiz.picks = null;
    renderQuizResult();
  });
}

/* ---------- 동네 코스 짜기 ---------- */

const COURSE_GROUPS = [
  { name: '망원·연남', areas: ['망원', '연남'] },
  { name: '성수', areas: ['성수', '서울숲', '군자'] },
  { name: '종로·서촌', areas: ['종로', '서촌', '북촌', '부암동', '혜화', '동대문', '을지로', '중구', '명동'] },
  { name: '용산·해방촌', areas: ['용산', '해방촌', '후암동', '남영동', '숙대입구', '이태원', '한남'] },
  { name: '여의도·노량진', areas: ['여의도', '노량진', '영등포', '문래', '한강', '한강·반포'] },
  { name: '관악·샤로수길', areas: ['관악', '봉천', '서울대입구', '낙성대', '샤로수길', '신림', '보라매'] },
  { name: '강남·청담', areas: ['강남', '청담', '신사', '논현'] },
];
const COURSE_SLOTS = [
  { label: '점심', time: '12:00', cats: ['맛집'] },
  { label: '카페', time: '14:00', cats: ['카페'] },
  { label: '놀거리', time: '16:00', cats: ['액티비티·체험', '전시·공연', '쇼핑', '기타'] },
  { label: '산책', time: '18:30', cats: ['산책·야경'] },
  { label: '저녁', time: '19:30', cats: ['맛집', '카페'] },
];

function coursePool(group) {
  return visiblePlaces().filter((p) => group.areas.includes(p.area) && !markOf(p.id).visited);
}

function buildCourse(group) {
  const pool = coursePool(group);
  const used = new Set();
  const picks = [];
  const shuffled = (arr) => [...arr].sort(() => Math.random() - 0.5)
    .sort((a, b) => (markOf(b.id).want ? 1 : 0) - (markOf(a.id).want ? 1 : 0));
  for (const slot of COURSE_SLOTS) {
    const cand = shuffled(pool.filter((p) => slot.cats.includes(p.category) && !used.has(p.id)));
    if (cand.length) { picks.push({ slot, place: cand[0] }); used.add(cand[0].id); }
  }
  // 슬롯으로 3곳이 안 차면 남은 장소를 카테고리 순서대로 채움
  if (picks.length < 3) {
    const order = ['맛집', '카페', '액티비티·체험', '전시·공연', '쇼핑', '산책·야경', '기타', '여행·근교'];
    const rest = shuffled(pool.filter((p) => !used.has(p.id)))
      .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
    for (const place of rest) {
      if (picks.length >= 5) break;
      picks.push({ slot: { label: place.category, time: '' }, place });
      used.add(place.id);
    }
  }
  return picks.slice(0, 5);
}

function renderCourseChips() {
  const box = $('#courseChips');
  if (!box) return;
  const groups = COURSE_GROUPS
    .map((g) => ({ ...g, count: coursePool(g).length }))
    .filter((g) => g.count >= 3)
    .sort((a, b) => b.count - a.count);
  box.innerHTML = groups.map((g, i) =>
    `<button class="chip course-chip" data-course="${i}">${esc(g.name)} ${g.count}</button>`).join('');
  box.querySelectorAll('[data-course]').forEach((btn) => {
    btn.addEventListener('click', () => openCourse(groups[Number(btn.dataset.course)]));
  });
}

function renderCourse() {
  const { group, picks } = state.course;
  $('#courseTitle').textContent = `${group.name} 하루 코스`;
  $('#courseSub').textContent = picks.length
    ? `이 동네에서 모은 릴스 중 ${picks.length}곳을 시간 순서로 골랐어요. 사진을 누르면 원본 릴스가 열려요.`
    : '이 동네에는 아직 코스로 짤 장소가 부족해요.';
  $('#courseSteps').innerHTML = picks.map((x, i) => `
    <div class="course-step">
      <div class="course-step-head">
        <span class="course-num">${i + 1}</span>
        <span class="course-slot">${esc(x.slot.label)}${x.slot.time ? ` · ${esc(x.slot.time)}쯤` : ''}</span>
      </div>
      ${cardHtml(x.place, null, {})}
    </div>`).join('');
}

function openCourse(group) {
  state.course = { group, picks: buildCourse(group) };
  renderCourse();
  $('#courseOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#courseOverlay').scrollTop = 0;
}

function closeCourse() {
  $('#courseOverlay').hidden = true;
  document.body.style.overflow = '';
}

/* ---------- 전체 둘러보기 (browse) ---------- */

function filteredPlaces() {
  const f = state.browse;
  const q = f.search.trim().toLowerCase();
  return activePlaces().filter((p) => {
    if (f.bundleOnly ? !p.is_bundle : p.is_bundle) return false;
    if (f.category && p.category !== f.category) return false;
    if (f.area && p.area !== f.area) return false;
    if (f.indoor && p.indoor !== f.indoor) return false;
    if (f.price && String(p.price_level || '') !== f.price) return false;
    if (f.wantOnly && !markOf(p.id).want) return false;
    if (f.hideVisited && markOf(p.id).visited) return false;
    if (q) {
      const hay = [p.title, p.summary, p.area, p.category, ...(p.vibe || [])].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function resetBrowseLimit() { state.browse.limit = 30; }

function initBrowseFilters() {
  const counts = {};
  const active = activePlaces().filter((p) => state.browse.bundleOnly ? p.is_bundle : !p.is_bundle);
  active.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
  const cats = Object.keys(CATEGORIES).filter((c) => counts[c]);
  $('#categoryFilters').innerHTML =
    `<button class="chip${state.browse.category ? '' : ' active'}" data-cat="">전체 ${active.length}</button>` +
    cats.map((c) => `<button class="chip${state.browse.category === c ? ' active' : ''}" data-cat="${esc(c)}">${esc(c)} ${counts[c]}</button>`).join('');
  $('#categoryFilters').querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.browse.category = btn.dataset.cat;
      $('#categoryFilters').querySelectorAll('.chip').forEach((b) => b.classList.toggle('active', b === btn));
      resetBrowseLimit();
      renderBrowse();
    });
  });

  const priceOpts = [
    { label: '가격 전체', value: '' },
    { label: '₩ 가볍게', value: '1' },
    { label: '₩₩ 적당히', value: '2' },
    { label: '₩₩₩ 제대로', value: '3' },
  ];
  $('#priceFilters').innerHTML =
    priceOpts.map((o) => `<button class="chip${state.browse.price === o.value ? ' active' : ''}" data-price="${o.value}">${o.label}</button>`).join('') +
    `<button class="chip${state.browse.wantOnly ? ' active' : ''}" id="wantOnlyChip">${icon('heart')} 찜한 곳만</button>` +
    `<button class="chip${state.browse.hideVisited ? ' active' : ''}" id="hideVisitedChip">${icon('eyeOff')} 다녀온 곳 숨기기</button>` +
    `<button class="chip${state.browse.bundleOnly ? ' active' : ''}" id="bundleOnlyChip">묶음만 보기</button>`;
  $('#priceFilters').querySelectorAll('[data-price]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.browse.price = btn.dataset.price;
      $('#priceFilters').querySelectorAll('[data-price]').forEach((b) => b.classList.toggle('active', b === btn));
      resetBrowseLimit();
      renderBrowse();
    });
  });
  $('#wantOnlyChip').addEventListener('click', (e) => {
    state.browse.wantOnly = !state.browse.wantOnly;
    e.currentTarget.classList.toggle('active', state.browse.wantOnly);
    resetBrowseLimit();
    renderBrowse();
  });
  $('#bundleOnlyChip').addEventListener('click', () => {
    state.browse.bundleOnly = !state.browse.bundleOnly;
    resetBrowseLimit();
    initBrowseFilters();
    renderBrowse();
  });
  $('#hideVisitedChip').addEventListener('click', (e) => {
    state.browse.hideVisited = !state.browse.hideVisited;
    e.currentTarget.classList.toggle('active', state.browse.hideVisited);
    resetBrowseLimit();
    renderBrowse();
  });

  const areas = [...new Set(active.map((p) => p.area).filter(Boolean))].sort();
  $('#areaSelect').innerHTML = '<option value="">지역 전체</option>' +
    areas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
  $('#areaSelect').value = state.browse.area;
  if (!initBrowseFilters._bound) {
    initBrowseFilters._bound = true;
    $('#areaSelect').addEventListener('change', (e) => { state.browse.area = e.target.value; resetBrowseLimit(); renderBrowse(); });
    $('#indoorSelect').addEventListener('change', (e) => { state.browse.indoor = e.target.value; resetBrowseLimit(); renderBrowse(); });
    $('#searchInput').addEventListener('input', (e) => { state.browse.search = e.target.value; resetBrowseLimit(); renderBrowse(); });
    $('#moreBtn').addEventListener('click', () => { state.browse.limit += 30; renderBrowse(); });
  }
}

function labelWidth(text) {
  let w = 4;
  for (const ch of text) {
    if (ch === ' ') w += 4;
    else if (ch.charCodeAt(0) > 0x2000) w += 12; // Hangul / wide chars at 12px
    else w += 7;
  }
  return w;
}

function updatePinLabels() {
  if (!state.map) return;
  const zoom = state.map.getZoom();
  const container = state.map.getContainer();
  const size = { x: container.clientWidth, y: container.clientHeight };
  const entries = Object.entries(state.markers).map(([id, marker], i) => {
    const pt = state.map.project(marker._lngLat);
    const mark = markOf(id);
    return { id, marker, pt, i, priority: (mark.want ? 0 : 1) + (mark.visited ? 2 : 0) };
  });
  const inView = entries.filter(({ pt }) => pt.x > -20 && pt.x < size.x + 20 && pt.y > -20 && pt.y < size.y + 20);
  // Labels appear when zoomed in, or when a filter leaves few pins.
  // (MapLibre zoom runs ~1 below Leaflet for the same view.)
  const labelsAllowed = zoom >= 12 || inView.length <= 18 || (zoom >= 11 && inView.length <= 45);
  const accepted = [];
  if (labelsAllowed) {
    const sorted = [...inView].sort((a, b) => a.priority - b.priority || a.i - b.i);
    for (const e of sorted) {
      const w = labelWidth(e.marker._pinLabel || '');
      const rect = { x1: e.pt.x - w / 2, x2: e.pt.x + w / 2, y1: e.pt.y + 10, y2: e.pt.y + 28 };
      if (rect.x1 < 2 || rect.x2 > size.x - 2 || rect.y2 > size.y - 2) continue;
      const collides = accepted.some((r) =>
        rect.x1 < r.x2 + 4 && rect.x2 > r.x1 - 4 && rect.y1 < r.y2 + 3 && rect.y2 > r.y1 - 3);
      if (!collides) accepted.push({ ...rect, id: e.id });
    }
  }
  const showIds = new Set(accepted.map((r) => r.id));
  for (const e of entries) {
    e.marker._el.classList.toggle('label-on', showIds.has(e.id));
  }
}

/* OpenFreeMap "liberty" (no API key), softened toward the Muse-space map:
   cream background, pale water/parks, white roads, faint labels, no POI clutter. */
async function softMapStyle() {
  const res = await fetch('https://tiles.openfreemap.org/styles/liberty');
  if (!res.ok) throw new Error('style load failed');
  const style = await res.json();
  const drop = /^(poi_|building-3d|natural_earth|road_one_way|highway-shield|road_shield|airport)/;
  style.layers = style.layers.filter((l) => !drop.test(l.id));
  for (const layer of style.layers) {
    const paint = layer.paint || (layer.paint = {});
    if (layer.id === 'background') paint['background-color'] = '#f7f1e5';
    else if (layer.id === 'water') paint['fill-color'] = '#a8d8f0';
    else if (layer.id === 'park') { paint['fill-color'] = '#cdeac0'; paint['fill-opacity'] = 0.75; paint['fill-outline-color'] = 'rgba(160,210,150,.5)'; }
    else if (layer.id.startsWith('landcover_wood') || layer.id.startsWith('landcover_grass')) paint['fill-opacity'] = 0.35;
    else if (layer.id === 'landuse_residential') paint['fill-color'] = 'hsla(40,45%,92%,0.55)';
    else if (layer.id === 'building') { paint['fill-color'] = 'hsl(38,25%,90%)'; paint['fill-outline-color'] = 'hsla(38,20%,82%,0.5)'; }
    else if (layer.type === 'line' && /casing/.test(layer.id)) paint['line-color'] = '#e3d5bd';
    else if (layer.type === 'line' && /(motorway|trunk_primary|secondary_tertiary|_link)/.test(layer.id) && !/rail/.test(layer.id)) paint['line-color'] = '#ffffff';
    else if (layer.type === 'symbol') {
      paint['text-color'] = '#9a8f7d';
      paint['text-halo-color'] = 'rgba(247,241,229,.85)';
      paint['text-opacity'] = 0.85;
    }
  }
  return style;
}

function initMap() {
  if (state.map || typeof maplibregl === 'undefined') return;
  state.mapReady = false;
  state.map = new maplibregl.Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: [126.9918, 37.5519],
    zoom: 10.6,
    scrollZoom: false,
    attributionControl: { compact: true },
  });
  state.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  state.map.on('load', () => { state.mapReady = true; renderBrowse(); });
  state.map.on('zoomend', updatePinLabels);
  state.map.on('moveend', updatePinLabels);
  // Swap in the softened style once fetched (markers are DOM, unaffected).
  softMapStyle().then((style) => state.map.setStyle(style)).catch(() => {});
}

function renderBrowse() {
  const list = filteredPlaces();
  const withCoords = list.filter((p) => p.lat && p.lng);
  const shown = list.slice(0, state.browse.limit);
  $('#browseCount').textContent = `${list.length}곳 / 전체 ${activePlaces().filter((p) => state.browse.bundleOnly ? p.is_bundle : !p.is_bundle).length}곳`;
  $('#mapNotice').textContent = withCoords.length < list.length
    ? `지도에는 위치를 아는 ${withCoords.length}곳만 핀으로 표시돼요. 나머지는 아래 목록에서 볼 수 있어요.`
    : '';
  $('#browseList').innerHTML = shown.length
    ? shown.map((p) => cardHtml(p, null, { browse: true })).join('')
    : '<p class="empty">조건에 맞는 곳이 없어요.</p>';
  const more = $('#moreBtn');
  if (list.length > shown.length) {
    more.hidden = false;
    more.textContent = `더 보기 (${list.length - shown.length}곳 남음)`;
  } else more.hidden = true;

  if (state.map) {
    Object.values(state.markers).forEach((m) => m.remove());
    state.markers = {};
    withCoords.forEach((p) => {
      const label = p.title.length > 12 ? `${p.title.slice(0, 12)}…` : p.title;
      const el = document.createElement('div');
      el.className = 'pin-icon';
      el.innerHTML = `<span class="pin-dot"></span><span class="pin-label">${esc(label)}</span>`;
      const popup = new maplibregl.Popup({ offset: 14, closeButton: true }).setHTML(`
        <div class="popup-title">${esc(p.title)}</div>
        <div class="popup-meta">${esc([p.category, p.area].filter(Boolean).join(' · '))}</div>
        <div class="popup-meta">${esc(p.summary)}</div>
        <a href="${esc(p.url)}" target="_blank" rel="noopener">릴스 보기</a>`);
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([p.lng, p.lat])
        .setPopup(popup)
        .addTo(state.map);
      marker._pinLabel = label;
      marker._lngLat = [p.lng, p.lat];
      marker._el = el;
      el.addEventListener('click', () => {
        let card = document.querySelector(`#browseList [data-card="${CSS.escape(p.id)}"]`);
        if (!card) {
          state.browse.limit = Math.max(state.browse.limit, list.indexOf(p) + 1);
          renderBrowse();
          card = document.querySelector(`#browseList [data-card="${CSS.escape(p.id)}"]`);
        }
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.classList.add('ring');
          setTimeout(() => card.classList.remove('ring'), 1800);
        }
      });
      state.markers[p.id] = marker;
    });
    updatePinLabels();
  }
}

function renderAllCards() {
  if (state.quiz.picks) {
    state.quiz.picks = state.quiz.picks.filter((x) => !markOf(x.place.id).deleted);
    if (!state.quiz.picks.length) state.quiz.picks = null;
  }
  initBrowseFilters();
  renderCourseChips();
  if (!$('#courseOverlay').hidden && state.course.group) {
    state.course.picks = state.course.picks.filter((x) => !markOf(x.place.id).deleted);
    renderCourse();
  }
  if (state.page === 'browse') renderBrowse();
  if (state.page === 'quiz' && state.quiz.step >= QUIZ.length) {
    if (!state.quiz.picks) buildPool();
    renderQuizResult();
  }
}

/* ---------- tabs / boot ---------- */

function showPage(which) {
  state.page = which;
  $('#pageQuiz').hidden = which !== 'quiz';
  $('#pageCourse').hidden = which !== 'course';
  $('#pageBrowse').hidden = which !== 'browse';
  $('#tabQuiz').classList.toggle('active', which === 'quiz');
  $('#tabCourse').classList.toggle('active', which === 'course');
  $('#tabBrowse').classList.toggle('active', which === 'browse');
  if (which === 'course') renderCourseChips();
  if (which === 'browse') {
    initMap();
    renderBrowse();
    if (state.map) setTimeout(() => { state.map.resize(); updatePinLabels(); }, 50);
  }
}

async function boot() {
  $('#headerBadge').innerHTML = `${icon('compass')}여기 가자! 방에서 모은 데이트 후보`;
  $('#tabQuiz').innerHTML = `${icon('dices')}오늘 뭐하지`;
  $('#tabCourse').innerHTML = `${icon('route')}코스 짜기`;
  $('#tabBrowse').innerHTML = `${icon('pin')}전체 둘러보기`;
  $('#searchIcon').innerHTML = icon('search');
  $('#tabQuiz').addEventListener('click', () => showPage('quiz'));
  $('#tabCourse').addEventListener('click', () => showPage('course'));
  $('#tabBrowse').addEventListener('click', () => showPage('browse'));

  const [placesRes, marksRes] = await Promise.all([fetch('/api/places'), fetch('/api/marks')]);
  if (!placesRes.ok) throw new Error('places load failed');
  state.places = await placesRes.json();
  if (marksRes.ok) state.marks = (await marksRes.json()).marks || {};
  $('#courseClose').addEventListener('click', closeCourse);
  $('#courseOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'courseOverlay') closeCourse();
  });
  $('#courseReroll').addEventListener('click', () => {
    if (!state.course.group) return;
    state.course.picks = buildCourse(state.course.group);
    renderCourse();
    $('#courseOverlay').scrollTop = 0;
  });
  updateSubtitle();
  initBrowseFilters();
  renderCourseChips();
  renderQuiz();
}

boot().catch(() => toast('데이터를 불러오지 못했어요. 새로고침해 주세요.'));
