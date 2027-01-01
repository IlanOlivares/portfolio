(function(){
  var t=document.querySelector('.nav-toggle'),l=document.getElementById('nav-links');
  if(t&&l){t.addEventListener('click',function(){var o=l.classList.toggle('open');t.setAttribute('aria-expanded',o);});}
  var y=document.querySelector('[data-year]');if(y)y.textContent=new Date().getFullYear();
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Service-page visuals: play only while visible
  var vs=document.querySelectorAll('.v:not(.det)');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('play',e.isIntersecting);});},{threshold:.25});
    vs.forEach(function(v){io.observe(v);});
  } else { vs.forEach(function(v){v.classList.add('play');}); }

  // Home hero stage: one pool of shapes that morphs through every service
  var st=document.querySelector('.stage'); if(!st) return;
  var D=JSON.parse(st.querySelector('.stage-data').textContent), F=D.f, BLANK=F.length-1;
  var acs=st.querySelectorAll('.ac'), dets=st.querySelectorAll('.det'), segs=st.querySelectorAll('.seg'), cap=st.querySelector('.stage-cap'),
      num=st.querySelector('.stage-num'), name=st.querySelector('.stage-name'), pb=st.querySelector('.stage-pause');
  var cur=[], f=BLANK, capSc=-1, timer=null, dt=null, t0=0, left=0, visible=false, userPaused=reduce, started=false;
  function col(role,sc,o){var p=D.pal[sc],g=p[1];
    if(role==='a')return p[2]; if(role==='b')return p[0];
    return 'rgba('+g[0]+','+g[1]+','+g[2]+','+({f:1,t:.14,m:.4,n:0}[role])+')';}
  function put(el,t,sc,flat){var x=t[0],y=t[1],w=t[2],h=t[3],s=el.style;
    if(flat){x+=w/2;y+=h/2;w=0;h=0;}
    s.left=x/4+'%';s.top=y/2.6+'%';s.width=w/4+'%';s.height=h/2.6+'%';
    s.borderRadius='calc('+t[4]+'*100cqw/400)';s.backgroundColor=col(t[5],sc);s.borderColor=t[6]?col(t[6],sc):'rgba(0,0,0,0)';s.borderWidth=t[6]?'':'0px';
    s.opacity=flat?0:t[7];s.zIndex=t[8];}
  function firstOf(sc){for(var k=0;k<F.length;k++)if(F[k].sc===sc)return k;return 0;}
  function lastOf(sc){for(var k=BLANK-1;k>=0;k--)if(F[k].sc===sc)return k;return 0;}
  function caption(sc,ms){
    if(sc===capSc)return; capSc=sc;
    segs.forEach(function(s,k){s.classList.remove('on');s.classList.toggle('done',k<sc);});
    void st.offsetWidth; st.style.setProperty('--dur',ms+'ms'); segs[sc].classList.add('on');
    num.textContent=('0'+(sc+1)).slice(-2); name.textContent=segs[sc].dataset.name; cap.href=segs[sc].dataset.url;
  }
  function detOn(sc){dets.forEach(function(d,k){var on=k===sc; if(on&&!d.classList.contains('on')){d.classList.remove('play');void d.offsetWidth;d.classList.add('on');if(!reduce)d.classList.add('play');} if(!on)d.classList.remove('on');});}
  function go(n){
    clearTimeout(timer); clearTimeout(dt);
    var fr=F[n], prevSc=F[f].sc, sc=fr.sc, i, t; f=n;
    if(n===BLANK||sc!==prevSc||!fr.a) dets.forEach(function(d){d.classList.remove('on');});
    if(n===BLANK) dets.forEach(function(d){d.classList.remove('on');});
    // shapes that are new in this frame start as a point where they will land
    for(i=0;i<acs.length;i++){t=fr.a[i]; if(t&&!cur[i]){acs[i].style.transition='none';put(acs[i],t,sc,true);}}
    void st.offsetWidth;
    for(i=0;i<acs.length;i++){t=fr.a[i]; var el=acs[i]; el.style.transition='';
      if(t){el.style.transitionDelay=Math.round(fr.ax==='y'?(t[1]+t[3]/2)/260*800:(t[0]+t[2]/2)/400*380)+'ms';put(el,t,sc,false);
        el.classList.toggle('p1',t[9]===1);el.classList.toggle('p2',t[9]===2);if(t[9]===1)el.style.setProperty('--c',col('a',sc));}
      else if(cur[i]){el.style.transitionDelay='0ms';put(el,cur[i],sc,true);el.classList.remove('p1','p2');}
      cur[i]=t||null;}
    st.style.setProperty('--sbg',D.pal[sc][0]); st.style.setProperty('--sfg',sc>3?'#fff':'#14151a');
    var total=0; for(i=n;i<F.length&&(F[i].sc===sc||n===BLANK&&i===n);i++)total+=F[i].hold;
    if(n===BLANK) total+=F[0].hold;
    caption(sc,total);
    if(n!==BLANK){ if(reduce||fr.din===null) detOn(sc); else if(fr.din!=null) dt=setTimeout(function(){detOn(sc);},fr.din); }
    left=fr.hold; schedule();
  }
  function next(){
    var n=(f+1)%F.length;
    if(n===BLANK||F[n].sc!==F[f].sc){ dets.forEach(function(d){d.classList.remove('on');}); timer=setTimeout(function(){go(n);},260); }
    else go(n);
  }
  function running(){return visible&&!userPaused&&!reduce;}
  function schedule(){
    clearTimeout(timer);
    var r=running(); st.classList.toggle('running',r); st.classList.toggle('paused',!r);
    if(r){t0=Date.now(); timer=setTimeout(next,Math.max(left-260,0));}
  }
  function hold(){ if(st.classList.contains('running')) left=Math.max(left-(Date.now()-t0),300); schedule(); }
  segs.forEach(function(s,k){s.addEventListener('click',function(){capSc=-1; dets.forEach(function(d){d.classList.remove('on');}); go(reduce?lastOf(k):firstOf(k));});});
  if(pb) pb.addEventListener('click',function(){userPaused=!userPaused;pb.setAttribute('aria-pressed',userPaused);pb.setAttribute('aria-label',userPaused?st.dataset.play:st.dataset.pause);hold();});
  function vis(v){visible=v; if(v&&!started){started=true; go(reduce?lastOf(0):0);} else hold();}
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){vis(es[0].isIntersecting);},{threshold:.3}).observe(st); } else vis(true);
})();

(function(){
  // Live proof: real numbers from this visit
  var m=document.querySelectorAll('[data-m]');
  if(m.length&&window.performance&&performance.getEntriesByType){
    var fill=function(){
      var n=performance.getEntriesByType('navigation')[0], r=performance.getEntriesByType('resource'), b=n?(n.encodedBodySize||0):0, own=0;
      r.forEach(function(e){b+=e.encodedBodySize||0;});
      var v={load:n&&n.domContentLoadedEventEnd?(n.domContentLoadedEventEnd/1000).toFixed(2)+' s':'–', kb:b?Math.round(b/1024)+' KB':'–', req:r.length+1};
      m.forEach(function(el){el.textContent=v[el.dataset.m];});
    };
    if(document.readyState==='complete')setTimeout(fill,400); else addEventListener('load',function(){setTimeout(fill,400);});
  }
  // Website check via Google PageSpeed Insights
  var ck=document.querySelector('.check'); if(!ck) return;
  var c=JSON.parse(ck.dataset.cfg), form=ck.querySelector('form'), input=ck.querySelector('input'), msg=ck.querySelector('.check-msg'),
      rings=ck.querySelectorAll('.ring'), tick=null, keys=['performance','accessibility','best-practices','seo'];
  function reset(){rings.forEach(function(r){r.querySelector('.arc').style.strokeDashoffset=100;r.querySelector('b').textContent='–';});}
  function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML;}
  form.addEventListener('submit',function(e){
    e.preventDefault(); if(ck.classList.contains('busy')) return;
    var raw=input.value.trim(), u; if(raw&&!/^https?:\/\//i.test(raw)) raw='https://'+raw;
    try{u=new URL(raw); if(u.hostname.indexOf('.')<1) throw 0;}catch(x){msg.textContent=c.bad;input.focus();return;}
    reset(); ck.classList.add('busy'); var s=0; msg.textContent=c.steps[0];
    tick=setInterval(function(){s=(s+1)%c.steps.length;msg.textContent=c.steps[s];},4500);
    var q='https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile'+(c.key?'&key='+c.key:'')+'&url='+encodeURIComponent(u.href)+keys.map(function(k){return '&category='+k;}).join('');
    fetch(q).then(function(r){if(!r.ok) throw 0; return r.json();}).then(function(d){
      var L=d.lighthouseResult, cat=L.categories, min=100;
      keys.forEach(function(k,i){var sc=Math.round((cat[k].score||0)*100); min=Math.min(min,sc);
        rings[i].querySelector('.arc').style.strokeDashoffset=100-sc; rings[i].querySelector('b').textContent=sc;});
      var a=L.audits, mx=[['largest-contentful-paint',0],['cumulative-layout-shift',1],['total-blocking-time',2]].map(function(p){
        return a[p[0]]?'<div><dt>'+c.mx[p[1]]+'</dt><dd>'+esc(a[p[0]].displayValue||'')+'</dd></div>':'';}).join('');
      msg.innerHTML='<dl>'+mx+'</dl>'+(min>=90?c.good:min>=50?c.mid:c.low)+'<br><a class="btn btn-lime" href="'+c.contact+'">'+c.cta+'</a>';
    }).catch(function(){msg.innerHTML=c.fail;}).then(function(){clearInterval(tick);ck.classList.remove('busy');});
  });
})();

(function(){
  // Process knot: scroll pulls a tangled line straight
  var k=document.querySelector('.knot'); if(!k||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var pin=k.querySelector('.knot-pin'), path=k.querySelector('.kl'), dots=k.querySelectorAll('.kd'), kv=k.querySelectorAll('.kv'), ks=k.querySelectorAll('.ks'),
      a=k.querySelector('.knot-a'), N=200, CY=260, P=[], TAU=Math.PI*2, last=-1, DT=[.14,.38,.62,.86];
  function sm(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
  function tangle(t){
    var u=(t-.5), w=sm((t-.04)/.13)*sm((.96-t)/.13), ang=u*TAU*5.2,
        r=205*(.7+.3*Math.sin(u*TAU*2.3+.9)),
        x=500+r*1.15*Math.cos(ang+.4)+30*Math.sin(u*TAU*3.1), y=CY+r*Math.sin(ang*1.19+1.1),
        lx=1000*t, ly=CY+34*Math.sin(t*TAU*1.5)*(1-w);
    return [lx+(x-lx)*w, ly+(y-ly)*w];
  }
  for(var i=0;i<=N;i++){var t=i/N; P.push({t:t,k:tangle(t)});}
  function at(t,p){var g=tangle(t), e=1-p; return [1000*t+(g[0]-1000*t)*e, CY+(g[1]-CY)*e];}
  function draw(p){
    var pts=P.map(function(o){return at(o.t,p);}), d='M'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
    for(var i=0;i<pts.length-1;i++){var p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
      d+='C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1);}
    path.setAttribute('d',d);
    path.style.stroke=p>.98?'':'color-mix(in srgb,var(--blue) '+Math.round(p*100)+'%,var(--ink))';
    dots.forEach(function(el,j){var q=at(DT[j],p);el.style.left=q[0]/10+'%';el.style.top=q[1]/5.2+'%';el.style.opacity=.35+.65*p;});
    var vo=1-sm(p/.3), so=sm((p-.72)/.22);
    kv.forEach(function(el){el.style.opacity=vo;});
    ks.forEach(function(el,j){el.style.opacity=sm((p-.68-j*.04)/.2);el.style.transform='translate(-50%,'+(1-so)*10+'px)';});
  }
  k.classList.add('knot-live');
  function tick(){
    var r=pin.getBoundingClientRect(), span=r.height-innerHeight, raw=span>0?Math.max(0,Math.min(1,-r.top/span)):1,
        p=sm((raw-.08)/.74); p=Math.round(p*500)/500;
    if(p!==last){last=p;draw(p);}
  }
  var busy=false; function on(){if(!busy){busy=true;requestAnimationFrame(function(){busy=false;tick();});}}
  addEventListener('scroll',on,{passive:true}); addEventListener('resize',on); tick();
})();
(function(){
  // Footer: local time at the studio
  var b=document.querySelector('.foot-base'); if(!b||!window.Intl) return;
  var s=b.lastElementChild, es=document.documentElement.lang==='es', t=document.createElement('time'), fmt; t.className='foot-time';
  try{fmt=new Intl.DateTimeFormat(es?'es-MX':'en-US',{timeZone:'America/Denver',hour:'numeric',minute:'2-digit'});}catch(e){return;}
  function up(){var n=new Date();t.dateTime=n.toISOString();t.textContent=fmt.format(n).toLowerCase();t.title=es?'Hora local en El Paso':'Local time in El Paso';}
  up(); s.appendChild(t); setInterval(up,30000);
})();
(function(){
  // Films: load near the screen, play while visible, always pausable; still image when motion is reduced
  var v=document.querySelectorAll('.film video'); if(!v.length||!window.IntersectionObserver) return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  v.forEach(function(el){
    var b=el.parentNode.querySelector('.film-btn'), want=!calm, seen=false;
    function label(){var on=!el.paused;b.classList.toggle('paused',!on);b.setAttribute('aria-label',on?b.dataset.pause:b.dataset.play);}
    function go(){if(!el.src)el.src=el.dataset.src;var p=el.play();if(p)p.catch(label);}
    b.hidden=false; label(); el.addEventListener('play',label); el.addEventListener('pause',label);
    b.addEventListener('click',function(){want=el.paused; want?go():el.pause();});
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting; if(seen&&want)go(); else if(!seen&&!el.paused)el.pause();},{threshold:.3}).observe(el);
  });
})();

(function(){
  // Abundant case study: the broadcast timeline draws itself once, when it comes into view
  var o=document.querySelector('.ab-effort ol');
  if(!o||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  o.classList.add('draw');
  var io=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){o.classList.add('on');io.disconnect();}},{threshold:.25});
  io.observe(o);
})();

/* Footer logo: brackets turn into the name, once, when it scrolls into view */
(function(){var m=document.querySelector('.foot-mark');if(!m||!('IntersectionObserver' in window))return;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
m.classList.add('pre');
var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){m.classList.remove('pre');m.classList.add('play');io.disconnect();}},{threshold:.6});
io.observe(m);})();

/* Contact form: send in place, then go to the thank-you page. Without JavaScript the form posts normally. */
(function(){var f=document.querySelector('form.form[data-thanks]');if(!f||!window.fetch||!window.FormData)return;
var err=f.querySelector('.form-err'),btn=f.querySelector('button[type=submit]');
f.addEventListener('submit',function(e){e.preventDefault();if(btn.disabled)return;
var d=new FormData(f),sv=d.getAll('services');if(sv.length>1){d.delete('services');d.append('services',sv.join(', '));}
btn.disabled=true;f.classList.add('sending');err.hidden=true;
fetch(f.action,{method:'POST',body:d,headers:{Accept:'application/json'}})
.then(function(r){if(!r.ok)throw 0;location.href=f.getAttribute('data-thanks');})
.catch(function(){btn.disabled=false;f.classList.remove('sending');err.hidden=false;});});})();

/* Header brackets: turn with the scroll, then settle upright when scrolling stops */
(function(){var b=document.querySelector('.brand-logo .bk');if(!b||!window.requestAnimationFrame)return;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var K=.3,target=0,cur=0,raf=0,t=0;
function tick(){cur+=(target-cur)*.14;if(Math.abs(target-cur)<.08)cur=target;b.style.transform='rotate('+cur.toFixed(2)+'deg)';raf=cur===target?0:requestAnimationFrame(tick);}
function go(){if(!raf)raf=requestAnimationFrame(tick);}
window.addEventListener('scroll',function(){target=window.scrollY*K;go();clearTimeout(t);t=setTimeout(function(){target=Math.round(target/180)*180;go();},180);},{passive:true});})();
