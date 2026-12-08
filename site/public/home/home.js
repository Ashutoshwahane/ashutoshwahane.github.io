/* Home card: fold, clock, weather, vCard, background (direction v4) + drill-in navigation stack (approved preview drill-in v1, 2026-12-02). */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement.style;
  const dev = $('#device'), flap = $('#flap'), real = $('#real'), cover = $('#cover');
  const cloneL = $('#cloneL'), cloneR = $('#cloneR'), inner = $('#inner'), detail = $('#detail');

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

  /* ---------- fit the device to the window ---------- */
  const mqPhone = matchMedia('(max-width:899px)'), mqRM = matchMedia('(prefers-reduced-motion: reduce)');
  const fit = () => {
    if (mqPhone.matches){ root.setProperty('--k',1); return; }
    root.setProperty('--k', Math.min(1.12, (innerWidth-48)/977, (innerHeight-150)/695).toFixed(4));
  };
  addEventListener('resize', fit); fit();

  /* ---------- the fold ---------- */
  const slow = 1; const reduced = () => mqRM.matches;
  let angle = 180, vel = 0, target = 180, raf = 0, open = false, dragging = false;

  /* The fold animates two static copies of the inner screen. Building and decoding them on the tap made
     Safari stall for over a second, so they are built ahead of time (idle, hover, focus) and only rebuilt
     when the inner screen changed. */
  let clonesDirty = true, folding = false, warmT = 0;
  function syncClones(){
    if (clonesDirty){
      const html = real.innerHTML.replace(/\sid="/g,' data-cid="').replace(/\sloading="lazy"/g,'');
      cloneL.innerHTML = cloneR.innerHTML = html;
      clonesDirty = false;
    }
    const src = real.querySelectorAll('[data-scroll]');
    [cloneL, cloneR].forEach(c => c.querySelectorAll('[data-scroll]').forEach((n,i)=>n.scrollTop = src[i] ? src[i].scrollTop : 0));
  }
  function prewarm(){
    if (folding || dragging) return;
    syncClones();
    [...real.querySelectorAll('img'), ...cloneL.querySelectorAll('img'), ...cloneR.querySelectorAll('img')].forEach(i => {
      if (i.loading === 'lazy') i.loading = 'eager';
      if (i.decode) i.decode().catch(() => {});
    });
  }
  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, {timeout:1500}) : setTimeout(fn, 200));
  const schedulePrewarm = () => { clearTimeout(warmT); warmT = setTimeout(() => idle(prewarm), 400); };
  // live text (clock, weather) is updated in the copies directly by class, so it never needs a rebuild
  const live_ = n => (n.nodeType === 1 ? n : n.parentElement)?.closest('.tnow,.wt,.wx,.tdiff');
  new MutationObserver(list => {
    if (list.every(m => live_(m.target))) return;
    clonesDirty = true; if (!folding) schedulePrewarm();
  }).observe(real, {subtree:true, childList:true, attributes:true, attributeFilter:['hidden','class','aria-current']});
  addEventListener('load', () => idle(prewarm));
  ['pointerenter','focus','touchstart'].forEach(t => [unfoldBtn, $('[data-unfold]')].forEach(b => b.addEventListener(t, prewarm, {passive:true})));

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
  const topHeading = () => (stack.length ? stack[stack.length-1].el.querySelector('h2') : real.querySelector('.panel:not([hidden]) h2'));
  function doFocus(){ if (pendingFocus === null) return; (pendingFocus ? topHeading() : unfoldBtn).focus({preventScroll:true}); pendingFocus = null; }
  function settle(){
    if (angle === 0 || angle === 180) folding = false;
    dev.dataset.rest = angle === 0 ? 'open' : angle === 180 ? 'closed' : '';
    cap.textContent = angle === 0 ? (stack.length ? 'open · esc or swipe from the edge goes back' : 'open · esc or the pill folds it') : 'closed · drag the free edge to open';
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
    const w = 9.5/slow, x0 = angle - target, B = vel + w*x0, t0 = performance.now();
    const step = now => {
      const t = (now - t0)/1000, e = Math.exp(-w*t), x = (x0 + B*t)*e;
      vel = (B - w*(x0 + B*t))*e;
      if (t > 1.4*slow || (Math.abs(x) < .15 && Math.abs(vel) < 1)){ angle = target; vel = 0; paint(); settle(); return; }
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
    syncClones(); folding = true; dev.dataset.rest = '';
    target = v ? 0 : 180;
    if (reduced()){ angle = target; vel = 0; paint(); settle(); dev.animate([{opacity:0},{opacity:1}],{duration:150,easing:'ease-out'}); }
    else run();
  }
  function openInstant(){ setOpen(true, false); if (!mqPhone.matches){ angle = target = 0; vel = 0; paint(); } settle(); }
  unfoldBtn.onclick = () => go(true, true);
  $('[data-unfold]').onclick = () => go(true, true);
  foldBtn.onclick = () => go(false, true);

  /* drag the free edge to fold or unfold */
  let armed = false, sx = 0, sy = 0, a0 = 0, lastX = 0, lastT = 0, vx = 0;
  dev.addEventListener('pointerdown', e => {
    if (mqPhone.matches || e.button !== 0 || e.target.closest('a,button,.view')) return;
    armed = true; sx = lastX = e.clientX; sy = e.clientY; a0 = angle; lastT = performance.now(); vx = 0;
  });
  dev.addEventListener('pointermove', e => {
    if (!armed) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!dragging){
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      dragging = true; cancelAnimationFrame(raf); dev.setPointerCapture(e.pointerId);
      syncClones(); folding = true; dev.dataset.rest = '';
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
  mqPhone.addEventListener('change', () => { flap.style.transform = dev.style.transform = ''; angle = target = open ? 0 : 180; fit(); paint(); settle(); layoutStack(); });

  /* =====================================================================
     Drill-in: the right pane is a navigation stack, like Settings on iPad.
     Push: new view slides in from the right (350 ms, ease-out), the view
     under it shifts left 30% and dims. Back: button, Esc, or edge swipe.
     ===================================================================== */
  const SECTION_TITLE = {builds:'Latest builds', about:'About', writing:'Writing', links:'Links', contact:'Contact'};
  const HOME_TITLE = document.body.dataset.homeTitle || document.title;
  const DUR = 350, SHIFT = .3, DIM = .22;
  const ease = t => 1 - Math.pow(1 - t, 3.2);              // ease-out, close to UIKit's push curve
  const stack = [];                                          // [{path, el, trigger, scrollY}]
  let section = ($('.nav button[aria-current=true]') || {dataset:{panel:'builds'}}).dataset.panel, histDepth = 0, anim = 0;
  const scrim = Object.assign(document.createElement('div'), {className:'scrim'});
  detail.appendChild(scrim);

  const norm = p => { try { p = new URL(p, location.href).pathname; } catch { return null; } return p.endsWith('/') ? p : p + '/'; };
  const pushURL = path => { history.pushState({path}, '', path); histDepth++; };
  const replaceURL = path => history.replaceState({path}, '', path);
  const current = () => stack.length ? stack[stack.length-1].path : '/';
  const parentPath = () => stack.length > 1 ? stack[stack.length-2].path : '/';
  const rootPanel = () => $('#p-' + section);
  const layerOf = i => i < 0 ? rootPanel() : stack[i].el;      // i = -1 is the section panel
  const titleOf = i => i < 0 ? SECTION_TITLE[section] : stack[i].el.dataset.title;
  const docTitleOf = i => i < 0 ? HOME_TITLE : stack[i].el.dataset.docTitle;
  const backLabel = t => t.length > 18 ? 'Back' : t;

  /* every view is a real page; fetch its server-rendered view once and keep it */
  const cache = new Map();
  function load(path){
    if (!cache.has(path)) cache.set(path, fetch(path, {credentials:'same-origin'})
      .then(r => r.ok ? r.text() : Promise.reject(r.status))
      .then(html => {
        const v = new DOMParser().parseFromString(html, 'text/html').querySelector(`.view[data-path="${CSS.escape(path)}"]`);
        if (!v) throw new Error('no view'); return v;
      })
      .catch(e => { cache.delete(path); throw e; }));
    return cache.get(path);
  }

  /* hook up a view: back button, title bar on scroll, edge swipe; label the back button with what is really underneath */
  function wire(el, i){
    const prev = titleOf(i - 1), btn = el.querySelector('.nb-back');
    btn.setAttribute('href', i ? stack[i-1].path : '/');
    btn.setAttribute('aria-label', 'Back to ' + prev);
    btn.querySelector('span').textContent = backLabel(prev);
    btn.onclick = e => { e.preventDefault(); back(); };
    const sc = el.querySelector('.scroll'), bar = el.querySelector('.navbar'), h = el.querySelector('h2');
    const onScroll = () => {
      if (!el.isConnected) return removeEventListener('scroll', onScroll);
      bar.classList.toggle('solid', mqPhone.matches ? h.getBoundingClientRect().bottom < 60 : sc.scrollTop > h.offsetTop + h.offsetHeight - 70);
    };
    sc.addEventListener('scroll', onScroll, {passive:true}); addEventListener('scroll', onScroll, {passive:true});
    edgeSwipe(el);
  }

  /* place every layer for progress p of the top transition (0 = top fully shown, 1 = top gone) */
  function place(p){
    const n = stack.length; if (!n) return;
    const top = stack[n-1].el, under = layerOf(n-2), w = detail.clientWidth;
    if (mqPhone.matches){ top.style.transform = p ? `translateX(${p*100}%)` : ''; return; }
    under.style.visibility = p === 0 ? 'hidden' : '';     // covered layers paint only while a transition runs
    top.style.transform = p ? `translate3d(${p*w}px,0,0)` : 'none';
    under.style.transform = p === 1 ? '' : `translate3d(${-(1-p)*SHIFT*w}px,0,0)`;
    scrim.style.opacity = (1-p) * DIM;
  }
  function layoutStack(){
    const n = stack.length;
    inner.classList.toggle('pushed', n > 0);
    $$('.panel').forEach(pn => { pn.inert = n > 0; pn.style.transform = ''; pn.style.visibility = ''; });
    stack.forEach((s,i) => {
      s.el.style.zIndex = 2 + i*2; s.el.inert = i < n-1;
      s.el.classList.toggle('top', i === n-1);
      s.el.style.transform = mqPhone.matches || i === n-1 ? '' : `translate3d(${-SHIFT*detail.clientWidth}px,0,0)`;
      s.el.style.visibility = i === n-1 ? '' : 'hidden';
    });
    if (n && !mqPhone.matches) rootPanel().style.transform = `translate3d(${-SHIFT*detail.clientWidth}px,0,0)`;
    if (n) rootPanel().style.visibility = 'hidden';
    scrim.style.zIndex = n*2; scrim.style.opacity = n ? DIM : 0;
  }
  let animEnd = null;                            // finish an in-flight transition at once (rapid taps, rapid Esc)
  function flush(){ if (animEnd){ const f = animEnd; animEnd = null; cancelAnimationFrame(anim); f(); } }
  function tween(from, to, done){
    flush();
    animEnd = () => { place(to); done && done(); };
    if (reduced()){
      place(to); animEnd = null;
      stack[stack.length-1].el.animate([{opacity: to ? 1 : 0},{opacity: to ? 0 : 1}], {duration:150, easing:'ease-out'}).onfinish = done; return;
    }
    const d = DUR * Math.abs(to - from) * slow, t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / Math.max(1, d));
      place(from + (to - from) * ease(t));
      if (t < 1) anim = requestAnimationFrame(step); else { animEnd = null; done && done(); }
    };
    anim = requestAnimationFrame(step);
  }

  async function push(path, {trigger = null, animate = true, hist = 'push'} = {}){
    if (current() === path) return;
    let tpl;
    try { tpl = await load(path); } catch { location.href = path; return; }   // offline or missing: plain navigation
    flush();
    if (current() === path) return;
    const el = document.importNode(tpl, true);
    el.style.visibility = ''; el.classList.remove('top');
    const entry = {path, el, trigger, scrollY};
    stack.push(entry); detail.appendChild(el); wire(el, stack.length - 1); layoutStack();
    if (hist === 'push') pushURL(path); else if (hist === 'replace') replaceURL(path);
    document.title = el.dataset.docTitle; live.textContent = el.dataset.title;
    if (mqPhone.matches) scrollTo({top: real.getBoundingClientRect().top + scrollY - 12, behavior:'auto'});
    if (open && angle === 0) settle();
    if (!animate){ place(0); return; }
    place(1); tween(1, 0, () => { place(0); el.querySelector('h2').focus({preventScroll:true}); });
  }
  function pop({animate = true, from = 0} = {}){
    const n = stack.length; if (!n) return;
    const entry = stack[n-1];
    const finish = () => {
      entry.el.remove(); stack.pop(); layoutStack();
      const under = layerOf(stack.length - 1);
      document.title = docTitleOf(stack.length - 1);
      if (mqPhone.matches){
        scrollTo({top: entry.scrollY, behavior:'auto'});
        if (!reduced()) under.animate([{transform:'translateX(-30%)',opacity:.4},{transform:'none',opacity:1}],{duration:DUR,easing:'cubic-bezier(.2,.9,.3,1)'});
      }
      const f = entry.trigger && entry.trigger.isConnected ? entry.trigger : under.querySelector('h2');
      f && f.focus({preventScroll:true});
      live.textContent = 'Back to ' + titleOf(stack.length - 1);
      if (open && angle === 0) settle();
    };
    if (!animate || mqPhone.matches) return finish();
    tween(from, 1, finish);
  }
  function clearStack(){ flush(); while (stack.length) stack.pop().el.remove(); layoutStack(); document.title = HOME_TITLE; }

  /* back: the button, Esc and the edge swipe all come here */
  function back(){
    if (!stack.length) return;
    if (histDepth > 0) history.back();             // popstate animates, so browser Back and this Back agree
    else { replaceURL(parentPath()); pop(); }
  }
  let ignorePop = false;
  addEventListener('popstate', () => {
    if (ignorePop){ ignorePop = false; return; }
    histDepth = Math.max(0, histDepth - 1); flush();
    const path = norm(location.pathname);
    if (stack.length && parentPath() === path) return pop();
    const i = stack.findIndex(s => s.path === path);
    if (path === '/') return clearStack();
    if (i >= 0){ while (stack.length > i + 1) stack.pop().el.remove(); layoutStack(); document.title = docTitleOf(i); return; }
    if (!open) openInstant();
    push(path, {animate:false, hist:'none'});      // forward
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !open) return;
    if (stack.length) back(); else go(false, true);
  });

  /* taps on anything with data-push; modifier clicks still open the real page */
  const pushable = e => { const a = e.target.closest && e.target.closest('a[data-push]'); return a && a.origin === location.origin ? a : null; };
  document.addEventListener('click', e => {
    const a = pushable(e);
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    push(norm(a.href), {trigger: a});
  });
  const warm = e => { const a = pushable(e); if (a) load(norm(a.href)).catch(() => {}); };
  ['pointerover','focusin','touchstart'].forEach(t => document.addEventListener(t, warm, {passive:true}));

  /* screenshot strip arrows (mouse users; touch just swipes) */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-shots]'); if (!b) return;
    const s = b.closest('.gallery').querySelector('.shots');
    s.scrollBy({left: b.dataset.shots * s.clientWidth * .8, behavior: reduced() ? 'auto' : 'smooth'});
  });

  /* sidebar: switching section clears the stack, as in Settings */
  function selectSection(id){
    section = id;
    $$('.nav button').forEach(x=>x.setAttribute('aria-current',String(x.dataset.panel===id)));
    $$('.panel').forEach(p=>{ p.hidden = p.id !== 'p-'+id; });
  }
  $$('.nav button').forEach(b => b.addEventListener('click', () => {
    clearStack(); selectSection(b.dataset.panel); layoutStack();
    if (location.pathname !== '/') replaceURL('/');
    histDepth = 0;
    if (open && angle === 0) settle();
  }));

  /* interactive back: drag from the left edge of the top view */
  function edgeSwipe(el){
    let on = false, x0 = 0, y0 = 0, p = 0, lx = 0, lt = 0, v = 0, w = 1, decided = false;
    el.addEventListener('pointerdown', e => {
      const r = el.getBoundingClientRect(), k = r.width / el.offsetWidth || 1;
      if (e.button !== 0 || e.clientX - r.left > 32 * k || stack[stack.length-1]?.el !== el) return;
      e.stopPropagation();
      on = true; decided = false; x0 = lx = e.clientX; y0 = e.clientY; lt = performance.now(); w = r.width; p = 0; v = 0;
    });
    el.addEventListener('pointermove', e => {
      if (!on) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!decided){ if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; if (Math.abs(dy) > Math.abs(dx)){ on = false; return; } decided = true; el.setPointerCapture(e.pointerId); flush(); }
      const now = performance.now(); v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
      p = Math.max(0, Math.min(1, dx / w)); place(p); e.stopPropagation();
    });
    const up = e => {
      if (!on) return; on = false; if (!decided) return; e.stopPropagation();
      if (p > .35 || v > .5){
        if (histDepth > 0){ histDepth--; ignorePop = true; history.back(); } else replaceURL(parentPath());
        pop({from:p});
      } else tween(p, 0, () => place(0));
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }

  /* ---------- background: a dot field with one slow travelling light ---------- */
  const cv = $('#bg'), cx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, lastDraw = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W*dpr; cv.height = H*dpr; cx.setTransform(dpr,0,0,dpr,0,0); draw(0); };
  function draw(t){
    cx.clearRect(0,0,W,H); cx.fillStyle = '#DCDCE0';
    const gap = 26, ph = t/1000 * (2*Math.PI/16);
    for (let y = gap/2; y < H; y += gap) for (let x = gap/2; x < W; x += gap){
      const wave = Math.sin((x*.55 + y)/340 - ph), lift = wave > 0 ? wave*wave*wave : 0;
      cx.globalAlpha = .06 + .13*lift; cx.fillRect(x-1, y-1, 2, 2);
    }
    cx.globalAlpha = 1;
  }
  function loop(now){ if (!folding && !reduced() && !document.hidden && now - lastDraw > 40){ draw(now); lastDraw = now; } requestAnimationFrame(loop); }
  addEventListener('resize', () => { size(); if (stack.length) layoutStack(); });
  addEventListener('load', () => setTimeout(() => { size(); requestAnimationFrame(loop); }, 1200));

  /* ---------- start: a subpage arrives with its views already rendered; open the device on them ---------- */
  history.replaceState({path: norm(location.pathname)}, '');
  $$('.detail > .view').forEach(el => { stack.push({path: el.dataset.path, el, trigger:null, scrollY:0}); wire(el, stack.length - 1); });
  if (stack.length){ openInstant(); layoutStack(); } else { setOpen(false, false); paint(); }
  settle();
})();
