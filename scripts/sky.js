// A field of light samples on a folded surface. Render only while it is in view.
function mountField(canvas, hero) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const ripples = [];
  const title = document.querySelector('.lockup');
  let width, height, density, stars, columns, rows;
  let visible = false;
  let frame = 0;
  let last = 0;
  let time = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    density = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = Math.round(width*density);
    canvas.height = Math.round(height*density);
    ctx.scale(density,density);
    columns = Math.min(480,Math.ceil(width / (width < 700 ? 2.4 : 3.2)));
    rows = hero ? 88 : 34;
    // Keep the distribution stable through viewport changes.
    let seed = 59;
    function random() {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647;
    }
    stars = Array.from({length:hero ? Math.floor(width*.14) : 0}, () => ({
      x:random(), y:random(), depth:random(), phase:random()*Math.PI*2
    }));
    if (visible) draw();
  }

  function dust() {
    ctx.fillStyle = '#fff';
    for (const point of stars) {
      const z = point.depth;
      const x = point.x*width + z*(Math.sin(time*.22+point.phase)*8 - pointer.x*14);
      const y = point.y*height + z*(Math.cos(time*.19+point.phase)*9 - pointer.y*10);
      const radius = .28 + z*z*.84;
      ctx.globalAlpha = (.14+.23*z)*(1+.63*Math.cos(time*.85+point.phase));
      ctx.beginPath();
      ctx.arc(x,y,radius,0,Math.PI*2);
      ctx.fill();
    }
  }

  function draw() {
    ctx.clearRect(0,0,width,height);
    dust();
    const t = time*.42;
    const amplitude = hero ? Math.min(height*.16, width*.22) : height*.25;
    const baseline = hero ? height*.731 : height*.52;
    const offset = pointer.x*.27;
    const colors = ['#888','#aaa','#ddd','#fff'];
    const step = width/columns;
    const scroll = hero ? Math.min(1,scrollY/height) : 0;
    for (let row=0; row<rows; row++) {
      const z = row/(rows-1);
      const spacing = step*(.58+z*1.22);
      const shift = Math.sin(z*3+t*.72)*12 + pointer.x*30*z;
      const phase = 5*z + t;
      const base = baseline + amplitude*(2.18*z*z - .32 + pointer.y*.16*z + scroll*z*.64);
      const glow = Math.pow(Math.sin(z*6.4 + t*.6),6);
      const radius = (.63 + z*1.6) * (width<700 ? .8 : 1);
      const fade = Math.min(1,z*10+.08) * (1-z*.55);
      const count = Math.ceil(width/spacing)+2;
      ctx.fillStyle = colors[Math.floor(3.9*glow)];
      ctx.globalAlpha = (.35+.64*glow)*fade;
      for (let col=0; col<count; col++) {
        const x = (col-1)*spacing + (shift%spacing);
        const u = x/width;
        const edge = (u-.5)*2;
        const swell = Math.sin(u*6.2 + phase + offset);
        const fold = Math.cos(u*10.4 - z*5 + t*.67 - offset);
        const wave = .48*swell + .32*fold + .12*Math.sin(u*14+z*6-t*.75);
        let y = base + amplitude*(wave - .55*edge*edge + .18);
        for (const pulse of ripples) {
          const age = time - pulse.start;
          const distance = Math.hypot(x-pulse.x,(y-pulse.y)*1.3);
          const d = (distance-age*width*.58)/48;
          if (Math.abs(d)<3) y += 14*Math.cos(d*2.7)*Math.exp(-d*d*.6)*(1-age/2);
        }
        const size = radius*(1 + .26*fold);
        ctx.fillRect(x,y,size,size);
      }
    }
    ctx.globalAlpha = 1;
    if (hero) {
      title.style.transform = 'perspective(1200px) translate3d(' + (pointer.x*6) + 'px,' +
        (pointer.y*4-scroll*height*.12) + 'px,0) rotateY(' + (pointer.x*2.3) + 'deg) rotateX(' + (-pointer.y*2.2) + 'deg)';
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now-last < 31) return;
    time += Math.min(.07,(now-last)/1000);
    last = now;
    pointer.x += (pointer.tx - pointer.x)*.085;
    pointer.y += (pointer.ty - pointer.y)*.085;
    while (ripples.length && time-ripples[0].start>2) ripples.shift();
    draw();
  }
  function update() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (motion.matches) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else {
      draw();
      if (hero) title.style.transform = '';
    }
  }
  if (hero) {
    const home = canvas.parentElement;
    home.addEventListener('pointermove',event => {
      if (event.pointerType !== 'mouse') return;
      pointer.tx = event.clientX/width*2-1;
      pointer.ty = event.clientY/height*2-1;
    });
    home.addEventListener('pointerleave',() => {
      pointer.tx = pointer.ty = 0;
    });
    home.addEventListener('pointerdown',event => {
      if (!motion.matches || event.target.closest('button,a')) return;
      if (ripples.length===3) ripples.shift();
      ripples.push({x:event.clientX, y:event.clientY-home.getBoundingClientRect().top, start:time});
    });
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',update);
}
mountField(document.getElementById('sky'),true);
mountField(document.getElementById('tide'),false);
