// Natalia's address for custom orders. While it is empty the page shows a marked blank.
const EMAIL = '';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = {get(k){try{return JSON.parse(localStorage.getItem('asr-'+k))}catch{return null}}, set(k,v){try{localStorage.setItem('asr-'+k,JSON.stringify(v))}catch{}}};
const byId = id => PRODUCTS.find(p => p.id === id);
const etsy = p => 'https://www.etsy.com/listing/' + p.e;
const isCustom = p => p.custom ?? GROUPS.find(g => g.id === p.g)?.custom ?? false;
const T = {
  en:{add:'Add to basket',order:'Order one like this',madeFor:'Made to order from your photos',ready:'Handmade in Lviv',all:n=>`Show all ${n}`,empty:'Your basket is empty. Everything in the shop is made by hand, so take your time.',remove:'Remove',etsy:'Buy on Etsy',need:'Please add your name and a full email address so Natalia can reply.',sent:'This is a preview, so the request was not sent. To order today, write to Natalia on Etsy:',write:'message ArtSilkRibbon',like:n=>`I would like something like “${n}”.`,mail:'address to be added',photos:n=>n?`Add more photos (${n} of 5)`:'Add photos',bad:n=>`“${n}” is not a photo we can open. Use JPG, PNG or WebP.`,big:n=>`“${n}” is larger than 20 MB.`,max:'Five photos is the most you can add.',prev:'Previous month',next:'Next month',pick:'Pick a day'},
  ua:{add:'Додати в кошик',order:'Замовити такий',madeFor:'На замовлення за вашими фото',ready:'Ручна робота, Львів',all:n=>`Показати всі ${n}`,empty:'Кошик порожній. Усе в крамниці зроблено руками, тож не поспішайте.',remove:'Прибрати',etsy:'Купити на Etsy',need:'Вкажіть ім’я та повну адресу пошти, щоб Наталія могла відповісти.',sent:'Це макет, тому запит не надіслано. Щоб замовити зараз, напишіть Наталії на Etsy:',write:'повідомлення для ArtSilkRibbon',like:n=>`Хочу щось подібне до «${n}».`,mail:'адресу буде додано',photos:n=>n?`Додати ще (${n} з 5)`:'Додати фото',bad:n=>`«${n}» не відкривається як фото. Підійдуть JPG, PNG або WebP.`,big:n=>`«${n}» більше за 20 МБ.`,max:'Можна додати щонайбільше п’ять фото.',prev:'Попередній місяць',next:'Наступний місяць',pick:'Виберіть день'}
};
let lang = store.get('lang') || (/^uk/.test(navigator.language) ? 'ua' : 'en');
let bag = (store.get('bag') || []).filter(byId), open = new Set(), current = null;

/* shop */
function drawShop(){
  $('#tabs').innerHTML = [...GROUPS.map(g => `<a href="#${g.id}">${g[lang][0]}</a>`), `<a href="#picture">${lang==='ua'?'Картини':'Pictures'}</a>`].join('');
  $('#groups').innerHTML = GROUPS.map(g => {
    const list = PRODUCTS.filter(p => p.g === g.id), few = open.has(g.id) ? list : list.slice(0, 8);
    return `<section class="group" id="${g.id}"><h2>${g[lang][0]}</h2><p>${g[lang][1]}</p><div class="grid">${few.map(p =>
      `<button type="button" class="card" data-open="${p.id}"><span class="shot"><img loading="lazy" src="img/s/${p.i[0]}.webp" width="640" height="640" alt=""></span><strong>${p[lang][0]}</strong><span class="m"><span>${p[lang][2]}</span><b>$${p.p}</b></span></button>`).join('')}</div>${
      few.length < list.length ? `<button type="button" class="btn more" data-more="${g.id}">${T[lang].all(list.length)}</button>` : ''}</section>`;
  }).join('');
  watchTabs();
}
let tabsIO;
function watchTabs(){
  tabsIO?.disconnect();
  tabsIO = new IntersectionObserver(es => es.forEach(e => {
    if(!e.isIntersecting) return;
    $$('#tabs a').forEach(a => {const on = a.hash === '#' + e.target.id; on ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current');
      if(on) $('#tabs').scrollTo({left:a.offsetLeft - 20, behavior: still ? 'auto' : 'smooth'})});
  }), {rootMargin:'-35% 0px -60% 0px'});
  $$('.group').forEach(g => tabsIO.observe(g));
}

/* product window */
function drawItem(){
  if(!current) return;
  const p = current, t = T[lang], c = isCustom(p);
  $('#iName').textContent = p[lang][0]; $('#iPrice').textContent = '$' + p.p; $('#iText').textContent = p[lang][1];
  $('#iMeta').textContent = [c ? t.madeFor : t.ready, p[lang][2]].filter(Boolean).join('. ') + '.';
  $('#iAdd').textContent = c ? t.order : t.add; $('#iEtsy').href = etsy(p); $('#iImg').alt = p[lang][0];
}
function showItem(id){
  current = byId(id); drawItem(); $('#iImg').src = `img/${current.i[0]}.webp`;
  $('#iThumbs').innerHTML = current.i.length > 1 ? current.i.map((n,k) => `<button type="button" data-img="${n}" aria-pressed="${!k}" aria-label="${k+1}"><img src="img/${n}.webp" alt=""></button>`).join('') : '';
  $('#item').showModal(); $('#item').scrollTop = 0;
}

/* basket */
function drawBag(){
  const t = T[lang];
  $('#count').textContent = bag.length; $('#bagEnd').hidden = !bag.length;
  $('#sum').textContent = '$' + bag.reduce((s,id) => s + byId(id).p, 0);
  $('#bagList').innerHTML = bag.length ? bag.map((id,k) => {const p = byId(id);
    return `<div class="line"><img src="img/s/${p.i[0]}.webp" alt=""><div><strong>${p[lang][0]}</strong><a href="${etsy(p)}" target="_blank" rel="noopener">${t.etsy}</a><button type="button" data-del="${k}">${t.remove}</button></div><b>$${p.p}</b></div>`}).join('') : `<p>${t.empty}</p>`;
  store.set('bag', bag);
}

/* language: English lives in the HTML, Ukrainian in data-ua attributes */
const texts = $$('[data-ua]').map(e => [e, e.innerHTML, e.dataset.ua]);
const attrs = [['alt','data-ua-alt'],['aria-label','data-ua-aria']].flatMap(([a,d]) => $$(`[${d}]`).map(e => [e, a, e.getAttribute(a), e.getAttribute(d)]));
function setLang(l){
  lang = l; store.set('lang', l); document.documentElement.lang = l === 'ua' ? 'uk' : 'en';
  texts.forEach(([e,en,ua]) => e.innerHTML = l === 'ua' ? ua : en);
  attrs.forEach(([e,a,en,ua]) => e.setAttribute(a, l === 'ua' ? ua : en));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('#mail').textContent = EMAIL || T[l].mail; if(EMAIL) $('#mail').href = 'mailto:' + EMAIL;
  $('#err').textContent = $('#sent').textContent = ''; drawThumbs(); drawCal(); drawShop(); drawBag(); drawItem();
}

/* order form */
// Photos: the first bytes must be those of a JPG, PNG or WebP, then the picture is redrawn and saved as a new JPG.
// Only the redrawn copy is kept, so nothing hidden in the original file travels further. The server must repeat this check.
let photos = [];
const isPhoto = b => (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) || (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) || (String.fromCharCode(...b.slice(0,4)) === 'RIFF' && String.fromCharCode(...b.slice(8,12)) === 'WEBP');
async function clean(file){
  if(!isPhoto(new Uint8Array(await file.slice(0,12).arrayBuffer()))) throw 0;
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try{await im.decode()} finally {URL.revokeObjectURL(u)}
  const s = Math.min(1, 2000/Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(im.naturalWidth*s); c.height = Math.round(im.naturalHeight*s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height);
  const blob = await new Promise(r => c.toBlob(r,'image/jpeg',.88)); if(!blob) throw 0;
  return {blob, url:URL.createObjectURL(blob)};
}
function drawThumbs(){
  $('#thumbs').innerHTML = photos.map((p,k) => `<span><img src="${p.url}" alt=""><button type="button" data-unphoto="${k}" aria-label="${T[lang].remove}">×</button></span>`).join('');
  $('#dropText').textContent = T[lang].photos(photos.length);
}
$('#fPhoto').addEventListener('change', async e => {
  const t = T[lang], files = [...e.target.files]; let msg = ''; e.target.value = '';
  for(const f of files){
    if(photos.length > 4){msg = t.max; break}
    if(f.size > 20e6){msg = t.big(f.name); continue}
    try{photos.push(await clean(f)); drawThumbs()} catch {msg = t.bad(f.name)}
  }
  $('#photoErr').textContent = msg; drawThumbs();
});

/* date: a small calendar of our own, shown only when there is a date to meet */
const now0 = new Date(), today = new Date(now0.getFullYear(), now0.getMonth(), now0.getDate());
let month = new Date(today.getFullYear(), today.getMonth(), 1), day = null;
function drawCal(){
  const t = T[lang], loc = lang === 'ua' ? 'uk' : 'en-US', first = lang === 'ua' ? 1 : 0, y = month.getFullYear(), m = month.getMonth();
  const names = [...Array(7)].map((_,i) => new Date(2023,0,1 + first + i).toLocaleDateString(loc,{weekday:'short'}));
  const lead = (month.getDay() - first + 7)%7, count = new Date(y,m+1,0).getDate();
  $('#cal').hidden = !$('#d2').checked;
  $('#cal').innerHTML = `<div class="cal-top"><button type="button" data-month="-1" aria-label="${t.prev}" ${month <= today ? 'disabled' : ''}>‹</button><b aria-live="polite">${month.toLocaleDateString(loc,{month:'long'})} ${y}</b><button type="button" data-month="1" aria-label="${t.next}">›</button></div>
<div class="cal-grid">${names.map(n => `<i>${n}</i>`).join('')}${'<span></span>'.repeat(lead)}${[...Array(count)].map((_,i) => {const d = new Date(y,m,i+1);
  return `<button type="button" data-day="${i+1}" ${d < today ? 'disabled' : ''} aria-pressed="${+d === +day}">${i+1}</button>`}).join('')}</div>
<p>${day ? day.toLocaleDateString(loc,{day:'numeric',month:'long',year:'numeric',weekday:'long'}) : t.pick}</p>`;
}
$$('[name=when]').forEach(r => r.addEventListener('change', drawCal));
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const t = T[lang], bad = !$('#fName').value.trim() ? $('#fName') : !/^\S+@\S+\.\S+$/.test($('#fMail').value) ? $('#fMail') : null;
  $('#err').textContent = bad ? t.need : ''; $('#sent').textContent = '';
  if(bad) return bad.focus();
  const a = Object.assign(document.createElement('a'), {href:'https://www.etsy.com/shop/ArtSilkRibbon', target:'_blank', rel:'noopener', textContent:t.write});
  $('#sent').append(t.sent + ' ', a);
});

/* a picture that failed to load is asked for again, up to three times */
document.addEventListener('error', e => {
  const i = e.target, n = +(i.dataset?.try || 0); if(i.tagName !== 'IMG' || n > 2 || i.src.startsWith('blob:')) return;
  i.dataset.try = n + 1; const src = i.src.split('?')[0]; setTimeout(() => {i.loading = 'eager'; i.src = src + '?r=' + (n + 1)}, 600*(n + 1));
}, true);

/* clicks */
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if(e.target.matches('dialog')) return e.target.close(); if(!b) return;
  const d = b.dataset;
  if(d.open) showItem(d.open);
  if(d.lang) setLang(d.lang);
  if('close' in d) b.closest('dialog').close();
  if(d.img){$('#iImg').src = `img/${d.img}.webp`; $$('#iThumbs button').forEach(x => x.setAttribute('aria-pressed', x === b))}
  if(d.more){const n = $$(`#${d.more} .card`).length; open.add(d.more); drawShop(); $$(`#${d.more} .card`)[n].focus({preventScroll:true})}
  if(d.unphoto){URL.revokeObjectURL(photos[d.unphoto].url); photos.splice(+d.unphoto,1); drawThumbs()}
  if(d.month){month = new Date(month.getFullYear(), month.getMonth() + +d.month, 1); drawCal(); $(`[data-month="${d.month}"]:not(:disabled)`)?.focus({preventScroll:true})}
  if(d.day){day = new Date(month.getFullYear(), month.getMonth(), +d.day); drawCal(); $(`[data-day="${d.day}"]`).focus({preventScroll:true})}
  if(d.del){bag.splice(+d.del,1); drawBag()}
  if(d.x){$('#cmpA').src = `img/x${d.x}a.webp`; $('#cmpB').src = `img/x${d.x}b.webp`; $$('.picks button').forEach(x => x.setAttribute('aria-pressed', x === b)); sweep()}
  if(b.closest('#nav')){$('#nav').classList.remove('on'); $('#menu').setAttribute('aria-expanded',false)}
});
$('#menu').addEventListener('click', () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('on')));
$('#openBasket').addEventListener('click', () => $('#bag').showModal());
$('#iAdd').addEventListener('click', () => {
  $('#item').close();
  if(isCustom(current)){
    $('#w' + {bouquets:0,pendants:1,children:3}[current.g]).checked = true; $('#fText').value = T[lang].like(current[lang][0]);
    $('#order').scrollIntoView();
  } else {bag.push(current.id); drawBag(); $('#bag').showModal()}
});

/* compare: one slow sweep shows that the picture can be dragged */
let run = 0;
const setX = v => {$('#cmp').style.setProperty('--x', v + '%'); $('#cmpR').value = v};
$('#cmpR').addEventListener('input', e => {run++; setX(+e.target.value)});
function sweep(){
  if(still) return setX(50);
  const id = ++run, t0 = performance.now();
  (function f(t){if(id !== run) return; const k = Math.max(0, Math.min(1,(t - t0)/2600)), s = 1 - (1 - k)**3; setX(96 - 46*s); if(k < 1) requestAnimationFrame(f)})(t0);
}
const cmpIO = new IntersectionObserver(es => {if(es[0].isIntersecting){cmpIO.disconnect(); sweep()}}, {threshold:.45});
cmpIO.observe($('#cmp'));

setLang(lang);
}
