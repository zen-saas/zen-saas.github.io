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
const PLANS = [
  { name:'Team', text:'For the first few people on support.', month:12, items:['Up to 5 people','Email and contact form','Support overview'] },
  { name:'Growth', text:'For teams with a steady flow of questions.', month:24, items:['Up to 20 people','Every channel, with live chat','Monday note and week comparison'], main:true },
  { name:'Business', text:'For support across several brands.', month:39, items:['Unlimited people','Separate brands and teams','Help with moving over'] },
];

/* ---------- Demo data ---------- */
const TEAM = ['Maya','Leo','Ines','Tom','Aiko'];
const TOPICS = ['Delivery','Refunds','Changing a plan','Signing in','Invoices'];
const CHANNELS = {
  email:{ share:.52, reply:['1h 12m','1h 04m'], happy:['94%','95%'], topics:[.31,.26,.18,.09,.16], team:[.29,.24,.21,.16,.10] },
  chat: { share:.33, reply:['2m','2m'],         happy:['97%','97%'], topics:[.27,.14,.22,.31,.06], team:[.18,.16,.30,.12,.24] },
  form: { share:.15, reply:['2h 05m','1h 50m'], happy:['91%','92%'], topics:[.22,.20,.24,.12,.22], team:[.22,.30,.12,.26,.10] },
};
const OVERALL = { reply:['48m','43m'], happy:['95%','95%'] };
// Name, minutes waiting, channel. Longest wait first.
const WAITING = [
  ['Sofia Lindqvist',52,'form'],['Daniel Reyes',47,'email'],['Hana Sato',38,'email'],['Oliver Grant',31,'form'],['Amara Diallo',24,'email'],
  ['Jonas Weber',19,'email'],['Ella Moreau',12,'form'],['Ravi Menon',9,'email'],['Nora Quinn',3,'chat'],['Luca Bianchi',2,'chat'],['Zoe Adler',1,'chat'],
];
// 30 days ending today: a slow rise, much quieter at weekends
const DAYS = Array.from({ length:30 }, (_,i) => {
  const d = new Date(); d.setDate(d.getDate() - 29 + i);
  const n = (42 + i * .45) * [.4,1.12,1.05,1,.98,.92,.45][d.getDay()] + [1,-2,2,-1,1,-2,0][i * 5 % 7];
  return Object.fromEntries(Object.entries(CHANNELS).map(([k,c]) => [k, Math.round(n * c.share)]));
});

/* ---------- Small static blocks ---------- */
const stars = '<span class="stars" aria-hidden="true">★★★★★</span>';
const face = `<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15.5" fill="#fff" stroke="#d6d3d1"/><circle cx="16" cy="13" r="4.5" fill="none" stroke="#78716c"/><path d="M8 25c1-5 4-7 8-7s7 2 8 7" fill="none" stroke="#78716c"/></svg>`;
$('#quotes').innerHTML = QUOTES.map(([q,n,r]) => `<figure>${stars}<blockquote>${q}</blockquote><figcaption>${face}<span><b>${n}</b><small>${r}</small></span></figcaption></figure>`).join('');

// Four drawn faces for the nav. Replace with customer photos.
const hair = ['M7 12c0-6 14-6 14 0-3-3-11-3-14 0Z','M6 17c-1-14 17-14 16 0l-3-6c-4 1-7 1-10-1Z','M8 9c2-4 10-4 12 0l1 3c-5-1-9-1-14 0Z','M6 19c-2-16 18-16 16 0-1-6-3-8-8-8s-7 2-8 8Z'];
$('#faces').innerHTML = hair.map((h,i) => `<g transform="translate(${i*20+4} 0)"><circle cx="14" cy="14" r="14" fill="#fafaf9"/><clipPath id="f${i}"><circle cx="14" cy="14" r="12"/></clipPath><g clip-path="url(#f${i})"><path d="M0 0h28v28H0Z" fill="${['#d6d3d1','#e8e6e5','#a8a29e','#d6d3d1'][i]}"/><path d="M4 28c0-7 4-9 10-9s10 2 10 9Z" fill="${['#1c1917','#78716c','#fff','#78716c'][i]}"/><path d="M9 12c0-3 2-5 5-5s5 2 5 5c0 5-2 8-5 8s-5-3-5-8Z" fill="#fafaf9"/><path d="${h}" fill="${['#0c0a09','#1c1917','#0c0a09','#57534e'][i]}"/></g></g>`).join('');

const NAMES = { email:'Email', chat:'Live chat', form:'Form' };
$('#waiting').innerHTML = WAITING.slice(0,5).map(([n,m,c]) => `<div><b>${n.split(' ')[0]}</b><i style="--w:${m/WAITING[0][1]*100}%"></i><span>${m} min, ${NAMES[c].toLowerCase()}</span></div>`).join('');
const load = [['Maya',9],['Ines',6],['Leo',5],['Tom',2]];
$('#load').innerHTML = load.map(([n,v]) => `<div><p>${n}<span>${v} open</span></p><i style="--w:${v/load[0][1]*100}%"></i></div>`).join('');
$('#story').innerHTML = [['09:12','Sam wrote in','"Can I still change the delivery address on my order?"'],['09:13','Maya picked it up','Everyone else could see it was taken.'],['09:16','Maya checked with Leo','In a private note that Sam never sees.'],['09:21','Maya replied','Address changed, with the new delivery date.'],['09:24','Sam said thanks','Solved, twelve minutes after the first message.']].map(([t,a,b]) => `<li><span>${t}</span><div><b>${a}</b><p>${b}</p></div></li>`).join('');

/* ---------- Support overview ---------- */
let channel = 'all', days = 30;
const el = $('#view');
const path = pts => pts.map((p,i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
const picked = () => channel === 'all' ? Object.keys(CHANNELS) : [channel];
const series = () => DAYS.slice(-days).map(d => picked().reduce((a,k) => a + d[k], 0));
const label = back => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString('en-US', { month:'short', day:'numeric' }); };

// Counts for a list, adding up the chosen channels
function split(names, key) {
  const totals = names.map((n,i) => [n, picked().reduce((a,k) => a + DAYS.slice(-days).reduce((s,d) => s + d[k], 0) * CHANNELS[k][key][i], 0)]);
  return totals.sort((a,b) => b[1] - a[1]).map(([n,v]) => [n, v, fmt(v)]);
}
const bars = (title, rows) => `<div><b>${title}</b>${rows.map(([n,v,t]) => `<div class="bar-row" style="--w:${v/rows[0][1]*100}%"><span>${n}</span><span>${t}</span></div>`).join('')}</div>`;

function drawLine(hover = -1) {
  const svg = $('#line'), data = series();
  const W = svg.clientWidth, H = 200, L = 34, R = 8, T = 12, B = 26, top = [10,20,40,80].find(t => t >= Math.max(...data));
  const x = i => L + i * (W - L - R) / (data.length - 1), y = v => T + (1 - v / top) * (H - T - B);
  const pts = data.map((v,i) => [x(i), y(v)]);
  const every = days === 7 ? 1 : W < 520 ? 10 : 5;
  let s = [0,top/2,top].map(v => `<path d="M${L} ${y(v)}H${W-R}" stroke="#e8e6e5"/><text x="0" y="${y(v)+4}">${v}</text>`).join('');
  data.forEach((v,i) => { const back = data.length - 1 - i; if (back % every === 0 && x(i) > L + 18) s += `<text x="${Math.min(x(i), W - R)}" y="${H-4}" text-anchor="${back ? 'middle' : 'end'}">${back ? label(back) : 'Today'}</text>`; });
  s += `<path d="${path(pts)}L${x(data.length-1)} ${y(0)}L${L} ${y(0)}Z" fill="#3ba6f1" opacity=".1"/><path d="${path(pts)}" fill="none" stroke="#0c0a09" stroke-width="1.5" stroke-linejoin="round"/>`;
  if (hover >= 0) {
    const [px,py] = pts[hover], bx = Math.max(L, Math.min(px - 70, W - 142)), by = py > 66 ? py - 46 : py + 14;
    s += `<path d="M${px} ${T}V${H-B}" stroke="#a8a29e"/><circle cx="${px}" cy="${py}" r="4" fill="#fff" stroke="#0c0a09" stroke-width="1.5"/><rect x="${bx}" y="${by}" width="140" height="32" rx="6" fill="#1c1917"/><text x="${bx+70}" y="${by+20}" text-anchor="middle" style="fill:#fff">${label(data.length-1-hover)}: ${data[hover]} questions</text>`;
  }
  svg.innerHTML = s;
}
function drawOverview() {
  const sum = series().reduce((a,b) => a + b, 0), month = days === 30, p = month ? 0 : 1, c = CHANNELS[channel] || OVERALL;
  const queue = WAITING.filter(w => channel === 'all' || w[2] === channel);
  $('#live').textContent = queue.length + ' waiting now';
  el.innerHTML = `<div class="kpis">${[['New questions',fmt(sum),`Last ${days} days`],['First reply',c.reply[p],'Typical wait'],['Solved',fmt(sum*.96),'96% of new questions'],['Satisfied',c.happy[p],'Of those who rated']].map(([a,b,t]) => `<div>${a}<strong>${b}</strong><small>${t}</small></div>`).join('')}</div>
    <svg class="chart" id="line" role="img" aria-label="New questions a day over the last ${days} days, quieter at weekends"></svg>
    <div class="lists">${bars('What people ask about', split(TOPICS,'topics'))}${bars('Answered by', split(TEAM,'team'))}${bars('Waiting longest', queue.slice(0,5).map(([n,m]) => [n,m,m+' min']))}</div>`;
  drawLine();
  const svg = $('#line'), move = e => { const r = svg.getBoundingClientRect(); drawLine(Math.max(0, Math.min(days - 1, Math.round((e.clientX - r.left - 34) / (r.width - 42) * (days - 1))))); };
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointerleave', () => drawLine());
}
function pick(c, focus) {
  channel = c;
  $$('#tabs button').forEach(b => { const on = b.dataset.channel === c; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  el.setAttribute('aria-labelledby', 'tab-' + c);
  drawOverview();
}
$$('#tabs button').forEach(b => b.addEventListener('click', () => pick(b.dataset.channel)));
$('#tabs').addEventListener('keydown', e => {
  const order = ['all','email','chat','form'], d = { ArrowRight:1, ArrowLeft:-1 }[e.key];
  if (d) { e.preventDefault(); pick(order[(order.indexOf(channel) + d + order.length) % order.length], true); }
});
$$('[data-days]').forEach(b => b.addEventListener('click', () => { days = +b.dataset.days; $$('[data-days]').forEach(o => o.setAttribute('aria-pressed', o === b)); drawOverview(); }));

/* ---------- Week comparison ---------- */
function drawCompare() {
  const svg = $('#compare'), W = svg.clientWidth, H = 200, R = 76, T = 12, B = 28;
  const now = [58,55,52,38,33,14,11], old = [57,54,53,50,48,22,19];
  const x = i => 4 + i * (W - R - 4) / 6, y = v => T + (1 - v / 66) * (H - T - B);
  svg.innerHTML = `<path d="M0 ${H-B}H${W-R}" stroke="#e8e6e5"/>` + ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i) => `<text x="${x(i)}" y="${H-6}" text-anchor="${i ? 'middle' : 'start'}">${d}</text>`).join('')
    + `<path d="${path(old.map((v,i) => [x(i),y(v)]))}" fill="none" stroke="#a8a29e" stroke-width="1.5" stroke-dasharray="3 4"/><path d="${path(now.map((v,i) => [x(i),y(v)]))}" fill="none" stroke="#3ba6f1" stroke-width="2" stroke-linejoin="round"/>`
    + `<circle cx="${x(2)}" cy="${y(52)}" r="4" fill="#fff" stroke="#3ba6f1" stroke-width="2"/><text x="${x(2)+4}" y="${y(52)-12}" text-anchor="start" style="fill:#0c0a09">Article published</text>`
    + `<text x="${x(6)+8}" y="${y(11)+4}" style="fill:#0c0a09">This week</text><text x="${x(6)+8}" y="${y(19)-4}">Last week</text>`;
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
