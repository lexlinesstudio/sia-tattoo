/* Tracking für sia-tattoo.de: Google Tag Manager lädt erst nach Einwilligung "Statistik".
   Ereignisse (dataLayer), keine personenbezogenen Daten:
   funnel_start, funnel_step, funnel_complete, funnel_whatsapp_click, whatsapp_lead_click, tel_lead_click, contact_form_submit_success, gutschein_whatsapp_click
   funnel_complete heißt: alle Fragen beantwortet, letzter Schritt erreicht.
   funnel_whatsapp_click heißt: am Ende auf "Per WhatsApp senden" getippt, WhatsApp öffnet sich mit fertiger Nachricht.
   Ob in WhatsApp wirklich auf "Senden" getippt wird, kann keine Webseite sehen. */
(function(){
  var GTM_ID = "GTM-5PQX9QLL", CK = "sia_consent_v1", d = document, w = window;
  var LIVE = /(^|\.)sia-tattoo\.de$/.test(location.hostname);
  var decided = false, granted = false, loaded = false, waiting = [], once = {};
  function gtag(){ w.dataLayer.push(arguments); }
  function read(){ try { return JSON.parse(localStorage.getItem(CK) || "null"); } catch(e){ return null; } }

  function first(key){
    key = "sia_dl_" + key;
    if(once[key]) return false;
    once[key] = 1;
    try { if(sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); } catch(e){}
    return true;
  }
  function push(name, p, key){
    if(key && !first(key)) return;
    var o = {event:name, page_path:location.pathname}, k;
    /* nicht angegebene Werte leeren, sonst merkt sich der Tag Manager die vom letzten Ereignis */
    o.location = o.funnel = o.step_number = o.step_name = undefined;
    for(k in p) o[k] = p[k];
    w.dataLayer.push(o);
  }
  /* Vor der Cookie-Auswahl bleibt alles nur im Speicher der offenen Seite; bei Ablehnung wird es verworfen */
  function track(name, p, key){
    if(granted) push(name, p || {}, key);
    else if(!decided) waiting.push([name, p || {}, key]);
  }

  function clearCookies(){
    var h = location.hostname.replace(/^www\./, "");
    d.cookie.split(";").forEach(function(c){
      var n = c.split("=")[0].replace(/\s/g, "");
      if(!/^(_ga|_gid|_gat|_gcl)/.test(n)) return;
      ["", ";domain=" + h, ";domain=." + h].forEach(function(x){ d.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + x; });
    });
  }
  function load(){
    if(loaded || !LIVE) return;
    loaded = true;
    w.dataLayer.push({"gtm.start":new Date().getTime(), event:"gtm.js"});
    var s = d.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    d.head.appendChild(s);
  }
  function consent(c){
    if(!c) return;
    var was = granted; decided = true; granted = !!c.stat;
    if(granted && !was){
      w.dataLayer = w.dataLayer || [];
      gtag("consent", loaded ? "update" : "default", {analytics_storage:"granted", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"});
      load();
      waiting.forEach(function(x){ push(x[0], x[1], x[2]); });
    } else if(was && !granted){
      gtag("consent", "update", {analytics_storage:"denied"});
      clearCookies();
      setTimeout(clearCookies, 1000);
    }
    waiting = [];
  }

  /* Wo auf der Seite wurde geklickt? */
  function place(a){
    var c = function(s){ return a.closest && a.closest(s); };
    return c(".wa-float") ? "schwebender-button" : c(".sticky-bar") ? "fussleiste" : c("header") ? "header" : c("#mnav") ? "menue" : c("footer") ? "footer" : c(".hero,.sub-hero") ? "hero" : c("#kontakt") ? "kontakt" : c("#info") ? "info" : (c("section[id]") || {id:"inhalt"}).id;
  }
  d.addEventListener("click", function(e){
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if(!a) return;
    var h = a.getAttribute("href");
    if(/^tel:/.test(h)) track("tel_lead_click", {location:place(a)});
    else if(/wa\.me\/|api\.whatsapp\.com/.test(h)) track("whatsapp_lead_click", {location:place(a)});
  }, true);

  /* Unterseiten haben kein eigenes Cookie-Banner: hier dasselbe wie auf der Startseite */
  function banner(){
    if(d.getElementById("cc")) return;
    var cc = d.createElement("div"), $ = function(i){ return d.getElementById(i); };
    cc.className = "cc"; cc.id = "cc"; cc.setAttribute("role", "dialog"); cc.setAttribute("aria-labelledby", "ccT");
    cc.innerHTML = '<div class="cc-in"><p class="cc-t" id="ccT">Cookies &amp; Datenschutz</p>' +
      '<p class="cc-x">Wir nutzen notwendige Cookies, damit die Seite funktioniert. Mit deiner Zustimmung laden wir außerdem Statistik (Google Tag Manager, Google Analytics) und Google Maps. Du kannst deine Auswahl jederzeit im Footer ändern. Mehr in der <a href="/datenschutz/">Datenschutzerklärung</a>.</p>' +
      '<div class="cc-opts" id="ccOpts"><label><input type="checkbox" checked disabled> Notwendig</label><label><input type="checkbox" id="ccStat"> Statistik</label><label><input type="checkbox" id="ccMedia"> Externe Medien (Google Maps)</label></div>' +
      '<div class="cc-btns"><button class="btn cc-b" type="button" id="ccAll">Alle akzeptieren</button><button class="btn cc-b" type="button" id="ccNec">Nur notwendige</button><button class="cc-link" type="button" id="ccSet">Einstellungen</button><button class="btn cc-b" type="button" id="ccSave" style="display:none">Auswahl speichern</button></div></div>';
    d.body.appendChild(cc);
    function save(s, m){ var c = {stat:s, media:m, t:Date.now()}; try { localStorage.setItem(CK, JSON.stringify(c)); } catch(e){} cc.className = "cc"; consent(c); }
    function show(){ var c = read() || {}; $("ccStat").checked = !!c.stat; $("ccMedia").checked = !!c.media; cc.className = "cc show"; }
    $("ccAll").onclick = function(){ save(true, true); };
    $("ccNec").onclick = function(){ save(false, false); };
    $("ccSet").onclick = function(){ $("ccOpts").className = "cc-opts open"; this.style.display = "none"; $("ccSave").style.display = ""; };
    $("ccSave").onclick = function(){ save($("ccStat").checked, $("ccMedia").checked); };
    var f = d.querySelector("footer .wrap");
    if(f){ var l = d.createElement("a"); l.href = "#"; l.id = "cookieOpen"; l.textContent = "Cookie-Einstellungen"; l.onclick = function(e){ e.preventDefault(); show(); }; f.appendChild(l); }
    if(!read()) setTimeout(show, 600);
  }

  w.dataLayer = w.dataLayer || [];
  w.siaTrack = track; w.siaConsent = consent;
  consent(read());
  banner();
})();
