// Category-aware lead popups. The worker injects POPUP_CSS + a JSON config +
// POPUP_LOADER into every page. The loader picks the category from the URL,
// shows an exit-intent (desktop) / scroll+timer (mobile) modal with category-
// specific copy + stats, and posts the lead straight to the Google Sheet
// endpoint (same fields the existing form uses: name/phone/course/form_id...).
// Config is admin-editable (D1 site_settings key 'popups'); these are defaults.

export const LEAD_ENDPOINT = "https://script.google.com/macros/s/AKfycbzTYAn3Z_PH0u7IRezwOarSyrBFsxau2cUjhykYvw6RNkIAkpWDoyjSpZLBa1Xrw_TXnQ/exec";

// Per-category content (seeded from the live site's real numbers). label -> goes
// to the sheet's "course" column; form_id -> "<key>-popup".
export const DEFAULT_POPUPS = {
  enabled: true,
  cooldownDays: 7,
  // Social proof: real selected-student photos shown as an avatar stack.
  proof: {
    caption: "Join 500+ officers selected since 2001",
    avatars: [
      "/assets/students/student-1.webp", "/assets/students/student-2.webp",
      "/assets/students/student-3.webp", "/assets/students/student-4.webp",
      "/assets/students/student-5.webp", "/assets/students/student-6.webp"
    ]
  },
  categories: {
    nda: {
      enabled: true, label: "NDA", accent: "#CC1F1F",
      badge: "NDA / NA · Admission Open",
      headline: "Turn your NDA dream into an officer's uniform",
      sub: "Officer-instructor mentoring, GAT + Maths mastery and integrated SSB prep — the Cavalier way since 2001.",
      stats: [["500+", "Officers selected"], ["25 yrs", "Since 2001"], ["SSB", "Ground + interviews"]],
      cta: "Get a free NDA counselling call",
      note: "We'll call you within 24 hours. No spam, ever."
    },
    cds: {
      enabled: true, label: "CDS / OTA", accent: "#CC1F1F",
      badge: "CDS / OTA · Batches Filling",
      headline: "Graduate today, officer tomorrow — crack CDS/OTA",
      sub: "English, GK and Maths taught by specialists, with 25 years of UPSC PYQ analysis behind every class.",
      stats: [["500+", "Officers selected"], ["25 yrs", "PYQ analysis"], ["CDS+OTA", "Specialists"]],
      cta: "Get a free CDS counselling call",
      note: "We'll call you within 24 hours. No spam, ever."
    },
    afcat: {
      enabled: true, label: "AFCAT", accent: "#0B5CAB",
      badge: "AFCAT · Flying & Ground Duty",
      headline: "Fly for the Indian Air Force — crack AFCAT + AFSB",
      sub: "All four AFCAT sections mapped to 26 years of papers, plus integrated AFSB preparation.",
      stats: [["500+", "Officers selected"], ["26 yrs", "AFCAT papers"], ["AFSB", "Integrated prep"]],
      cta: "Get a free AFCAT counselling call",
      note: "We'll call you within 24 hours. No spam, ever."
    },
    ssb: {
      enabled: true, label: "SSB Interview", accent: "#1A6B38",
      badge: "SSB · 5-Day Selection",
      headline: "Get recommended at the SSB — train with assessors",
      sub: "Psych tests, GTO ground tasks and the personal interview, coached the way the board actually assesses you.",
      stats: [["500+", "Recommendations"], ["15 OLQs", "Mastered"], ["GTO", "Real ground tasks"]],
      cta: "Book a free SSB mentoring call",
      note: "We'll call you within 24 hours. No spam, ever."
    },
    capf: {
      enabled: true, label: "CAPF AC", accent: "#7A1FA2",
      badge: "CAPF AC · Written + Interview",
      headline: "Lead the forces — crack CAPF AC written + SSB",
      sub: "UPSC CAPF AC written coaching plus medical and interview guidance, with a 98% SSB success rate.",
      stats: [["500+", "Officers selected"], ["98%", "SSB success rate"], ["25+ yrs", "Since 2001"]],
      cta: "Get a free CAPF counselling call",
      note: "We'll call you within 24 hours. No spam, ever."
    },
    "current-affairs": {
      enabled: true, label: "Current Affairs", accent: "#CC1F1F",
      badge: "Free · Current Affairs",
      headline: "Never miss a current-affairs update",
      sub: "Get our weekly and monthly defence current-affairs capsules — exam-focused, straight to your WhatsApp.",
      stats: [["Weekly", "+ Monthly PDFs"], ["Exam-focused", "No fluff"], ["Free", "On WhatsApp"]],
      cta: "Subscribe free",
      note: "Free forever. Unsubscribe anytime."
    }
  }
};

export const POPUP_CSS = `
.cavpop-ov{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(13,13,13,.62);padding:18px;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
.cavpop-ov.show{display:flex}
.cavpop{position:relative;width:100%;max-width:440px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);font-family:Arial,Helvetica,sans-serif;animation:cavpop-in .25s ease}
@keyframes cavpop-in{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
.cavpop-x{position:absolute;top:10px;right:12px;width:30px;height:30px;border:none;background:rgba(255,255,255,.18);color:#fff;border-radius:50%;font-size:18px;cursor:pointer;line-height:1;z-index:2}
.cavpop-top{padding:22px 24px 18px;color:#fff;background:linear-gradient(135deg,var(--cp-accent,#CC1F1F),#0d0d0d)}
.cavpop-badge{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(255,255,255,.16);padding:5px 10px;border-radius:999px;margin-bottom:12px}
.cavpop-h{font-family:Georgia,'Times New Roman',serif;font-size:23px;line-height:1.2;margin:0 0 8px}
.cavpop-sub{font-size:13.5px;line-height:1.55;opacity:.92;margin:0}
.cavpop-stats{display:flex;gap:0;background:#fff;border-bottom:1px solid #eee}
.cavpop-stat{flex:1;text-align:center;padding:14px 6px;border-right:1px solid #f0f0f0}
.cavpop-stat:last-child{border-right:none}
.cavpop-stat b{display:block;font-family:Georgia,serif;font-size:19px;color:var(--cp-accent,#CC1F1F);line-height:1.1}
.cavpop-stat span{display:block;font-size:10.5px;color:#777;margin-top:3px;letter-spacing:.02em}
.cavpop-body{padding:18px 24px 22px}
.cavpop-proof{display:flex;align-items:center;gap:10px;margin:0 0 15px}
.cavpop-avs{display:flex;flex-shrink:0}
.cavpop-av{width:36px;height:36px;border-radius:50%;border:2px solid #fff;object-fit:cover;margin-left:-11px;box-shadow:0 1px 3px rgba(0,0,0,.25);background:#eee}
.cavpop-av:first-child{margin-left:0}
.cavpop-proof-t{font-size:12px;color:#555;font-weight:700;line-height:1.3}
.cavpop-body input{width:100%;box-sizing:border-box;padding:12px 13px;margin-bottom:10px;border:1.5px solid #e3e3e3;border-radius:9px;font-size:14px;font-family:inherit}
.cavpop-body input:focus{outline:none;border-color:var(--cp-accent,#CC1F1F)}
.cavpop-btn{width:100%;padding:13px;border:none;border-radius:9px;background:var(--cp-accent,#CC1F1F);color:#fff;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit}
.cavpop-btn:disabled{opacity:.6;cursor:default}
.cavpop-note{font-size:11px;color:#999;text-align:center;margin:10px 0 0}
.cavpop-ok{padding:34px 24px;text-align:center}
.cavpop-ok h3{font-family:Georgia,serif;color:#1a6b38;font-size:22px;margin:0 0 8px}
.cavpop-ok p{color:#555;font-size:14px;margin:0}
.cavpop-offer{margin-top:12px;background:rgba(255,255,255,.16);border:1px dashed rgba(255,255,255,.55);border-radius:8px;padding:8px 11px;font-size:12.5px;font-weight:700;line-height:1.35}
@media(max-width:480px){.cavpop-h{font-size:20px}.cavpop-stat b{font-size:17px}}
/* Mobile sticky "free PDF" bar — always-available second touchpoint */
.cavbar{position:fixed;left:0;right:0;bottom:58px;z-index:2147482000;display:none;align-items:center;gap:10px;padding:10px 12px;color:#fff;background:linear-gradient(135deg,var(--cb-accent,#CC1F1F),#0d0d0d);box-shadow:0 -4px 18px rgba(0,0,0,.28);font-family:Arial,Helvetica,sans-serif}
.cavbar.show{display:flex}
.cavbar-ic{font-size:20px;flex-shrink:0}
.cavbar-txt{flex:1;font-size:12.5px;line-height:1.25;font-weight:800;cursor:pointer}
.cavbar-txt small{display:block;font-weight:400;opacity:.85;font-size:10.5px}
.cavbar-cta{flex-shrink:0;background:#fff;color:#0d0d0d;border:none;border-radius:7px;padding:9px 14px;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit}
.cavbar-x{flex-shrink:0;background:transparent;border:none;color:rgba(255,255,255,.72);font-size:20px;line-height:1;cursor:pointer;padding:2px 6px}
@media(min-width:769px){.cavbar.show{display:none}}
@media(max-width:768px){body.cavbar-on{padding-bottom:120px}}
`;

// Self-contained loader. Receives window.__CAVPOP__ = {cfg, endpoint}.
export const POPUP_LOADER = `(function(){
  try{
    var D = window.__CAVPOP__; if(!D || !D.cfg || D.cfg.enabled===false) return;
    var path = location.pathname.replace(/\\/+$/,'') || '/';
    function cat(){
      if(/current-affairs/.test(path)) return 'current-affairs';
      if(/^\\/(best-nda-coaching|nda-pyq|nda-foundation-course-after-10th|nda-for-girls|nda-cds-medical-standards)/.test(path)) return 'nda';
      if(/^\\/(best-cds-coaching|cds-pyq)/.test(path)) return 'cds';
      if(/^\\/afcat/.test(path)) return 'afcat';
      if(/^\\/(ssb-interview-coaching|gto-series|group-|command-task|half-group-task|individual-obstacles|lecturette|progressive-group|final-group|snake-race|screening-test|thematic-apperception|word-association|situation-reaction|self-description|psychological|personal-interview|conference)/.test(path)) return 'ssb';
      if(/^\\/capf/.test(path)) return 'capf';
      return null;
    }
    var key = cat(); if(!key) return;
    var c = D.cfg.categories && D.cfg.categories[key]; if(!c || c.enabled===false) return;
    var DONE='cavpop_done', SEEN='cavpop_seen', BARX='cavbar_x';
    try{ if(localStorage.getItem(DONE)) return; }catch(e){}
    var cool=(D.cfg.cooldownDays||7)*864e5, seenRecently=false;
    try{ var s=+localStorage.getItem(SEEN); seenRecently=!!(s && (Date.now()-s)<cool); }catch(e){}
    var offer=c.offer||(key==='current-affairs'?'Free weekly + monthly current-affairs PDFs on WhatsApp':('Free '+(c.label||key)+' current-affairs PDF + a free counselling call'));

    function esc(s){var d=document.createElement('div');d.textContent=s==null?'':String(s);return d.innerHTML;}
    var stats=(c.stats||[]).map(function(p){return '<div class="cavpop-stat"><b>'+esc(p[0])+'</b><span>'+esc(p[1])+'</span></div>';}).join('');
    var pr=D.cfg.proof||{}; var avs=(pr.avatars||[]).map(function(u){return '<img class="cavpop-av" src="'+esc(u)+'" alt="" loading="lazy">';}).join('');
    var proof=avs?'<div class="cavpop-proof"><div class="cavpop-avs">'+avs+'</div>'+(pr.caption?'<span class="cavpop-proof-t">'+esc(pr.caption)+'</span>':'')+'</div>':'';
    var ov=document.createElement('div'); ov.className='cavpop-ov';
    ov.innerHTML='<div class="cavpop" style="--cp-accent:'+esc(c.accent||'#CC1F1F')+'">'
      +'<button class="cavpop-x" aria-label="Close">&times;</button>'
      +'<div class="cavpop-top">'+(c.badge?'<span class="cavpop-badge">'+esc(c.badge)+'</span>':'')
        +'<h2 class="cavpop-h">'+esc(c.headline)+'</h2><p class="cavpop-sub">'+esc(c.sub)+'</p>'+(offer?'<div class="cavpop-offer">&#127873; '+esc(offer)+'</div>':'')+'</div>'
      +(stats?'<div class="cavpop-stats">'+stats+'</div>':'')
      +'<div class="cavpop-body">'+proof+'<div class="cavpop-form">'
        +'<input type="text" autocomplete="name" placeholder="Your name" data-f="name">'
        +'<input type="tel" autocomplete="tel" placeholder="WhatsApp / phone number" data-f="phone">'
        +'<button class="cavpop-btn" type="button">'+esc(c.cta||'Request a call back')+'</button>'
        +(c.note?'<p class="cavpop-note">'+esc(c.note)+'</p>':'')
      +'</div></div></div>';
    document.body.appendChild(ov);

    function close(){ ov.classList.remove('show'); }
    function open(){ if(ov.classList.contains('show'))return; ov.classList.add('show'); try{localStorage.setItem(SEEN,String(Date.now()));}catch(e){} }
    ov.querySelector('.cavpop-x').addEventListener('click',close);
    ov.addEventListener('click',function(e){ if(e.target===ov) close(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });

    var btn=ov.querySelector('.cavpop-btn'), card=ov.querySelector('.cavpop');
    btn.addEventListener('click',function(){
      var name=(ov.querySelector('[data-f=name]').value||'').trim();
      var phone=(ov.querySelector('[data-f=phone]').value||'').trim();
      if(name.length<2){ ov.querySelector('[data-f=name]').focus(); return; }
      if(phone.replace(/\\D/g,'').length<10){ ov.querySelector('[data-f=phone]').focus(); return; }
      btn.disabled=true; btn.textContent='Sending…';
      var fd=new FormData();
      fd.append('name',name); fd.append('phone',phone); fd.append('email','');
      fd.append('course',c.label||key); fd.append('city',''); fd.append('message','Popup enquiry: '+(c.label||key));
      fd.append('form_id',key+'-popup'); fd.append('page_title',document.title||''); fd.append('page_url',location.href);
      fetch(D.endpoint,{method:'POST',body:fd,mode:'no-cors'}).catch(function(){});
      try{localStorage.setItem(DONE,'1');}catch(e){}
      if(typeof hideBar==='function') hideBar();
      card.innerHTML='<button class="cavpop-x" aria-label="Close">&times;</button><div class="cavpop-ok"><h3>Thank you, '+esc(name.split(' ')[0])+'!</h3><p>We will send your free PDF and call you on WhatsApp shortly.</p></div>';
      card.querySelector('.cavpop-x').addEventListener('click',close);
      setTimeout(close,3500);
    });

    var fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var fired=false; function trigger(){ if(fired)return; fired=true; open(); }
    if(!seenRecently){
      if(fine){
        document.addEventListener('mouseout',function(e){ if(!e.relatedTarget && e.clientY<=2) trigger(); });
        setTimeout(trigger, 45000);
      } else {
        setTimeout(trigger, 30000);
        window.addEventListener('scroll',function(){
          var h=document.documentElement; var p=(h.scrollTop)/(h.scrollHeight-h.clientHeight||1);
          if(p>0.55) trigger();
        },{passive:true});
      }
    }

    // Mobile sticky "free PDF" bar — always available (ignores cooldown; hidden after submit or session dismiss).
    var bar=document.createElement('div'); bar.className='cavbar'; bar.style.setProperty('--cb-accent', c.accent||'#CC1F1F');
    bar.innerHTML='<span class="cavbar-ic">&#127873;</span><span class="cavbar-txt">'+esc(offer)+'<small>Tap to get it free on WhatsApp</small></span><button class="cavbar-cta" type="button">Get it</button><button class="cavbar-x" aria-label="Dismiss">&times;</button>';
    document.body.appendChild(bar);
    function hideBar(){ bar.classList.remove('show'); document.body.classList.remove('cavbar-on'); }
    bar.querySelector('.cavbar-cta').addEventListener('click', open);
    bar.querySelector('.cavbar-txt').addEventListener('click', open);
    bar.querySelector('.cavbar-x').addEventListener('click', function(){ hideBar(); try{sessionStorage.setItem(BARX,'1');}catch(e){} });
    var barDismissed=false; try{ barDismissed=!!sessionStorage.getItem(BARX); }catch(e){}
    if(!barDismissed){ bar.classList.add('show'); document.body.classList.add('cavbar-on'); }
  }catch(e){}
})();`;
