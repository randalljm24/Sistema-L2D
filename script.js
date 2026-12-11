/* Sistema L2D: movimiento nativo, scroll normal y contenido visible al terminar. */
(() => {
  'use strict';
  const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
  const ease='cubic-bezier(.25,.1,.25,1)', effects=new WeakMap();
  function motion(el,frames,options={}) {
    if(!el?.animate)return;
    effects.get(el)?.cancel();
    const effect=el.animate(frames,{duration:650,easing:ease,fill:'backwards',...options});effects.set(el,effect);return effect;
  }
  const enter=(el,x=0,y=20,delay=0)=>motion(el,[{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'translate(0,0)'}],{delay});
  const sequence=(els,delay=100,gap=120)=>els.forEach((el,i)=>enter(el,0,12,delay+i*gap));
  function draw(path,delay=0){if(!path)return;const l=path.getTotalLength();motion(path,[{strokeDasharray:`${l}`,strokeDashoffset:`${l}`},{strokeDasharray:`${l}`,strokeDashoffset:'0'}],{duration:950,delay});}
  function visual(scope){
    const ad=$('.ad-ui',scope);if(ad)sequence([...ad.children],180,180);
    sequence($$('.brief-lines >*,.content-stack >*,.content-preview >*,.review-ui >*',scope),180,160);
    const messages=$$('.mini-message',scope);
    if(messages.length){
      let cue=$('.typing-cue',scope);if(!cue){cue=document.createElement('span');cue.className='typing-cue';cue.textContent='escribiendo…';cue.setAttribute('aria-hidden','true');cue.style.opacity='0';scope.appendChild(cue);}
      motion(cue,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{opacity:0}],{duration:1200,delay:300,fill:'none'});
      messages.forEach((m,i)=>enter(m,m.classList.contains('reply')?20:-20,10,150+i*650));
    }
    $$('.follow-line',scope).forEach((line,i)=>{enter(line,-20,0,300+i*550);motion($('.ui-dot',line),[{boxShadow:'0 0 0 0 #d7262e00'},{boxShadow:'0 0 0 7px #d7262e55'},{boxShadow:'0 0 0 0 #d7262e00'}],{delay:500+i*550,duration:900});});
    draw($('.booking-check',scope),220);
  }
  const methods=$$('.method-step'),cards=$$('.service-card');
  const seenMethods=new WeakSet();
  function method(step){
    if(seenMethods.has(step))return;
    seenMethods.add(step);
    const options={duration:650,easing:ease};
    const offset=innerWidth<=800?12:20;
    motion($('.method-copy',step),[{opacity:.35,transform:`translateX(${-offset}px)`},{opacity:1,transform:'translateX(0)'}],options);
    motion($('.method-visual',step),[{opacity:.35,transform:`translateX(${offset}px)`},{opacity:1,transform:'translateX(0)'}],{...options,delay:70});
    visual($('.method-visual',step));
  }
  function card(el){
    const d=innerWidth>800?cards.indexOf(el)*180:0;enter(el,0,innerWidth<=800?18:24,d);sequence($$('li',el),d+250,180);
    $$('.assembly-piece',el).forEach((p,i)=>motion(p,[{opacity:0,transform:`translate(${(i-1)*20}px,${i===1?-18:18}px)`},{opacity:1,transform:'translate(0,0)'}],{delay:d+i*180,duration:900}));
    motion($('.signal-dot',el),[{transform:'translateX(0)'},{transform:'translateX(100px)'},{transform:'translateX(0)'}],{duration:2200,delay:d,iterations:2});
    $$('.report-line',el).forEach((p,i)=>draw(p,d+i*220));
  }
  const counter=$('.revenue-value');let counted=false;
  function count(){if(counted)return;counted=true;const start=performance.now();counter.textContent='US$0';function frame(now){const p=Math.min(1,(now-start)/1500);counter.textContent=p===1?'US$50,000+':`US$${Math.round(50000*(1-Math.pow(1-p,3))).toLocaleString('en-US')}`;if(p<1)requestAnimationFrame(frame);}requestAnimationFrame(frame);}
  // Recorrido vertical recuperado, sin paneles sticky ni scroll fijado.
  const track=$('.method-track'),line=$('span',track);let centers=[],ticking=false;
  function updateLine(){ticking=false;const focus=scrollY+innerHeight*.43;const p=Math.max(0,Math.min(1,(focus-centers[0])/(centers.at(-1)-centers[0])));line.style.transform=`scaleY(${p})`;let current=0;centers.forEach((c,i)=>{if(c<=focus)current=i;});methods.forEach((s,i)=>{s.classList.toggle('is-current',i===current);s.classList.toggle('is-past',i<current);});}
  function measure(){centers=methods.map(s=>{const r=$('.step-number',s).getBoundingClientRect();return r.top+scrollY+r.height/2;});const top=$('.method-steps').getBoundingClientRect().top+scrollY;track.style.top=`${centers[0]-top}px`;track.style.height=`${centers.at(-1)-centers[0]}px`;track.style.bottom='auto';updateLine();}
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateLine);}},{passive:true});addEventListener('resize',measure);document.fonts.ready.then(measure);measure();
  // Simulador automático: una interacción tiene prioridad definitiva sobre el temporizador.
  const flowReduce=matchMedia('(prefers-reduced-motion: reduce)');
  const flow=$('.flow-demo'),tabs=$$('[data-flow]'),panels=$$('.flow-panel'),next=$('#flow-next');let active=0,interacted=false,visible=false,timer;
  $('.flow-tabs').hidden=false;$('.flow-controls').hidden=false;flow.classList.add('flow-enhanced');
  function select(index,focus=false,animate=true){
    active=index;tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;});panels.forEach((p,i)=>{p.hidden=i!==index;});
    next.innerHTML=index===3?'Volver al inicio <span aria-hidden="true">↺</span>':'Siguiente etapa <span aria-hidden="true">→</span>';
    if(animate&&!flowReduce.matches){enter($('.flow-explainer',panels[index]),-24,0);enter($('.flow-visual',panels[index]),24,0,100);visual($('.flow-visual',panels[index]));}if(focus)tabs[index].focus({preventScroll:true});
  }
  const stop=()=>{interacted=true;clearTimeout(timer);};
  function auto(){clearTimeout(timer);if(interacted||!visible||document.hidden||flowReduce.matches)return;timer=setTimeout(()=>{select((active+1)%4);auto();},4400);}
  panels.forEach((p,i)=>{p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',tabs[i].id);p.tabIndex=0;});
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>{stop();select(i);});t.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();stop();select(e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:3))%4,true);});});
  next.addEventListener('click',()=>{stop();select((active+1)%4);});flow.addEventListener('click',stop);flow.addEventListener('focusin',stop);select(0,false,false);
  // CSS mantiene la altura sin mediciones ni alternar paneles durante resize.
  flowReduce.addEventListener('change',()=>{if(flowReduce.matches)flow.getAnimations({subtree:true}).forEach(effect=>effect.cancel());auto();});
  // Acordeón suave; details/summary permanece funcional sin JavaScript.
  $$('.faq details').forEach(details=>{let transition;const summary=$('summary',details);summary.addEventListener('click',event=>{
    event.preventDefault();transition?.cancel();const closing=details.open,start=details.getBoundingClientRect().height;if(!closing)details.open=true;
    const end=closing?summary.getBoundingClientRect().height:details.getBoundingClientRect().height;details.style.overflow='hidden';
    transition=details.animate([{height:`${start}px`},{height:`${end}px`}],{duration:360,easing:ease});transition.onfinish=()=>{if(closing)details.open=false;details.style.removeProperty('overflow');transition=null;};
  });});
  const movie=$('#l2d-film'),cta=$('#film-cta');const videoCta=()=>{cta.hidden=movie.currentTime<91;};['timeupdate','seeked','loadedmetadata','ended','emptied'].forEach(n=>movie.addEventListener(n,videoCta));videoCta();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){movie.pause();clearTimeout(timer);}else auto();});
  if(!('IntersectionObserver'in window))return;
  const entered=new WeakSet();
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const el=entry.target;
    // Los pasos entran una sola vez y nunca se reinician durante la lectura.
    if(methods.includes(el)){if(entry.intersectionRatio>=.1){method(el);observer.unobserve(el);}return;}
    if(entered.has(el))return;
    entered.add(el);observer.unobserve(el);
    if(el===counter)count();else if(cards.includes(el))card(el);else{
      const children=[...el.children].filter(c=>!c.classList.contains('portrait-frame'));
      if(el.matches('figure,.hero-film,.mechanism-strip,.service-connector,h1,h2,p')||!children.length)enter(el);else sequence(children,0,150);
      $$('.guarantee-outline,.guarantee-tick',el).forEach(p=>draw(p,300));
    }
  }),{threshold:[0,.1],rootMargin:'0px 0px 64px 0px'});
  $$('.reveal,.hero-copy >*,.hero-film,.hero-booking,.mechanism-strip,.method-step,.service-card,.service-connector,.revenue-value').forEach(el=>observer.observe(el));
  const flowObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)auto();else clearTimeout(timer);},{threshold:.35});flowObserver.observe(flow);
})();

/* Fondo ambiental: partículas ascendentes y marca que desaparece al bajar. */
(() => {
  const canvas = document.querySelector('.ambient-particles');
  const ctx = canvas?.getContext('2d', { alpha: true });
  if (!ctx) return;
  const brand = document.querySelector('.hero-brand-watermark');
  const hero = document.querySelector('#inicio');
  const lightSection = document.querySelector('#preguntas');
  let width, height, points = [], previous = 0, ratio;
  function resize() {
    width = innerWidth; height = innerHeight; ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = width <= 800 ? 24 : 54;
    canvas.dataset.particles = String(count);
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: .7 + Math.random() * 1.5, speed: 9 + Math.random() * 15,
      opacity: .22 + Math.random() * .38, phase: Math.random() * Math.PI * 2,
      sway: 4 + Math.random() * 9, red: Math.random() < .32
    }));
    updateBrand();
  }
  let scrollQueued = false, lightTop = 0, lightBottom = 0;
  function updateBrand() {
    scrollQueued = false;
    const fade = Math.max(0, 1 - scrollY / Math.max(1, hero.offsetHeight * .65));
    brand.style.opacity = String(.16 * fade);
    const rect = lightSection.getBoundingClientRect(); lightTop = rect.top; lightBottom = rect.bottom;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - previous < 32) return; // 30 fps: menos consumo en móvil.
    const dt = Math.min(.08, (now - (previous || now)) / 1000); previous = now;
    ctx.clearRect(0, 0, width, height);
    for (const point of points) {
      point.y -= point.speed * dt;
      if (point.y < -point.radius - 8) { point.y = height + point.radius + 8; point.x = Math.random() * width; }
      const x = point.x + Math.sin(now * .00035 + point.phase) * point.sway;
      ctx.fillStyle = point.red ? `rgba(215,38,46,${point.opacity})` : `rgba(242,237,228,${point.opacity})`;
      ctx.beginPath(); ctx.arc(x, point.y, point.radius, 0, Math.PI * 2); ctx.fill();
    }
    // Preguntas frecuentes conserva su fondo hueso limpio.
    if (lightBottom > 0 && lightTop < height) ctx.clearRect(0, Math.max(0, lightTop), width, Math.min(height, lightBottom) - Math.max(0, lightTop));
  }
  addEventListener('resize', resize);
  addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateBrand); } }, { passive: true });
  resize(); requestAnimationFrame(frame);
})();


/* Oculta la barra al bajar; vuelve al subir, sin alterar el layout. */
(() => {
  const header = document.querySelector('.header');
  let anchor = Math.max(0, scrollY), queued = false;
  function update() {
    queued = false;
    const y = Math.max(0, scrollY), delta = y - anchor;
    if (y < header.offsetHeight) {
      header.classList.remove('is-scroll-hidden'); header.inert = false; anchor = y; return;
    }
    if (Math.abs(delta) < 10) return;
    const hide = delta > 0;
    header.classList.toggle('is-scroll-hidden', hide);
    header.inert = hide;
    anchor = y;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  header.addEventListener('focusin', () => { header.classList.remove('is-scroll-hidden'); header.inert = false; });
})();

/* Reproducción central roja. Si JS falla, permanecen los controles nativos. */
(() => {
  const video = document.querySelector('#l2d-film');
  const button = document.querySelector('.video-play-overlay');
  if (!video || !button) return;
  video.closest('.film-frame').classList.add('custom-play-ready');
  const pause = document.querySelector('.video-pause-control');
  const update = () => {
    button.hidden = !video.paused || video.currentTime >= 91 || video.ended;
    if (pause) pause.hidden = video.paused || video.ended;
  };
  pause?.addEventListener('click', () => video.pause());
  button.addEventListener('click', async () => {
    try { await video.play(); } catch { update(); }
  });
  ['play','playing','pause','ended','timeupdate','seeked','loadedmetadata'].forEach(name => video.addEventListener(name, update));
  update();
})();

/* Ajusta el trazo al tamaño real del video, sin modificar su alto ni el scroll. */
(() => {
  const frame = document.querySelector('.film-frame');
  const svg = frame?.querySelector('.video-border-trail');
  const rect = svg?.querySelector('rect');
  if (!frame || !rect) return;
  const fit = () => {
    const width = frame.clientWidth, height = frame.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    rect.setAttribute('width', String(Math.max(0, width - 2)));
    rect.setAttribute('height', String(Math.max(0, height - 2)));
    rect.setAttribute('rx', String(Math.max(0, parseFloat(getComputedStyle(frame).borderRadius) - 1)));
  };
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(frame);
  else addEventListener('resize', fit);
  fit();
})();
