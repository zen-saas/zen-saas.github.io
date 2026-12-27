{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fmt = n => Math.round(n).toLocaleString('en-US');

/* ---------- Content to edit ---------- */
const SIGN_IN_URL = '';            // e.g. 'https://app.yourdomain.com/login'
const BOOKING_URL = '';            // your scheduling page; when set, every "Book a demo" link goes there

// Send the address to your backend or email provider here. Return true once it is really saved.
// kind is 'demo' or 'news'.
async function saveEmail(kind, email) { return false; }

const QUOTES = [
  ['Your first quote goes here. Pick a customer who moved from a shared inbox and can say <em>what stopped going wrong</em> once they had Zen.', 'Customer name', 'Role, company'],
  ['Use this one for a number. The best quotes name <em>one result you can check</em>, such as how much sooner first replies go out.', 'Customer name', 'Role, company'],
  ['Give this spot to the person who answers customers every day. Ask <em>how their mornings changed</em> after the switch.', 'Customer name', 'Role, company'],
  ['End with your most recognisable customer. Keep it to two sentences and highlight <em>the phrase people will repeat</em> to their team.', 'Customer name', 'Role, company'],
];
const PLANS = [   // placeholder plans, hidden on the page until you have real ones
  { name:'Plan one', text:'Who this plan is for.', month:0, items:['What is included'] },
  { name:'Plan two', text:'Who this plan is for.', month:0, items:['What is included'], main:true },
  { name:'Plan three', text:'Who this plan is for.', month:0, items:['What is included'] },
];

/* ---------- Demo data ---------- */
const TOPICS = [['Delivery',.29],['Refunds',.21],['Changing a plan',.20],['Signing in',.17],['Invoices',.13]];
// Name, minutes waiting, subject. Longest wait first.
const WAITING = [
  ['Sofia Lindqvist',52,'Where is my parcel?'],['Daniel Reyes',47,'Refund for a returned jacket'],['Hana Sato',38,'Moving to the yearly plan'],['Oliver Grant',31,"Can't sign in since this morning"],
  ['Amara Diallo',24,'Invoice with our new address'],['Jonas Weber',19,'Can I change the delivery date?'],['Ella Moreau',12,"My refund hasn't arrived"],['Ravi Menon',9,"Copy of last month's invoice"],
];
// 30 days ending today: questions rise slowly and drop at weekends, when replies take longer
const DAYS = Array.from({ length:30 }, (_,i) => {
  const d = new Date(); d.setDate(d.getDate() - 29 + i);
  const w = d.getDay(), k = i * 5 % 7;
  const count = Math.round((42 + i * .45) * [.4,1.12,1.05,1,.98,.92,.45][w] + [1,-2,2,-1,1,-2,0][k]);
  return { new:count, reply:[74,62,50,46,44,49,70][w] + [2,-3,4,-1,3,-4,0][k], solved:Math.round(count * [.8,.86,.96,1.04,1.03,1.02,.84][w]) };
});

/* ---------- Small static blocks ---------- */
const stars = '<span class="stars" aria-hidden="true">★★★★★</span>';
const face = `<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15.5" fill="#fff" stroke="#d6d3d1"/><circle cx="16" cy="13" r="4.5" fill="none" stroke="#78716c"/><path d="M8 25c1-5 4-7 8-7s7 2 8 7" fill="none" stroke="#78716c"/></svg>`;
$('#quotes').innerHTML = QUOTES.map(([q,n,r]) => `<figure>${stars}<blockquote>${q}</blockquote><figcaption>${face}<span><b>${n}</b><small>${r}</small></span></figcaption></figure>`).join('');

// Four drawn faces for the nav. Replace with customer photos.
const hair = ['M7 12c0-6 14-6 14 0-3-3-11-3-14 0Z','M6 17c-1-14 17-14 16 0l-3-6c-4 1-7 1-10-1Z','M8 9c2-4 10-4 12 0l1 3c-5-1-9-1-14 0Z','M6 19c-2-16 18-16 16 0-1-6-3-8-8-8s-7 2-8 8Z'];
$('#faces').innerHTML = hair.map((h,i) => `<g transform="translate(${i*20+4} 0)"><circle cx="14" cy="14" r="14" fill="#fafaf9"/><clipPath id="f${i}"><circle cx="14" cy="14" r="12"/></clipPath><g clip-path="url(#f${i})"><path d="M0 0h28v28H0Z" fill="${['#d6d3d1','#e8e6e5','#a8a29e','#d6d3d1'][i]}"/><path d="M4 28c0-7 4-9 10-9s10 2 10 9Z" fill="${['#1c1917','#78716c','#fff','#78716c'][i]}"/><path d="M9 12c0-3 2-5 5-5s5 2 5 5c0 5-2 8-5 8s-5-3-5-8Z" fill="#fafaf9"/><path d="${h}" fill="${['#0c0a09','#1c1917','#0c0a09','#57534e'][i]}"/></g></g>`).join('');

const barRows = rows => rows.map(([n,v,t]) => `<div><p>${n}<span>${t}</span></p><i style="--w:${v/Math.max(...rows.map(r => r[1]))*100}%"></i></div>`).join('');
$('#waiting').innerHTML = WAITING.slice(0,5).map(([n,m]) => `<div><b>${n.split(' ')[0]}</b><i style="--w:${m/WAITING[0][1]*100}%"></i><span>${m} minutes</span></div>`).join('');
$('#reply').innerHTML = barRows([['Monday',62],['Tuesday',50],['Wednesday',46],['Thursday',44],['Friday',49]].map(([n,v]) => [n,v,v+' min']));
$('#topics').innerHTML = barRows(TOPICS.map(([n,v]) => [n,v,Math.round(v*100)+'%']));
$('#story').innerHTML = [['09:12','Sam sends an email','"Can I still change the delivery address on my order?"'],['09:13','It joins the list in Zen','Behind the people who wrote in earlier.'],['09:48','Sam reaches the top','Nobody else has waited longer now.'],['09:52','Your team replies','Address changed, with the new delivery date.'],['09:58','Sam says thanks','Solved, and counted in the overview.']].map(([t,a,b]) => `<li><span>${t}</span><div><b>${a}</b><p>${b}</p></div></li>`).join('');

/* ---------- Support overview ---------- */
let view = 'new', days = 30;
const el = $('#view');
const path = pts => pts.map((p,i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
const series = key => DAYS.slice(-days).map(d => d[key]);
const total = key => series(key).reduce((a,b) => a + b, 0);
const middle = list => [...list].sort((a,b) => a - b)[Math.floor(list.length / 2)];
const LINES = {
  new:   { name:'New questions a day', unit:'new' },
  reply: { name:'First reply time, in minutes', unit:'min to reply' },
  solved:{ name:'Solved questions a day', unit:'solved' },
};
const label = back => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString('en-US', { month:'short', day:'numeric' }); };

const bars = (title, rows) => `<div><b>${title}</b>${rows.map(([n,v,t]) => `<div class="bar-row" style="--w:${v/rows[0][1]*100}%"><span>${n}</span><span>${t}</span></div>`).join('')}</div>`;

function drawLine(hover = -1) {
  const svg = $('#line'); if (!svg) return;
  const data = series(view);
  const W = svg.clientWidth, H = 200, L = 34, R = 8, T = 12, B = 26, top = [10,20,40,80,160].find(t => t >= Math.max(...data));
  const x = i => L + i * (W - L - R) / (data.length - 1), y = v => T + (1 - v / top) * (H - T - B);
  const pts = data.map((v,i) => [x(i), y(v)]);
  const every = days === 7 ? 1 : W < 520 ? 10 : 5;
  let s = [0,top/2,top].map(v => `<path d="M${L} ${y(v)}H${W-R}" stroke="#e8e6e5"/><text x="0" y="${y(v)+4}">${v}</text>`).join('');
  data.forEach((v,i) => { const back = data.length - 1 - i; if (back % every === 0 && x(i) > L + 18) s += `<text x="${Math.min(x(i), W - R)}" y="${H-4}" text-anchor="${back ? 'middle' : 'end'}">${back ? label(back) : 'Today'}</text>`; });
  s += `<path d="${path(pts)}L${x(data.length-1)} ${y(0)}L${L} ${y(0)}Z" fill="#3ba6f1" opacity=".1"/><path d="${path(pts)}" fill="none" stroke="#0c0a09" stroke-width="1.5" stroke-linejoin="round"/>`;
  if (hover >= 0) {
    const [px,py] = pts[hover], bx = Math.max(L, Math.min(px - 70, W - 142)), by = py > 66 ? py - 46 : py + 14;
    s += `<path d="M${px} ${T}V${H-B}" stroke="#a8a29e"/><circle cx="${px}" cy="${py}" r="4" fill="#fff" stroke="#0c0a09" stroke-width="1.5"/><rect x="${bx}" y="${by}" width="140" height="32" rx="6" fill="#1c1917"/><text x="${bx+70}" y="${by+20}" text-anchor="middle" style="fill:#fff">${label(data.length-1-hover)}: ${data[hover]} ${LINES[view].unit}</text>`;
  }
  svg.innerHTML = s;
}
function drawOverview() {
  $('#live').textContent = WAITING.length + ' waiting now';
  $('.appbar .seg').style.visibility = view === 'waits' ? 'hidden' : '';
  if (view === 'waits') {
    el.innerHTML = `<b>Waiting longest first</b><ol class="queue">${WAITING.map(([n,m,q]) => `<li><b>${n}</b><span>${q}</span><i style="--w:${m/WAITING[0][1]*100}%"></i><span>${m} min</span></li>`).join('')}</ol>`;
    return;
  }
  const sum = total('new'), solved = total('solved');
  el.innerHTML = `<div class="kpis">${[['New questions',fmt(sum),`Last ${days} days`],['First reply',middle(series('reply'))+' min','On a typical day'],['Solved',fmt(solved),Math.round(solved/sum*100)+'% of new questions'],['Longest wait',WAITING[0][1]+' min',WAITING[0][0]]].map(([a,b,t]) => `<div>${a}<strong>${b}</strong><small>${t}</small></div>`).join('')}</div>
    <svg class="chart" id="line" role="img" aria-label="${LINES[view].name} over the last ${days} days"></svg>
    <div class="lists">${bars('Common topics', TOPICS.map(([n,v]) => [n,v,fmt(v*sum)]))}${bars('Waiting longest', WAITING.slice(0,5).map(([n,m]) => [n,m,m+' min']))}</div>`;
  drawLine();
  const svg = $('#line'), move = e => { const r = svg.getBoundingClientRect(); drawLine(Math.max(0, Math.min(days - 1, Math.round((e.clientX - r.left - 34) / (r.width - 42) * (days - 1))))); };
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointerleave', () => drawLine());
}
function pick(v, focus) {
  view = v;
  $$('#tabs button').forEach(b => { const on = b.dataset.view === v; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  el.setAttribute('aria-labelledby', 'tab-' + v);
  drawOverview();
}
$$('#tabs button').forEach(b => b.addEventListener('click', () => pick(b.dataset.view)));
$('#tabs').addEventListener('keydown', e => {
  const order = ['new','reply','solved','waits'], d = { ArrowRight:1, ArrowLeft:-1 }[e.key];
  if (d) { e.preventDefault(); pick(order[(order.indexOf(view) + d + order.length) % order.length], true); }
});
$$('[data-days]').forEach(b => b.addEventListener('click', () => { days = +b.dataset.days; $$('[data-days]').forEach(o => o.setAttribute('aria-pressed', o === b)); drawOverview(); }));

/* ---------- New and solved ---------- */
function drawCompare() {
  const svg = $('#compare'), W = svg.clientWidth, H = 200, R = 60, T = 12, B = 28;
  const fresh = [58,55,50,48,45,22,19], solved = [46,52,55,53,50,14,9];
  const x = i => 4 + i * (W - R - 4) / 6, y = v => T + (1 - v / 66) * (H - T - B);
  svg.innerHTML = `<path d="M0 ${H-B}H${W-R}" stroke="#e8e6e5"/>` + ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i) => `<text x="${x(i)}" y="${H-6}" text-anchor="${i ? 'middle' : 'start'}">${d}</text>`).join('')
    + `<path d="${path(fresh.map((v,i) => [x(i),y(v)]))}" fill="none" stroke="#a8a29e" stroke-width="1.5" stroke-dasharray="3 4"/><path d="${path(solved.map((v,i) => [x(i),y(v)]))}" fill="none" stroke="#3ba6f1" stroke-width="2" stroke-linejoin="round"/>`
    + `<text x="${x(6)+8}" y="${y(9)+4}" style="fill:#0c0a09">Solved</text><text x="${x(6)+8}" y="${y(19)+4}">New</text>`;
}
const resize = new ResizeObserver(() => { drawCompare(); drawLine(); });
resize.observe($('#compare')); resize.observe(el);

/* ---------- Pricing ---------- */
function drawPlans(bill) {
  $('#plans').innerHTML = PLANS.map(p => `<article class="card"><h3>${p.name}</h3><p>${p.text}</p><p class="price">$${bill === 'year' ? p.month * 10 : p.month}<small>per person, ${bill === 'year' ? 'a year' : 'a month'}</small></p><ul>${p.items.map(i => `<li>${i}</li>`).join('')}</ul><a class="btn ${p.main ? 'primary' : ''}" ${p.main ? 'data-cta' : ''} href="${BOOKING_URL || '#start'}">Book a demo</a></article>`).join('');
  watchCtas();
}

/* One cyan button per screen: the nav button is filled only when no other cyan button is in view */
const seen = new Set();
const ctaWatch = new IntersectionObserver(list => {
  list.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
  $('#nav-cta').classList.toggle('primary', !seen.size);
}, { rootMargin:'-64px 0px 0px' });
function watchCtas() { ctaWatch.disconnect(); seen.clear(); $$('[data-cta]').forEach(b => ctaWatch.observe(b)); }
$$('[data-bill]').forEach(b => b.addEventListener('click', () => { $$('[data-bill]').forEach(o => o.setAttribute('aria-pressed', o === b)); drawPlans(b.dataset.bill); }));

/* ---------- Nav, forms, toast ---------- */
const menu = $('#menu'), menuBtn = $('#menu-btn');
const setMenu = on => { menu.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on); };
const closeDrops = keep => $$('.drop[open]').forEach(d => { if (d !== keep) d.open = false; });
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) { setMenu(false); closeDrops(); } });
document.addEventListener('click', e => { closeDrops(e.target.closest('.drop')); if (!e.target.closest('.top')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrops(); setMenu(false); } });
const stuck = () => $('.top').classList.toggle('stuck', scrollY > 8);
addEventListener('scroll', stuck, { passive:true }); stuck();

let timer;
const toast = t => { $('#toast').textContent = t; $('#toast').classList.add('on'); clearTimeout(timer); timer = setTimeout(() => $('#toast').classList.remove('on'), 3200); };
$$('[data-unlinked]').forEach(a => { if (SIGN_IN_URL) a.href = SIGN_IN_URL; else a.addEventListener('click', e => { e.preventDefault(); toast(a.dataset.unlinked + " isn't connected yet"); }); });

if (BOOKING_URL) $$('a[href="#start"]').forEach(a => a.href = BOOKING_URL);

$$('form').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  const input = f.elements.email, msg = f.querySelector('.msg');
  if (!input.checkValidity()) { msg.textContent = 'Enter an email address like you@company.com'; input.focus(); return; }
  const ok = await saveEmail(f.dataset.form, input.value).catch(() => false);
  msg.textContent = ok ? (f.dataset.form === 'demo' ? "Thanks. We'll email you to find a time." : "Thanks. You're on the list.") : "This form isn't connected yet, so nothing was sent.";
  if (ok) f.reset();
}));

drawPlans('month'); drawOverview(); drawCompare();
}
