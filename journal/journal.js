(function () {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('hero-field');
  const ctx = canvas.getContext('2d');
  const mouse = { x: -9999, y: -9999 };
  const ENERGY = 0.6;
  let W = 0, H = 0, t = 0, frame = 0, previous = 0;
  let inView = true;

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var rows = 42, pad = H * 0.14;
    for (var i = 0; i < rows; i++) {
      var f = i / (rows - 1);
      var baseY = pad + f * (H - pad * 2);
      var center = 1 - Math.abs(f - 0.5) * 2;
      ctx.beginPath();
      for (var x = -10; x <= W + 10; x += 12) {
        var n = Math.sin(x * 0.0035 + t * 2 + i * 0.35) * 0.6
              + Math.sin(x * 0.0011 - t * 1.2 + i * 0.18) * 1.1
              + Math.sin(x * 0.0072 + t * 0.7 - i * 0.5) * 0.25;
        var y = baseY + n * 14 * (0.3 + center) * (0.35 + ENERGY);
        var dx = x - mouse.x, dy = baseY - mouse.y;
        var d2 = dx * dx + dy * dy;
        var push = Math.exp(-d2 / 26000) * 46 * (0.4 + ENERGY);
        y += (dy > 0 ? push : -push);
        if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(244,241,234,' + (0.035 + center * 0.085).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    // Keep the original 60 Hz pace on high-refresh displays.
    const elapsed = now - previous;
    if (previous && elapsed < 1000 / 60 - 1) return;
    if (previous) t += Math.min(elapsed, 64) * 0.00027;
    previous = now;
    draw();
  }
  function animate() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (inView && !document.hidden && !motion.matches) {
      frame = requestAnimationFrame(tick);
    }
  }
  if (ctx) {
    fit();
    new ResizeObserver(fit).observe(canvas);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      animate();
    }).observe(canvas);
    document.addEventListener('visibilitychange', animate);
    motion.addEventListener('change', () => {
      mouse.x = mouse.y = -9999;
      draw();
      animate();
    });
    window.addEventListener('mousemove', event => {
      if (!inView || motion.matches) return;
      mouse.x = event.clientX;
      mouse.y = event.clientY - canvas.getBoundingClientRect().top;
    });
  }
})();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
for(const video of document.querySelectorAll('video')){
  const button=video.closest('figure').querySelector('button');
  let automatic=true, visible=false;
  function label(){
    button.textContent=video.ended?'↻ Replay':video.paused?'▷ Play':'Ⅱ Pause';
  }
  function play(){
    video.play().catch(error=>{
      if(error.name!=='AbortError'){video.controls=true;label()}
    })
  }
  function update(){
    if(!visible||document.hidden)video.pause();
    else if(automatic&&!reduce.matches&&!video.ended)play();
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.45;update()
  },{threshold:[0,.45]}).observe(video);
  document.addEventListener('visibilitychange',update);
  reduce.addEventListener('change',()=>{if(reduce.matches)video.pause();else update()});
  button.onclick=()=>{
    automatic=false;
    if(video.paused){if(video.ended)video.currentTime=0;play()}else video.pause();
  };
  ['play','pause','ended'].forEach(e=>video.addEventListener(e,label));
  video.controls=false;button.hidden=false;label();
}
const dialog=document.querySelector('dialog');
if(dialog?.showModal){
 const view=dialog.querySelector('.viewer'),img=view.querySelector('img'),zoom=dialog.querySelector('.zoomButton');
 function setZoom(on){
   view.classList.toggle('zoom',on);
   zoom.textContent=on?'Fit image':'Zoom in';
   view.scrollTo(0,0);
 }
 zoom.onclick=img.onclick=()=>setZoom(!view.classList.contains('zoom'));
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 document.querySelectorAll('figure a').forEach(link=>{
  link.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const thumb=link.querySelector('img');
    img.style.setProperty('--width',Math.max(420,Number(thumb.getAttribute('width')))+'px');
    img.src=link.href;img.alt=thumb.alt;
    dialog.showModal();setZoom(false);
  };
 });
}
