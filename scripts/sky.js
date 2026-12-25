// Perspective star field with depth-dependent parallax and pixel sparks.
(() => {
  const scene = document.getElementById('home');
  const canvas = document.getElementById('sky');
  const context = canvas.getContext('2d');
  const logo = scene.querySelector('.lockup');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, stars, sparks = [];
  let visible = true;
  let frame = 0;
  let lastTime = 0;
  const target = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  function resize() {
    width = canvas.width = scene.clientWidth;
    height = canvas.height = scene.clientHeight;
    stars = Array.from({length:Math.min(290,width*.16)}, () => ({
      x: Math.random()*width, y: Math.random()*height,
      z: .6 + Math.random()*2, phase: Math.random()*Math.PI*2
    }));
  }
  function star(x,y,r,color,cross) {
    const size = Math.max(1,Math.round(r));
    x = Math.round(x);
    y = Math.round(y);
    context.fillStyle = color;
    context.fillRect(x,y,size,size);
    if (cross) {
      context.fillRect(x-size,y,size*3,size);
      context.fillRect(x,y-size,size,size*3);
    }
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(.05,(now-lastTime)/1000);
    if (dt < .016) return;
    lastTime = now;
    const time = now*.001;
    pointer.x += (target.x-pointer.x)*.055;
    pointer.y += (target.y-pointer.y)*.055;
    const x = pointer.x, y = pointer.y;
    logo.style.transform = 'perspective(900px) translate3d(' + x*8 + 'px,' +
      (y*6 + Math.sin(time*1.35)*4 - scrollY*.12) + 'px,0) rotateY(' + x*4 +
      'deg) rotateX(' + -y*5 + 'deg)';
    context.clearRect(0,0,width,height);
    for (const point of stars) {
      const night = point.y < height*.57;
      const blink = Math.sin(time*1.7/point.z + point.phase);
      const px = point.x - x*16/point.z + Math.sin(time*.5+point.phase)*(night ? 1 : 16);
      const py = point.y - y*10/point.z + (night ? 0 : blink*14);
      context.globalAlpha = .48 + .42*blink;
      star(px,py,2.1/point.z,night ? '#fff1fd' : '#ffc25e',blink>.86 && point.z<1.1);
    }
    const cycle = time%6;
    if (cycle < 1.15) {
      const start = width*(Math.floor(time/6)%2 ? .4 : .87);
      for (let i=0; i<42; i++) {
        const d = cycle*365-i*2.7;
        context.globalAlpha = (1-i/42)*Math.sin(cycle*Math.PI/1.15);
        star(start-d, height*.035+d*.47, i<3 ? 3 : 1.6,'#ffe0ae');
      }
    }
    sparks = sparks.filter(spark => spark.life>0);
    for (const spark of sparks) {
      spark.vy += 275*dt;
      spark.x += spark.vx*dt;
      spark.y += spark.vy*dt;
      spark.life -= dt;
      context.globalAlpha = Math.max(0,spark.life);
      star(spark.x,spark.y,3,spark.color,spark.life>.5);
    }
    context.globalAlpha = 1;
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      logo.style.transform = '';
      context.clearRect(0,0,width,height);
    } else if (visible && !document.hidden) {
      frame = requestAnimationFrame(draw);
    }
  }
  scene.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse') return;
    target.x = event.clientX/width*2-1;
    target.y = event.clientY/height*2-1;
  });
  scene.addEventListener('pointerleave',() => {
    target.x = target.y = 0;
  });
  scene.addEventListener('pointerdown',event => {
    if (reduced.matches || event.target.closest('button,a')) return;
    for (let i=0; i<24; i++) {
      const angle = Math.random()*Math.PI*2;
      const speed = 45 + Math.random()*165;
      sparks.push({
        x:event.clientX, y:event.clientY-scene.getBoundingClientRect().top,
        vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed-62,
        life:.45+Math.random()*.55, color:i%2 ? '#ffc155' : '#ffebff'
      });
    }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  resize();
  sync();
})();

// A low-resolution field of illuminated tiles below the contact links.
(() => {
  const tide = document.getElementById('tide');
  const ctx = tide.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let inView = false;
  let frame;
  let last = 0;
  function paint(time) {
    frame = requestAnimationFrame(paint);
    if (time-last < 32) return;
    last = time;
    if (tide.width !== tide.clientWidth) tide.width = tide.clientWidth;
    ctx.clearRect(0,0,tide.width,tide.height);
    for (let row=0; row<12; row++) {
      ctx.fillStyle = row%4 === 0 ? '#ffae72' : '#b68aff';
      ctx.globalAlpha = .12 + row*.018;
      for (let x=0; x<tide.width; x+=12) {
        const y = 55 + row*8 + 14*Math.cos(x*.012 + time*.001 + row*.22)
          + 11*Math.sin(x*.019 - time*.0008);
        ctx.fillRect(x, Math.round(y), 2, 2);
      }
    }
  }
  function update() {
    cancelAnimationFrame(frame);
    if (inView && motion.matches && !document.hidden) frame = requestAnimationFrame(paint);
    else ctx.clearRect(0,0,tide.width,tide.height);
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  }).observe(tide);
  motion.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
})();

if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const ring = document.createElement('div');
  ring.className = 'pointer-ring';
  ring.hidden = true;
  ring.setAttribute('aria-hidden','true');
  document.body.append(ring);
  document.addEventListener('pointermove',event => {
    ring.hidden = event.pointerType !== 'mouse' || !!event.target.closest('video,iframe,input');
    ring.style.transform = 'translate(' + event.clientX + 'px,' + event.clientY + 'px)';
    ring.classList.toggle('focus',!!event.target.closest('a,button'));
  });
  document.addEventListener('pointerleave',() => ring.hidden = true);
}
