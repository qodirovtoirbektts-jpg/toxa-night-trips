const trips = [
  {
    id: 'aydar', name: 'Aydarkoʻl, ikki kecha', price: 1890000, nights: 2, img: 'aydarkol.jpg',
    text: 'Juma kechqurun Toshkentdan chiqamiz. Kunduzi koʻlda choʻmilish va tuya minish, kechasi teleskop bilan Saturn, Yupiter va Andromeda galaktikasi.',
    facts: ['Oʻtov lageri', 'Kuniga 3 mahal ovqat', 'Yakshanba kechqurun qaytish']
  },
  {
    id: 'qizilqum', name: 'Qizilqumda bir kecha', price: 990000, nights: 1, img: 'qirgoq.jpg',
    text: 'Shanba kuni tushdan keyin chiqib, choʻlning eng qorongʻi joyida tunaymiz. Ertalab quyosh chiqishini koʻrib, qaytamiz.',
    facts: ['Chodirda yoki oʻtovda', 'Kechki osh va nonushta', 'Teleskop va yulduz xaritasi']
  },
  {
    id: 'perseid', name: 'Perseid meteor yomgʻiri', price: 2290000, nights: 2, img: 'daraxt.jpg', season: true,
    text: 'Yiliga bir marta, 11–13 avgust kechalari. Soatiga 60 tagacha uchar yulduz. Joylar mart oyida tugaydi.',
    facts: ['Faqat avgustda', 'Astrofotograf bilan', 'Aydarkoʻl lageri']
  }
];

const checklist = ['Issiq kurtka yoki jun sviter', 'Shapka va qoʻlqop', 'Qizil chiroqli fonar (oq yorugʻlik koʻzni koʻr qiladi)', 'Quvvat banki', 'Pasport', 'Qulay poyabzal', 'Shaxsiy dori-darmon', 'Suv uchun shisha'];

// Yangi oy: 2000-yil 6-yanvar 18:14 UTC dan boshlab har 29,53 kunda
const SYNODIC = 29.530588853;
const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14);
const DAY = 864e5;
const STORE = 'yulduz-check';

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const som = (n) => (Math.round(n / 1000) * 1000).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' soʻm';
const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const fmt = (d) => `${d.getDate()}-${months[d.getMonth()]}`;

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
}

function moonAge(date) {
  const days = (date.getTime() - KNOWN_NEW) / DAY;
  return ((days % SYNODIC) + SYNODIC) % SYNODIC;
}

// Yangi oyga eng yaqin juma kuni — sayohat boshlanishi
function upcomingDates(count) {
  const now = new Date();
  const age = moonAge(now);
  let next = new Date(now.getTime() + (SYNODIC - age) * DAY);
  if (SYNODIC - age > SYNODIC - 3) next = new Date(now.getTime() - age * DAY); // yangi oy hozirgina boʻlgan
  const out = [];
  for (let i = 0; out.length < count; i++) {
    const nm = new Date(next.getTime() + i * SYNODIC * DAY);
    const fri = new Date(nm.getFullYear(), nm.getMonth(), nm.getDate());
    const shift = ((5 - fri.getDay() + 7) % 7);
    fri.setDate(fri.getDate() + (shift > 3 ? shift - 7 : shift));
    if (fri > now) out.push({ newMoon: nm, start: fri, seats: 14 - ((fri.getDate() * 7 + i * 3) % 12) });
  }
  return out;
}

const dates = upcomingDates(4);

function renderTrips() {
  $('#trips').innerHTML = trips.map((t) => `
    <article class="trip">
      <img src="img/${t.img}" alt="${t.name}" loading="lazy" width="960" height="640">
      <div class="trip-body">
        <h3>${t.name}</h3>
        <p class="muted small">${t.text}</p>
        <ul class="trip-facts">${t.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
        <p class="trip-price">${som(t.price)} <small>kishi boshiga</small></p>
      </div>
    </article>`).join('');
  $('#tripSelect').innerHTML = trips.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');
}

function renderDates() {
  const age = moonAge(new Date());
  const phase = age < 1.5 || age > SYNODIC - 1.5 ? 'yangi oy' : age < 7 ? 'oʻsayotgan oy' : age < 8.5 ? 'birinchi chorak' : age < 14 ? 'toʻlishayotgan oy' : age < 16 ? 'toʻlin oy' : age < 22 ? 'kamayayotgan oy' : 'oxirgi chorak';
  $('#moonNow').innerHTML = `<i class="fa-solid fa-moon"></i> Bugun osmonda: <b>${phase}</b>, ${Math.round(age)}-kun`;
  $('#dates').innerHTML = dates.map((d) => {
    const end = new Date(d.start.getTime() + 2 * DAY);
    return `
      <li>
        <div class="d-when"><b>${fmt(d.start)} – ${fmt(end)}</b><span>Yangi oy: ${fmt(d.newMoon)}</span></div>
        <span class="d-seats ${d.seats <= 4 ? 'low' : ''}">${d.seats} ta joy qoldi</span>
      </li>`;
  }).join('');
  $('#dateSelect').innerHTML = dates.map((d, i) => `<option value="${i}">${fmt(d.start)}, juma</option>`).join('');
}

let people = 2;
let state = {};
function recalc() {
  const f = $('#calc');
  const t = trips.find((x) => x.id === f.elements.trip.value);
  const d = dates[Number(f.elements.date.value)];
  const tent = f.querySelector('input[name="stay"]:checked').value === 'chodir';
  const photo = f.elements.photo.checked;
  const base = t.price * people;
  const disc = tent ? base * 0.15 : 0;
  const photoCost = photo ? 150000 * people : 0;
  const total = base - disc + photoCost;
  state = { t, d, total };

  $('#people').textContent = people;
  $('#total').textContent = som(total);
  $('#lines').innerHTML = [
    [`${t.name} × ${people}`, som(base)],
    tent && ['Chodirda tunash', `−${som(disc)}`],
    photo && [`Astrofoto darsi × ${people}`, som(photoCost)]
  ].filter(Boolean).map(([n, p]) => `<li><span>${n}</span><span>${p}</span></li>`).join('');
  $('#seats').textContent = t.season
    ? 'Perseid sayohati faqat avgustda. Tanlangan sana navbatga yoziladi.'
    : people > d.seats ? `Bu sanada faqat ${d.seats} ta joy qoldi.` : `${fmt(d.start)} sanasida ${d.seats} ta joy bor.`;
  $('#bookBtn').disabled = !t.season && people > d.seats;
}

function renderChecklist() {
  let done = [];
  try { done = JSON.parse(localStorage.getItem(STORE)) || []; } catch { done = []; }
  $('#checklist').innerHTML = checklist.map((c, i) => `
    <li><label class="check"><input type="checkbox" data-i="${i}" ${done.includes(i) ? 'checked' : ''}><span>${c}</span></label></li>`).join('');
  $('#progress').textContent = `${done.length} / ${checklist.length} tayyor`;
}

function openModal(open) {
  $('#modal').classList.toggle('open', open);
  $('#modal').setAttribute('aria-hidden', String(!open));
}

document.addEventListener('DOMContentLoaded', () => {
  renderTrips();
  renderDates();
  renderChecklist();
  recalc();
  $('#calc').addEventListener('change', recalc);
  $('#calc').addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    people = Math.min(12, Math.max(1, people + Number(b.dataset.step)));
    recalc();
  });

  $('#checklist').addEventListener('change', () => {
    const done = [...$$('#checklist input:checked')].map((i) => Number(i.dataset.i));
    localStorage.setItem(STORE, JSON.stringify(done));
    $('#progress').textContent = `${done.length} / ${checklist.length} tayyor`;
  });

  $('#bookBtn').addEventListener('click', () => {
    $('#modalSummary').textContent = `${state.t.name}, ${fmt(state.d.start)}, ${people} kishi — ${som(state.total)}. Oldindan toʻlov: ${som(state.total * 0.3)}.`;
    openModal(true);
  });
  $('#modalClose').addEventListener('click', () => openModal(false));
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') openModal(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openModal(false); });

  $('#bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.elements.name.value.trim();
    const digits = f.elements.phone.value.replace(/\D/g, '');
    const err = f.querySelector('.form-error');
    if (name.length < 2) { err.textContent = 'Ismingizni yozing.'; f.elements.name.focus(); return; }
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith('998')))) {
      err.textContent = 'Telefon raqam toʻliq emas. Masalan: +998 90 123 45 67';
      f.elements.phone.focus();
      return;
    }
    err.textContent = '';
    f.reset();
    openModal(false);
    toast(`Rahmat, ${name}! Toʻlov havolasini Telegram orqali yuboramiz.`);
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (o) => {
    $('#nav').classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.innerHTML = `<i class="fa-solid fa-${o ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  $('#creditsOpen').addEventListener('click', (e) => { e.preventDefault(); $('#credits').hidden = !$('#credits').hidden; });
});
