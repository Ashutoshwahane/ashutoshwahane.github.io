/* Home card: fold, clock, weather, vCard, background. Ported from the approved direction preview v4. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement.style;
  const dev = $('#device'), flap = $('#flap'), real = $('#real'), cover = $('#cover');
  const cloneL = $('#cloneL'), cloneR = $('#cloneR');


  /* ---------- clock ---------- */
  const fmt = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
  const tick = () => {
    const s = fmt.format(new Date());
    $$('.tnow').forEach(n=>n.textContent=s);
    const d = 330 + new Date().getTimezoneOffset(), h = Math.floor(Math.abs(d)/60), m = Math.abs(d)%60;
    const span = (h?h+'h':'') + (m?(h?' ':'')+m+'m':'');
    $$('.tdiff').forEach(n=>n.textContent = d===0 ? 'Same time as you' : `${span} ${d>0?'ahead of':'behind'} you`);
  };
  tick(); setInterval(tick, 15000);

  /* ---------- weather in Mumbai (Open-Meteo, no key) ---------- */
  const WX = {0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',55:'Drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',80:'Showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm'};
  fetch('https://api.open-meteo.com/v1/forecast?latitude=19.08&longitude=72.88&current=temperature_2m,weather_code&timezone=Asia%2FKolkata')
    .then(r=>r.ok?r.json():Promise.reject()).then(j=>{ $$('.wt').forEach(n=>n.textContent=Math.round(j.current.temperature_2m)+'°'); $$('.wx').forEach(n=>n.textContent=WX[j.current.weather_code]||'Now'); })
    .catch(()=>{ $$('.wt').forEach(n=>n.textContent='—'); $$('.wx').forEach(n=>n.textContent='Weather unavailable'); });

  /* ---------- vCard ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-vcf]')) return;
    const card = ['BEGIN:VCARD','VERSION:3.0','N:Wahane;Ashutosh;;;','FN:Ashutosh Wahane','ORG:buildbyashu','TITLE:Solo Dev','EMAIL;TYPE=INTERNET:ashutechtube@gmail.com','TEL;TYPE=CELL:+918888146125','URL:https://ashutoshwahane.dev/','X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/ashutoshwahane/','X-SOCIALPROFILE;TYPE=x:https://x.com/buildbyashu','X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/buildbyashu/','END:VCARD'].join('\r\n');
    const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([card],{type:'text/vcard'})),download:'ashutosh-wahane.vcf'});
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });

  /* ---------- sidebar sections ---------- */
  $$('.nav button').forEach(b => b.addEventListener('click', () => {
    $$('.nav button').forEach(x=>x.setAttribute('aria-current',String(x===b)));
    $$('.panel').forEach(p=>p.hidden = p.id !== 'p-'+b.dataset.panel);
  }));

  /* ---------- fit the device to the window ---------- */
  const mqPhone = matchMedia('(max-width:899px)'), mqRM = matchMedia('(prefers-reduced-motion: reduce)');
  const fit = () => {
    if (mqPhone.matches){ root.setProperty('--k',1); return; }
    root.setProperty('--k', Math.min(1.12, (innerWidth-48)/977, (innerHeight-150)/695).toFixed(4));
  };
  addEventListener('resize', fit); fit();

  /* ---------- the fold ---------- */
  let forceRM = false; const reduced = () => forceRM || mqRM.matches;
  let angle = 180, vel = 0, target = 180, raf = 0, open = false, dragging = false;

  // animation copies of the inner display: same markup, no ids, not focusable
  function syncClones(){
    const html = real.innerHTML.replace(/\sid="/g,' data-cid="');
    cloneL.innerHTML = cloneR.innerHTML = html;
    const src = real.querySelectorAll('[data-scroll]');
    [cloneL, cloneR].forEach(c => c.querySelectorAll('[data-scroll]').forEach((n,i)=>n.scrollTop = src[i] ? src[i].scrollTop : 0));
  }
  function paint(){
    if (mqPhone.matches) return;
    const t = angle/180;
    flap.style.transform = `translateZ(2px) rotateY(${angle}deg)`;
    dev.style.transform = `translateX(${-25*t}%)`;
    shF.style.opacity = angle < 90 ? (angle/90)*.42 : 0;
    shB.style.opacity = angle > 90 ? ((180-angle)/90)*.42 : 0;
    shR.style.opacity = t*.6;
  }
  let pendingFocus = null;
  function doFocus(){ if (pendingFocus === null) return; (pendingFocus ? real.querySelector('.panel:not([hidden]) h2') : unfoldBtn).focus({preventScroll:true}); pendingFocus = null; }
  function settle(){
    dev.dataset.rest = angle === 0 ? 'open' : angle === 180 ? 'closed' : '';
    cap.textContent = angle === 0 ? 'open · esc or the pill folds it' : 'closed · drag the free edge to open';
    if (angle === 0 || angle === 180) doFocus();
  }
  function setOpen(v, focus){
    open = v; dev.dataset.state = v ? 'open' : 'closed';
    unfoldBtn.setAttribute('aria-expanded', String(v));
    real.inert = !v; cover.inert = v;
    live.textContent = v ? 'Card unfolded' : 'Card folded';
    pendingFocus = focus ? v : null;
    if (focus && mqPhone.matches) doFocus();
  }
  function run(){
    cancelAnimationFrame(raf);
    // closed-form critically damped spring: no bounce, immune to dropped frames
    const w = 9.5, x0 = angle - target, B = vel + w*x0, t0 = performance.now();
    const step = now => {
      const t = (now - t0)/1000, e = Math.exp(-w*t), x = (x0 + B*t)*e;
      vel = (B - w*(x0 + B*t))*e;
      if (t > 1.4 || (Math.abs(x) < .15 && Math.abs(vel) < 1)){ angle = target; vel = 0; paint(); settle(); return; }
      angle = Math.max(0, Math.min(180, target + x)); paint(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function go(v, focus){
    if (v === open) return;
    setOpen(v, focus);
    if (mqPhone.matches){
      dev.classList.remove('swing'); void dev.offsetWidth;
      if (v){ dev.classList.add('swing'); }
      scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
      return;
    }
    syncClones(); dev.dataset.rest = '';
    target = v ? 0 : 180;
    if (reduced()){ angle = target; vel = 0; paint(); settle(); dev.animate([{opacity:0},{opacity:1}],{duration:150,easing:'ease-out'}); }
    else run();
  }
  unfoldBtn.onclick = () => go(true, true);
  $('[data-unfold]').onclick = () => go(true, true);
  foldBtn.onclick = () => go(false, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) go(false, true); });

  /* drag the free edge to fold or unfold */
  let armed = false, sx = 0, sy = 0, a0 = 0, lastX = 0, lastT = 0, vx = 0;
  dev.addEventListener('pointerdown', e => {
    if (mqPhone.matches || e.button !== 0 || e.target.closest('a,button')) return;
    armed = true; sx = lastX = e.clientX; sy = e.clientY; a0 = angle; lastT = performance.now(); vx = 0;
  });
  dev.addEventListener('pointermove', e => {
    if (!armed) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!dragging){
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      dragging = true; cancelAnimationFrame(raf); dev.setPointerCapture(e.pointerId);
      syncClones(); dev.dataset.rest = '';
    }
    const half = 488.5 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')), now = performance.now();
    vx = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
    angle = Math.max(0, Math.min(180, a0 + dx / half * 180)); vel = 0; paint();
  });
  const end = () => {
    if (!armed) return; armed = false;
    if (!dragging) return; dragging = false;
    const half = 488.5 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k'));
    const want = Math.abs(vx) > .4 ? vx < 0 : angle < 90;
    vel = vx * 180 / half * 1000 * .6;
    if (want !== open) setOpen(want, false);
    target = want ? 0 : 180;
    reduced() ? (angle = target, paint(), settle()) : run();
  };
  dev.addEventListener('pointerup', end); dev.addEventListener('pointercancel', end);
  mqPhone.addEventListener('change', () => { flap.style.transform = dev.style.transform = ''; angle = target = open ? 0 : 180; fit(); paint(); settle(); });

  /* ---------- background: a dot field with one slow travelling light ---------- */
  const cv = $('#bg'), cx = cv.getContext('2d');
  let bgColor = '#DCDCE0', bgOn = true, W = 0, H = 0, dpr = 1, lastDraw = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W*dpr; cv.height = H*dpr; cx.setTransform(dpr,0,0,dpr,0,0); draw(0); };
  function draw(t){
    cx.clearRect(0,0,W,H); cx.fillStyle = bgColor;
    const gap = 26, ph = t/1000 * (2*Math.PI/16);   // one pass every 16 s
    for (let y = gap/2; y < H; y += gap) for (let x = gap/2; x < W; x += gap){
      const wave = Math.sin((x*.55 + y)/340 - ph), lift = wave > 0 ? wave*wave*wave : 0;
      cx.globalAlpha = .06 + .13*lift;
      cx.fillRect(x-1, y-1, 2, 2);
    }
    cx.globalAlpha = 1;
  }
  function loop(now){
    if (bgOn && !reduced() && !document.hidden && now - lastDraw > 40){ draw(now); lastDraw = now; }
    requestAnimationFrame(loop);
  }
  addEventListener('resize', size);
  // start the background after the page has settled so it never competes with first paint
  addEventListener('load', () => setTimeout(() => { size(); requestAnimationFrame(loop); }, 1200));


  setOpen(false, false); paint(); settle();
})();
