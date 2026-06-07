// Canonical site chrome (header + footer + their CSS), the single source of truth
// injected into EVERY page by the public worker. These constants seed the
// admin-editable copy stored in D1 (site_settings); when the admin edits the
// header/footer, the D1 copy overrides these defaults and every page reflects it.
// The page already carries the #cavalier-logo symbol (baked in by the build /
// migrated markup), so the injected header just references it via <use> — no
// need to re-embed the 17KB symbol on every page.
export const HEADER_HTML = `<div class="utility-bar">
    <div class="utility-bar-links">
      <a href="/success-stories">Success Stories</a>
      <a href="/career-in-defence-forces">Career in Armed Forces</a>
      <a href="/women-in-defence-forces" class="ub-highlight">Women in Armed Forces</a>
      <a href="/free-resources">Free Resources</a>
      <a href="/contact-us">Contact Us</a>
    </div>
    <div class="utility-bar-phone"><a href="tel:+919818632779">+91 98186 32779</a></div>
  </div>
  <header class="header">
    <div class="header-top">
      <a href="/" class="logo">
        <svg class="logo-svg-header" role="img" aria-label="The Cavalier"><use href="#cavalier-logo"/></svg>
        <span class="logo-text">
          <span class="logo-name">The Cavalier</span>
          <span class="logo-tagline">Est. 2001 &middot; Defence Exam Coaching</span>
        </span>
      </a>
      <div class="header-right">
        <div class="header-social">
          <a href="https://www.youtube.com/@TheCavalierAcademy" target="_blank" rel="noopener" class="header-social-link" title="YouTube" aria-label="YouTube"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>
          <a href="https://www.instagram.com/cavalier.in/" target="_blank" rel="noopener" class="header-social-link" title="Instagram" aria-label="Instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.718-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.718 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/></svg></a>
          <a href="https://t.me/TheCavalierOfficial" target="_blank" rel="noopener" class="header-social-link" title="Telegram" aria-label="Telegram"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></a>
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="header-social-link header-whatsapp" title="WhatsApp" aria-label="WhatsApp"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.359.101 11.945c0 2.096.549 4.142 1.595 5.945L0 24l6.335-1.652a11.945 11.945 0 0 0 5.71 1.454h.006c6.585 0 11.946-5.359 11.949-11.945a11.89 11.89 0 0 0-3.495-8.411"/></svg></a>
        </div>
        <div class="header-ctas">
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="header-mobile-wa" title="WhatsApp" aria-label="WhatsApp" style="display:none"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885"/></svg></a>
          <a href="/contact-us#enquire" class="btn btn-solid">Enquire &rarr;</a>
          <button class="nav-burger" id="navBurger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
        </div>
      </div>
    </div>
    <nav class="header-nav">
      <div class="nav-inner">
        <a href="/best-nda-coaching" class="nav-link">NDA</a>
        <a href="/best-cds-coaching" class="nav-link">CDS / OTA</a>
        <a href="/ssb-interview-coaching" class="nav-link">SSB Interview</a>
        <a href="/afcat-coaching" class="nav-link">AFCAT</a>
        <a href="/capf-coaching" class="nav-link">CAPF</a>
        <a href="/gto-series" class="nav-link">GTO Series</a>
        <div class="nav-divider"></div>
        <a href="/blog" class="nav-link">Blog &amp; Current Affairs</a>
      </div>
    </nav>
  </header>
  <div class="nav-scrim" id="navScrim"></div>
  <aside class="nav-drawer" id="navDrawer" aria-hidden="true">
    <div class="nd-top"><span>Menu</span><button class="nd-x" id="navClose" aria-label="Close menu">&times;</button></div>
    <div class="nd-sec"><h4>Courses</h4><a href="/best-nda-coaching">NDA Coaching</a><a href="/best-cds-coaching">CDS / OTA Coaching</a><a href="/ssb-interview-coaching">SSB Interview Coaching</a><a href="/afcat-coaching">AFCAT</a><a href="/capf-coaching">CAPF AC</a><a href="/best-acc-coaching">ACC</a><a href="/coast-guard-ac-coaching">Coast Guard AC</a><a href="/tes-ssb-coaching">TES</a><a href="/territorial-army">Territorial Army</a></div>
    <div class="nd-sec"><h4>SSB Process</h4><a href="/screening-test">Screening &amp; PPDT</a><a href="/psychological-test">Psychology Tests</a><a href="/gto-series">GTO Tasks</a><a href="/pi-in-ssb">Personal Interview</a></div>
    <div class="nd-sec"><h4>Resources</h4><a href="/free-resources">Free Resources</a><a href="/nda-pyq-answer-key">NDA PYQ &amp; Keys</a><a href="/cds-pyq-answer-key">CDS PYQ &amp; Keys</a><a href="/blog">Blog &amp; Current Affairs</a><a href="/exam-notifications">Exam Notifications</a></div>
    <div class="nd-sec"><h4>Academy</h4><a href="/success-stories">Success Stories</a><a href="/career-in-defence-forces">Careers in Armed Forces</a><a href="/about-us">About Us</a><a href="/contact-us">Contact</a></div>
    <a class="nd-cta" href="/contact-us#enquire">Enquire Now &rarr;</a>
  </aside>
  <div class="cav-rib"><span class="cav-it">🎖️ <span class="cav-hl">500+</span> Officers Selected</span><span class="cav-it">Since <b>2001</b></span><span class="cav-it">Retired SSB Officer Faculty</span><span class="cav-it">Own 5-Acre GTO Ground</span><a class="cav-see" href="/success-stories">See Results →</a></div>`;

// Canonical organization node injected site-wide (head) so Google ties cavalier.in
// to its official profiles (sameAs). geo/openingHours/priceRange + GMB sameAs to be
// added once the exact Google Maps listing link is provided.
export const ORG_LD = `<script type="application/ld+json">{"@context":"https://schema.org","@type":["EducationalOrganization","LocalBusiness"],"@id":"https://cavalier.in/#organization","name":"The Cavalier","alternateName":"The Cavalier Defence Academy","url":"https://cavalier.in/","logo":"https://www.cavalier.in/assets/icons/icon-512.png","image":"https://www.cavalier.in/assets/icons/icon-512.png","telephone":"+91-98186-32779","email":"info@cavalier.in","foundingDate":"2001","address":{"@type":"PostalAddress","streetAddress":"C-73, Inner Ring Road, Marble Market, Sharda Puri, Rajouri Garden","addressLocality":"New Delhi","addressRegion":"Delhi","postalCode":"110015","addressCountry":"IN"},"areaServed":"IN","priceRange":"₹₹","sameAs":["https://www.youtube.com/@TheCavalierAcademy","https://www.instagram.com/cavalier.in/","https://t.me/TheCavalierOfficial","https://share.google/Tcp1aY85IHysusUTb"]}</script>`;

export const FOOTER_HTML = `<footer class="footer">
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand-block">
          <svg class="logo-svg-footer" role="img" aria-label="The Cavalier"><use href="#cavalier-logo"/></svg>
          <div class="footer-brand-text">
            <div class="brand-name">The Cavalier</div>
            <div class="brand-est">Serving India's Defence Aspirants Since 2001</div>
            <div class="brand-sub">NDA &middot; CDS &middot; SSB &middot; AFCAT &middot; CAPF &middot; Delhi</div>
          </div>
        </div>
        <div class="footer-contact-strip">
          <a href="tel:+919818632779" class="footer-contact-item"><span class="fci-icon">Call</span><span class="fci-text"><strong>Call Us</strong>+91 98186 32779</span></a>
          <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="footer-contact-item footer-wa"><span class="fci-icon">WA</span><span class="fci-text"><strong>WhatsApp</strong>Message Us</span></a>
        </div>
      </div>
      <div class="footer-grid">
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Prepare</h5></div>
          <ul class="footer-links">
            <li><a href="/best-nda-coaching">NDA Coaching</a></li>
            <li><a href="/best-cds-coaching">CDS / OTA Coaching</a></li>
            <li><a href="/ssb-interview-coaching">SSB Interview Coaching</a></li>
            <li><a href="/afcat-coaching">AFCAT Coaching</a></li>
            <li><a href="/capf-coaching">CAPF AC Coaching</a></li>
            <li><a href="/gto-series">GTO Series</a></li>
            <li><a href="/tes-ssb-coaching">TES SSB Coaching</a></li>
            <li><a href="/nda-foundation-course-after-10th">NDA Foundation After 10th</a></li>
            <li><a href="/upcoming-courses-cavalier-delhi">Upcoming Courses</a></li>
            <li><a href="/about-us">About Us</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Study</h5></div>
          <ul class="footer-links">
            <li><a href="/nda-study-material">NDA Study Material</a></li>
            <li><a href="/cds-ota-study-material">CDS / OTA Study Material</a></li>
            <li><a href="/afcat-study-material">AFCAT Study Material</a></li>
            <li><a href="/nda-pyq">NDA Previous Year Papers</a></li>
            <li><a href="/cds-pyq">CDS Previous Year Papers</a></li>
            <li><a href="/nda-cds-medical-standards">Medical Standards</a></li>
            <li><a href="/age-calculator">NDA CDS Age Calculator</a></li>
            <li><a href="/free-resources">Free Resources</a></li>
            <li><a href="/faq">FAQ</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Stay Updated</h5></div>
          <ul class="footer-links">
            <li><a href="/exam-notifications">Exam Notifications</a></li>
            <li><a href="/blog">All Articles</a></li>
            <li><a href="/free-resources">Free Resources</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <div class="footer-col-head"><div class="footer-col-icon">*</div><h5>Connect</h5></div>
          <div class="footer-connect-details">
            <div class="connect-item"><span class="connect-icon">Map</span><div class="connect-text"><strong>Address</strong>C-73, Inner Ring Road, Marble Market,<br>Sharda Puri, Rajouri Garden,<br>New Delhi - 110015</div></div>
            <div class="connect-item"><span class="connect-icon">Call</span><div class="connect-text"><strong>Phone / WhatsApp</strong><a href="tel:+919818632779">+91 98186 32779</a></div></div>
            <div class="connect-item"><span class="connect-icon">@</span><div class="connect-text"><strong>Email</strong>info@cavalier.in</div></div>
            <div class="connect-item"><span class="connect-icon">Time</span><div class="connect-text"><strong>Hours</strong>Mon - Sat: 9AM to 7PM</div></div>
          </div>
          <div class="footer-cta-btns">
            <a href="https://wa.me/919818632779" target="_blank" rel="noopener" class="footer-btn-wa">WhatsApp Us</a>
            <a href="tel:+919818632779" class="footer-btn-secondary">Call: 98186 32779</a>
            <a href="/contact-us#enquire" class="footer-btn-primary">Enquire Now &rarr;</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="footer-copy">&copy; 2026 <span>The Cavalier</span> &middot; cavalier.in &middot; Serving Defence Aspirants Since <span>2001</span></div>
        <div class="footer-legal">
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms-conditions">Terms & Conditions</a>
          <a href="/refund-policy">Refund Policy</a>
          <a href="/legal-disclaimer">Legal Disclaimer</a>
        </div>
      </div>
    </div>
  </footer>
  <nav class="mnav" aria-label="Quick contact">
    <a class="mnav-call" href="tel:+919818632779"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.2 2.2z"/></svg>Call Now</a>
    <span class="mnav-sep"></span>
    <a class="mnav-wa" href="https://wa.me/919818632779"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-1.7-.8-2.8-1.5-3.9-3.4-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5l-1-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.8.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z"/></svg>WhatsApp</a>
  </nav>
  <script>(function(){var b=document.getElementById('navBurger'),d=document.getElementById('navDrawer'),s=document.getElementById('navScrim'),x=document.getElementById('navClose');if(!b||!d)return;function o(){d.classList.add('open');if(s)s.classList.add('open');b.setAttribute('aria-expanded','true');d.setAttribute('aria-hidden','false');}function c(){d.classList.remove('open');if(s)s.classList.remove('open');b.setAttribute('aria-expanded','false');d.setAttribute('aria-hidden','true');}b.addEventListener('click',o);if(x)x.addEventListener('click',c);if(s)s.addEventListener('click',c);})();</script>`;

// Chrome-only CSS (header + footer). Scoped to chrome classes so it can be safely
// appended to any page without restyling its body/content.
export const CHROME_CSS = `:root{--red:#CC1F1F;--red-dark:#A81818;--black:#0D0D0D;--gray-500:#777;--gray-700:#2A2A2A;--gray-50:#FAFAFA;--gray-100:#F5F5F5;--white:#fff;--border:#E8E8E8;--shadow-sm:0 1px 3px rgba(0,0,0,0.08);--font-display:Georgia,'Times New Roman',serif;--font-body:Arial,Helvetica,sans-serif;--font-mono:'Courier New',monospace}
.cav-rib{display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;padding:8px 14px;background:#0D0D0D;color:#fff;flex-wrap:wrap;font-family:Arial,Helvetica,sans-serif;line-height:1.3}
.cav-rib .cav-it{display:inline-flex;align-items:center;gap:7px;padding:3px 16px;white-space:nowrap}
.cav-rib .cav-it+.cav-it{border-left:1px solid rgba(255,255,255,0.18)}
.cav-rib .cav-hl{color:#FCA5A5;font-weight:800}
.cav-rib .cav-star{color:#FBBF24}
.cav-rib .cav-see{margin-left:6px;background:#CC1F1F;color:#fff;font-weight:800;padding:5px 12px;border-radius:20px;font-size:12px;text-decoration:none}
.cav-rib .cav-see:hover{background:#A81818}
@media(max-width:640px){.cav-rib .cav-it:nth-child(n+3){display:none}.cav-rib{justify-content:space-between;gap:6px}}
.utility-bar{background:#1A1A1A;border-bottom:1px solid #2a2a2a;height:36px;display:flex;align-items:center;padding:0 48px;gap:0}
.utility-bar-links{display:flex;align-items:center;gap:0;flex:1}
.utility-bar-links a{font-size:13px;font-weight:500;color:rgba(255,255,255,0.55);padding:0 14px;height:36px;display:flex;align-items:center;border-right:1px solid rgba(255,255,255,0.08);white-space:nowrap;text-decoration:none}
.utility-bar-links a:first-child{padding-left:0}
.utility-bar-links a.ub-highlight{color:var(--red);font-weight:700}
.utility-bar-links a:hover{color:#fff}
.utility-bar-phone{margin-left:auto;flex-shrink:0}
.utility-bar-phone a{font-size:12px;font-weight:700;color:#fff;display:flex;align-items:center;gap:6px;padding:5px 10px;background:var(--red);border-radius:4px;text-decoration:none}
.header{position:sticky;top:0;z-index:100;background:var(--white);border-bottom:1px solid var(--border);box-shadow:var(--shadow-sm)}
.header-top{display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;max-width:1400px;margin:0 auto}
.logo{display:flex;align-items:center;gap:12px;text-decoration:none}
.logo-svg-header{width:44px;height:44px;border-radius:6px;display:block;flex-shrink:0}
.logo-svg-footer{width:52px;height:52px;border-radius:8px;display:block;flex-shrink:0}
.logo-text{display:flex;flex-direction:column;line-height:1.2}
.logo-name{font-family:var(--font-display);font-size:17px;font-weight:700;color:var(--black);letter-spacing:.2px}
.logo-tagline{font-size:10px;color:var(--gray-500);letter-spacing:1.5px;text-transform:uppercase;font-weight:500}
.header-right{display:flex;align-items:center;gap:16px}
.header-social{display:flex;align-items:center;gap:6px}
.header-social-link{width:30px;height:30px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--gray-500);background:var(--gray-100);border:1px solid var(--border);text-decoration:none;font-size:11px;font-weight:700}
.header-social-link:hover{background:var(--red);color:#fff;border-color:var(--red)}
.header-social-link svg,.header-mobile-wa svg{display:block}
.header-whatsapp:hover,.header-mobile-wa{background:#25D366!important;border-color:#25D366!important;color:#fff!important}
.header-ctas{display:flex;align-items:center;gap:10px}
.btn{display:inline-flex;align-items:center;gap:6px;padding:9px 20px;border-radius:5px;font-size:13px;font-weight:700;font-family:var(--font-body);border:none;letter-spacing:.2px;text-decoration:none}
.btn-solid{background:var(--red);color:var(--white);border:1.5px solid var(--red)}
.btn-solid:hover{background:var(--red-dark);border-color:var(--red-dark);color:#fff}
.header-nav{border-top:1px solid var(--border);background:var(--gray-50)}
.nav-inner{display:flex;align-items:center;gap:0;padding:0 48px;max-width:1400px;margin:0 auto;height:42px;overflow-x:auto}
.nav-link{padding:0 16px;height:42px;display:flex;align-items:center;font-size:14px;font-weight:500;color:var(--gray-700);border-bottom:2px solid transparent;white-space:nowrap;text-decoration:none}
.nav-link:hover{color:var(--red);border-bottom-color:var(--red)}
.nav-divider{width:1px;height:20px;background:var(--border);margin:0 8px;flex-shrink:0}
.footer{background:var(--white);border-top:3px solid var(--red);font-family:var(--font-body)}
.footer-inner{max-width:1400px;margin:0 auto}
.footer-top{padding:36px 48px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border);gap:24px;flex-wrap:wrap;background:var(--gray-50)}
.footer-brand-block{display:flex;align-items:center;gap:14px;flex-shrink:0}
.footer-brand-text .brand-name{font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--black);line-height:1.2}
.footer-brand-text .brand-est{font-size:12px;color:var(--red);font-weight:700;margin-top:2px}
.footer-brand-text .brand-sub{font-size:11px;color:var(--gray-500);margin-top:2px;letter-spacing:.5px}
.footer-contact-strip{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.footer-contact-item{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#fff;border:1.5px solid var(--border);border-radius:8px;text-decoration:none}
.footer-contact-item:hover{border-color:var(--red);box-shadow:var(--shadow-sm)}
.fci-icon{color:var(--red)}
.fci-text{display:flex;flex-direction:column;font-size:13px;color:var(--gray-700);line-height:1.25}
.fci-text strong{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--gray-500);margin-bottom:2px}
.footer-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0;padding:40px 48px}
.footer-col{padding:0 24px;border-right:1px solid var(--border)}
.footer-col:first-child{padding-left:0}
.footer-col:last-child{border-right:none;padding-right:0}
.footer-col-head{display:flex;align-items:center;gap:8px;margin-bottom:14px}
.footer-col-head h5{font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:var(--black)}
.footer-links{list-style:none;margin:0;padding:0}
.footer-links li{margin-bottom:8px}
.footer-links a{font-size:14px;color:var(--gray-500);text-decoration:none}
.footer-links a:hover{color:var(--red)}
.footer-connect-details{display:flex;flex-direction:column;gap:12px}
.connect-item{display:flex;align-items:flex-start;gap:10px}
.connect-icon{color:var(--red);flex-shrink:0}
.connect-text{font-size:13px;color:var(--gray-500);line-height:1.5}
.connect-text strong{display:block;color:var(--black);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:2px}
.footer-cta-btns{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.footer-btn-wa,.footer-btn-primary,.footer-btn-secondary{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;border-radius:6px;font-size:13px;font-weight:700;text-decoration:none}
.footer-btn-wa{background:#25D366;color:#fff}
.footer-btn-primary{background:var(--red);color:#fff}
.footer-btn-secondary{border:1.5px solid var(--border);color:var(--gray-700)}
.footer-bottom{display:flex;align-items:center;justify-content:space-between;padding:16px 48px;gap:20px;background:var(--gray-50);border-top:1px solid var(--border)}
.footer-copy{font-size:12px;color:var(--gray-500);font-family:var(--font-mono)}
.footer-copy span{color:var(--red);font-weight:700}
.footer-legal{display:flex;gap:20px;flex-wrap:wrap}
.footer-legal a{font-size:12px;color:var(--gray-500);text-decoration:none}
.footer-legal a:hover{color:var(--red)}
@media(max-width:1024px){.header-social{display:none}.footer-grid{grid-template-columns:1fr 1fr;gap:28px}.footer-col{border-right:none;padding:0}.footer-col:nth-child(odd){padding-right:18px}.footer-col:nth-child(even){padding-left:18px}}
@media(max-width:768px){.utility-bar{display:none}.header-top{padding:0 16px;height:56px}.logo-svg-header{width:36px;height:36px}.logo-name{font-size:14px}.logo-tagline{display:none}.header-right{gap:8px}.header-ctas .btn-solid{padding:9px 14px;font-size:12px}.header-mobile-wa{display:flex!important;width:36px;height:36px;border-radius:6px;align-items:center;justify-content:center;flex-shrink:0}.header-nav{display:none}.footer-top{padding:24px 16px;flex-direction:column;align-items:flex-start}.footer-contact-strip{flex-direction:column;width:100%;gap:10px}.footer-contact-item{width:100%}.footer-grid{grid-template-columns:1fr 1fr;padding:0 16px;gap:0}.footer-col{padding:20px 0!important;border-bottom:1px solid var(--border)}.footer-col:nth-child(odd){padding-right:14px!important}.footer-col:nth-child(even){padding-left:14px!important}.footer-bottom{flex-direction:column;gap:12px;text-align:center;padding:16px}.footer-legal{justify-content:center;gap:12px}}
/* --- mobile nav upgrade: bigger logo, hamburger drawer, chip strip, bottom action bar --- */
.header .logo-svg-header{width:58px;height:44px}
.nav-burger{display:none;width:42px;height:42px;border:1px solid var(--border);border-radius:8px;background:#fff;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;flex-shrink:0;padding:0}
.nav-burger span{width:18px;height:2px;background:var(--black);border-radius:2px}
.nav-scrim{position:fixed;inset:0;background:rgba(13,13,13,.5);z-index:1200;opacity:0;pointer-events:none;transition:opacity .2s}
.nav-scrim.open{opacity:1;pointer-events:auto}
.nav-drawer{position:fixed;top:0;right:0;bottom:0;width:84%;max-width:340px;background:#fff;z-index:1201;transform:translateX(100%);transition:transform .25s;overflow-y:auto;box-shadow:-8px 0 24px rgba(0,0,0,.18);font-family:var(--font-body)}
.nav-drawer.open{transform:none}
.nd-top{display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid var(--border)}
.nd-top span{font-family:var(--font-display);font-weight:700;font-size:16px}
.nd-x{margin-left:auto;width:34px;height:34px;border:none;background:var(--gray-100);border-radius:8px;font-size:22px;line-height:1;cursor:pointer;color:var(--black)}
.nd-sec{padding:12px 16px;border-bottom:1px solid var(--border)}
.nd-sec h4{font-size:11px;letter-spacing:.6px;text-transform:uppercase;color:#97a0b0;margin:0 0 8px}
.nd-sec a{display:block;padding:9px 0;font-size:15px;font-weight:600;color:var(--black);text-decoration:none}
.nd-sec a:hover{color:var(--red)}
.nd-cta{display:block;margin:16px;background:var(--red);color:#fff;text-align:center;padding:13px;border-radius:9px;font-weight:700;text-decoration:none}
.mnav{display:none}
@media(max-width:768px){
.nav-burger{display:flex}
.header .logo-svg-header{width:54px!important;height:41px!important}
.header-nav{display:block!important;border-top:1px solid var(--border);overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.header-nav::-webkit-scrollbar{display:none}
.header-nav .nav-inner{display:flex;flex-wrap:nowrap;gap:8px;padding:8px 14px;width:max-content;max-width:none}
.header-nav .nav-link{flex:0 0 auto;border:1px solid var(--border);background:var(--gray-50);border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;white-space:nowrap}
.header-nav .nav-divider{display:none}
.mnav{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:1100;background:#fff;border-top:1px solid var(--border);box-shadow:0 -3px 14px rgba(0,0,0,.08)}
.mnav a{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:58px;text-decoration:none;font-size:15px;font-weight:800;font-family:var(--font-body)}
.mnav a svg{width:20px;height:20px}
.mnav .mnav-call{color:var(--red)}
.mnav .mnav-wa{color:#fff;background:#25D366}
.mnav .mnav-sep{flex:0 0 1px;background:var(--border)}
body{padding-bottom:58px}
}`;
