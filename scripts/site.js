const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const create = (tag, text) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
};

const loadScreen = $('#loader');
const firstFrame = $('#title').decode().catch(() => {});
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
Promise.race([Promise.all([firstFrame,delay(680)]),delay(1600)]).then(() => {
  loadScreen.classList.add('done');
  setTimeout(() => loadScreen.remove(),500);
});

$('#about').textContent = studio.about;
$('time').textContent = new Date().getFullYear();

function linkTo(url, label) {
  const link = create('a',label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}
function makeCard(info) {
  const card = create('article');
  card.className = 'card';
  if (info.photo) {
    const image = create('img');
    image.loading = 'lazy';
    image.src = info.photo;
    image.alt = info.name;
    card.append(image);
  } else {
    const icon = create('span');
    icon.className = 'glyph';
    card.append(icon);
  }
  card.append(create('h3', info.title || info.name || info.role));
  if (info.text || info.name) card.append(create('p',info.text || info.role));
  if (info.link) {
    const profile = linkTo(info.link,'مشاهدهٔ پروفایل ↗');
    profile.className = 'textlink';
    card.append(profile);
  }
  return card;
}
for (const [selector, items] of [['#members',studio.team],['#principles',studio.values]]) {
  for (const info of items) {
    const card = makeCard(info);
    $(selector).append(card);
    if (!info.photo) paintIcon(card.querySelector('.glyph'),info.icon);
  }
}
const contacts = Object.entries(studio.links).filter(([,url]) => url);
if (studio.email) contacts.unshift([studio.email,'mailto:' + studio.email]);
$('#contactText').textContent = contacts.length ? 'برای همکاری یا گفت‌وگو با تیم، از این راه‌ها با ما در تماس باش.' : 'دربارهٔ بازی‌ها یا استودیو سؤالی داری؟ از راهنمای خودکار ما بپرس.';
for (const [label,url] of contacts) {
  const link = linkTo(url,label);
  link.className = 'btn secondary';
  $('#contacts').append(link);
}

// Switching a game rebuilds its media list and discards the previous player.
let gameIndex = 0;
let slide = 0;
const track = $('#track');
function showSlide(index) {
  const count = track.children.length;
  if (!count) return;
  const next = (index + count) % count;
  if (slide !== next) {
    const player = track.children[slide];
    if (player?.tagName === 'VIDEO') player.pause();
    if (player?.tagName === 'IFRAME') player.src = player.src;
  }
  slide = next;
  track.style.transform = 'translateX(-' + slide*100 + '%)';
  [...track.children].forEach((item,i) => {
    item.inert = i !== slide;
    const dot = $('#dots').children[i];
    if (i === slide) dot.setAttribute('aria-current','true');
    else dot.removeAttribute('aria-current');
  });
}
function renderGallery(game) {
  track.replaceChildren();
  $('#dots').replaceChildren();
  if (game.trailer) {
    if (/^https:\/\/(www\.)?aparat\.com\//.test(game.trailer)) {
      const frame = create('iframe');
      frame.title = 'تریلر ' + game.name;
      frame.allowFullscreen = true;
      frame.loading = 'lazy';
      frame.src = game.trailer;
      track.append(frame);
    } else {
      const video = create('video');
      video.controls = true;
      video.playsInline = true;
      video.poster = game.cover;
      video.preload = 'metadata';
      video.src = game.trailer;
      track.append(video);
    }
  }
  game.images.forEach((url,i) => {
    const img = create('img');
    img.loading = 'lazy';
    img.src = url;
    img.alt = game.name + ' — تصویر ' + (i+1).toLocaleString('fa');
    track.append(img);
  });
  const count = track.children.length;
  $('#gallery').hidden = !count;
  $('#watch').hidden = !count;
  $('#dots').hidden = count < 2;
  all('[data-step]').forEach(button => button.hidden = count < 2);
  for (let i=0; i<count; i++) {
    const dot = create('button');
    dot.setAttribute('aria-label','اسلاید ' + (i+1).toLocaleString('fa'));
    dot.onclick = () => showSlide(i);
    $('#dots').append(dot);
  }
  slide = 0;
  showSlide(0);
}
function showGame(index) {
  gameIndex = (index + studio.games.length) % studio.games.length;
  const game = studio.games[gameIndex];
  $('#gameControls').hidden = studio.games.length < 2;
  $('#cover').src = game.cover;
  $('#cover').alt = game.name;
  $('#gameName').textContent = game.name;
  $('#description').textContent = game.description;
  $('#status').textContent = game.status;
  const specs = $('#specs');
  specs.replaceChildren();
  for (const [key,value] of Object.entries({'سبک':game.genre,'پلتفرم':game.platform,'سازنده':'ODDBITS GAMES','قیمت':game.price})) {
    if (!value) continue;
    const pair = create('div');
    pair.append(create('dt',key),create('dd',value));
    specs.append(pair);
  }
  const buy = $('#buy');
  buy.hidden = !game.store;
  buy.textContent = game.button;
  buy.href = game.store;
  renderGallery(game);
}
showGame(0);
all('[data-game-step]').forEach(button => button.onclick = () => showGame(gameIndex + Number(button.dataset.gameStep)));
all('[data-step]').forEach(button => button.onclick = () => showSlide(slide + Number(button.dataset.step)));
$('#gallery').onkeydown = event => {
  if (event.target.tagName === 'VIDEO') return;
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    showSlide(slide + (event.key === 'ArrowRight' ? 1 : -1));
  }
};
let startPoint;
$('#gallery').addEventListener('touchstart', event => {
  startPoint = event.touches[0];
}, {passive:true});
$('#gallery').addEventListener('touchend', event => {
  if (!startPoint) return;
  const dx = event.changedTouches[0].clientX - startPoint.clientX;
  const dy = event.changedTouches[0].clientY - startPoint.clientY;
  if (Math.abs(dx) > Math.max(50,Math.abs(dy)*1.5)) showSlide(slide + (dx > 0 ? -1 : 1));
  startPoint = null;
});
$('#watch').onclick = () => {
  showSlide(0);
  track.querySelector('video')?.play().catch(() => {});
};

// Menu, scroll progress and reveals
const menu = $('#menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  $('#nav').classList.toggle('open',open);
}
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
const nav = all('nav a,.connect');
const sections = nav.map(link => $(link.hash));
const header = $('#header');
const bar = $('.progress');
let active = -1;
function updateScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const current = scrollY >= max-2 ? sections.length-1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight*.38);
  if (current !== active) {
    nav.forEach(link => link.removeAttribute('aria-current'));
    nav[current]?.setAttribute('aria-current','location');
    active = current;
  }
  header.classList.toggle('solid',scrollY > 26);
  bar.style.transform = 'scaleX(' + Math.max(0,scrollY/Math.max(1,max)) + ')';
}
addEventListener('scroll',updateScroll,{passive:true});
addEventListener('resize',updateScroll);
updateScroll();
if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px 40px'});
  all('.reveal').forEach(section => {
    section.classList.add('waiting');
    observer.observe(section);
  });
}
for (const card of all('.card')) {
  card.onpointermove = event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    const box = card.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    card.style.setProperty('--x',x+'px');
    card.style.setProperty('--y',y+'px');
    card.style.transform = 'perspective(900px) rotateY(' + (x/box.width-.5)*4 + 'deg) rotateX(' + (.5-y/box.height)*4 + 'deg)';
  };
  card.onpointerleave = () => card.removeAttribute('style');
}

// The guide answers locally from the same content as the rest of the page.
const chat = $('#chat');
const messages = $('#messages');
const question = $('#question');
let opener;
function setChat(open) {
  if (open) opener = document.activeElement;
  chat.hidden = !open;
  $('#bubble').setAttribute('aria-expanded',String(open));
  if (open) question.focus({preventScroll:true});
  else opener?.focus({preventScroll:true});
}
$('#ask').onclick = $('#bubble').onclick = () => setChat(true);
$('#close').onclick = () => setChat(false);
document.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return;
  if (!chat.hidden) setChat(false);
  if ($('#nav').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
function reply(text) {
  const q = text.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک');
  const game = studio.games.find(item => q.includes(item.name.toLowerCase())) || studio.games[gameIndex];
  if (/ارتباط|تماس|همکاری|ایمیل|حمایت/.test(q)) return contacts.length ?
    contacts.map(([label,url]) => label === studio.email ? label : label+' '+url).join('\n') : 'هنوز راه ارتباط مستقیم با تیم ثبت نشده. اینجا می‌تونم دربارهٔ بازی و استودیو توضیح بدم.';
  if (/دانلود|خرید|قیمت|نصب/.test(q)) return game.store ?
    [game.name,game.price,'در بخش جزئیات بازی روی «'+game.button+'» بزن.'].filter(Boolean).join('\n') :
    'برای '+game.name+' هنوز لینک دریافت ثبت نشده. پیش‌نمایش رو در بخش بازی‌ها ببین.';
  if (/اعضا|تیم|سازنده|احمد|عارف|گرافیک|برنامه.?نویس|طراح/.test(q)) return studio.team.map(member => [member.name,member.role].filter(Boolean).join(' — ')).join('\n');
  if (/استودیو|درباره|oddbits/.test(q)) return studio.about;
  if (/بازی|تریلر|پروژه|game/.test(q) || q.includes(game.name.toLowerCase())) return [game.name+' · '+game.status,game.description,game.platform].join('\n');
  if (/سلام|درود|hello/.test(q)) return 'سلام! دوست داری از بازی‌ها بگم یا تیم؟';
  return 'جواب این سؤال رو ندارم. می‌تونی دربارهٔ بازی، دانلود، تیم یا ارتباط با ما بپرسی.';
}
function send(text) {
  if (!text.trim()) return;
  const mine = create('p',text);
  mine.className = 'mine';
  const answer = create('p','•••');
  messages.append(mine,answer);
  messages.scrollTop = messages.scrollHeight;
  setTimeout(() => {
    answer.textContent = reply(text);
    messages.scrollTop = messages.scrollHeight;
  },360);
}
messages.append(create('p','سلام، من بیتم! راهنمای خودکار ODDBITS GAMES. چه سؤالی داری؟'));
for (const label of ['بازی‌ها','دانلود','تیم','تماس']) {
  const chip = create('button',label);
  chip.onclick = () => send(label);
  $('#chips').append(chip);
}
$('#form').onsubmit = event => {
  event.preventDefault();
  send(question.value);
  question.value = '';
  question.focus();
};

// An optional short retro button sound, silent until opted in.
const sound = $('#sound');
let audio;
let audible = false;
if (!window.AudioContext) sound.hidden = true;
sound.onclick = () => {
  audio ??= new AudioContext();
  audible = !audible;
  sound.setAttribute('aria-pressed',String(audible));
  paintIcon(sound.firstElementChild,audible ? 'sound' : 'mute');
};
document.addEventListener('click',event => {
  if (!audible || !event.target.closest('button,a')) return;
  if (audio.state === 'suspended') audio.resume();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const t = audio.currentTime;
  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(640,t);
  oscillator.frequency.exponentialRampToValueAtTime(980,t+.065);
  gain.gain.setValueAtTime(.025,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.08);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(t);
  oscillator.stop(t+.09);
});
