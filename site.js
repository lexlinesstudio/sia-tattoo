(function(){
  var d = document, html = d.documentElement;
  var bg = d.getElementById("burger"), mn = d.getElementById("mnav");
  if(bg && mn){
    bg.onclick = function(){ var o = d.body.className.indexOf("menu-open") < 0; d.body.className = o ? d.body.className + " menu-open" : d.body.className.replace(/\s*menu-open/g, ""); bg.setAttribute("aria-expanded", o ? "true" : "false"); bg.setAttribute("aria-label", o ? "Menü schließen" : "Menü öffnen"); d.body.style.overflow = o ? "hidden" : ""; };
    [].forEach.call(mn.querySelectorAll("a"), function(a){ a.addEventListener("click", function(){ if(d.body.className.indexOf("menu-open") > -1) bg.onclick(); }); });
  }
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, {rootMargin:"0px 0px -8% 0px"});
    [].forEach.call(d.querySelectorAll(".rv"), function(n){ io.observe(n); });
  } else { html.className += " no-io"; }
  var bar = d.body.className.indexOf("sub") > -1 && d.getElementById("stickyBar");
  if(bar){ var on = function(){ var y = window.pageYOffset || html.scrollTop; bar.className = "sticky-bar" + (y > 160 && window.innerWidth < 960 ? " show" : ""); }; window.addEventListener("scroll", on, {passive:true}); on(); }
  /* Die Kunst des Weglassens: Skizze zeichnet sich beim Scrollen, danach erscheint das echte Tattoo */
  var ka = d.getElementById("kunstArt"), kr = d.getElementById("kunstReveal"), ks = d.getElementById("weglassen");
  if(ka && kr && ks){
    var steps = ks.querySelectorAll(".k-step");
    var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cl = function(n, c, on){ if(on){ if(n.className.indexOf(" " + c) < 0) n.className += " " + c; } else n.className = n.className.replace(" " + c, ""); };
    var setP = function(p){
      var q = Math.max(0, Math.min(1, p / 0.6));
      kr.style.height = (q * 104) + "%";
      var th = [0.02, 0.1, 0.25, 0.45, 0.9];
      for(var j = 0; j < steps.length; j++) cl(steps[j], "on", p >= (th[j] || 0.9));
      cl(ka, "skin", p >= 0.7); cl(ka, "done", p >= 0.9);
    };
    if(rm){ for(var j = 0; j < steps.length; j++) steps[j].className += " on"; ka.className += " skin done"; }
    else {
      ks.className += " k-anim";
      var tick = false;
      var upd = function(){ tick = false; var r = ka.getBoundingClientRect(), vh = window.innerHeight || html.clientHeight;
        var end = Math.max(vh * 0.1, vh * 0.5 - r.height / 2), p = (vh * 0.92 - r.top) / (vh * 0.92 - end); setP(Math.max(0, Math.min(1, p))); };
      window.addEventListener("scroll", function(){ if(!tick){ tick = true; (window.requestAnimationFrame || setTimeout)(upd, 16); } }, {passive:true});
      window.addEventListener("resize", upd); upd();
    }
  }
  /* Unterseiten mit Vollbild-Header: Kopfzeile transparent bis Scroll, Video erst nach dem Laden */
  if(d.body.className.indexOf("sub-full") > -1){
    var hd = d.querySelector("header.top");
    if(hd){ var hs = function(){ var y = window.pageYOffset || html.scrollTop; hd.className = "top" + (y > 60 ? " solid" : ""); }; window.addEventListener("scroll", hs, {passive:true}); hs(); }
    var lv = d.querySelector("video.lazy-vid");
    var slow = navigator.connection && navigator.connection.saveData;
    if(lv && !slow && lv.canPlayType && lv.canPlayType("video/mp4")){
      var go = function(){ setTimeout(function(){ lv.src = lv.getAttribute("data-src"); lv.load(); var p = lv.play(); if(p && p.catch) p.catch(function(){}); lv.className += " on"; }, 50); };
      if(d.readyState === "complete") go(); else window.addEventListener("load", go);
    }
  }
})();
/* Master §3: kein einzelnes Wort allein in der letzten Headline-Zeile (auch ohne text-wrap:balance, z. B. ältere iPhones) */
(function(){
  var els = document.querySelectorAll("h1,h2,h3,.fh,.cta-title,blockquote,.k-big");
  for(var i = 0; i < els.length; i++){
    var e = els[i], tw = document.createTreeWalker(e, 4, null, false), last = null, n;
    while((n = tw.nextNode())){ if(/\S/.test(n.nodeValue)) last = n; }
    if(!last) continue;
    var v = last.nodeValue.replace(/\s+$/, ""), k = v.lastIndexOf(" ");
    if(k > 0 && v.length - k < 14) last.nodeValue = v.slice(0, k) + " " + v.slice(k + 1) + last.nodeValue.slice(v.length);
  }
})();
/* Slideshows: laufen automatisch weiter, lassen sich aber mit dem Finger (oder Trackpad) schneller wischen */
(function(){
  var rows = document.querySelectorAll(".slide-row, .rev-slider");
  if(!rows.length || !window.requestAnimationFrame) return;
  [].forEach.call(rows, function(row){
    var track = row.querySelector(".slide-track, .rev-track");
    if(!track) return;
    var cs = window.getComputedStyle(track);
    var dur = parseFloat(cs.animationDuration || cs.webkitAnimationDuration) || 48;
    var dir = (cs.animationName || cs.webkitAnimationName || "").indexOf("slR") > -1 ? -1 : 1;
    row.className += " js-swipe";
    var half = 0, pos = 0, last = 0, hold = false, hover = false, resumeAt = 0, setting = false;
    function measure(){ half = track.scrollWidth / 2; }
    function wrap(v){ if(half <= 0) return v; while(v >= half) v -= half; while(v < 0) v += half; return v; }
    function setPos(v){ pos = wrap(v); setting = true; row.scrollLeft = pos; }
    measure(); setPos(dir < 0 ? half - 1 : 0);
    /* erst losfahren, wenn das Laufband ins Bild kommt – so sieht man die ersten Bilder (Favoriten) zuerst */
    var seen = !("IntersectionObserver" in window);
    if(!seen){ var sio = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ seen = true; resumeAt = Math.max(resumeAt, Date.now() + 1500); sio.disconnect(); } }, {threshold:0.4}); sio.observe(row); }
    function stopAuto(){ hold = true; }
    function startAuto(){ hold = false; resumeAt = Date.now() + 1800; pos = row.scrollLeft; }
    row.addEventListener("touchstart", stopAuto, {passive:true});
    row.addEventListener("touchend", startAuto, {passive:true});
    row.addEventListener("touchcancel", startAuto, {passive:true});
    row.addEventListener("pointerdown", function(e){ if(e.pointerType !== "touch") stopAuto(); });
    row.addEventListener("pointerup", function(e){ if(e.pointerType !== "touch") startAuto(); });
    row.addEventListener("mouseenter", function(){ hover = true; });
    row.addEventListener("mouseleave", function(){ hover = false; pos = row.scrollLeft; });
    row.addEventListener("wheel", function(e){ if(Math.abs(e.deltaX) > Math.abs(e.deltaY)) resumeAt = Date.now() + 1800; }, {passive:true});
    row.addEventListener("scroll", function(){
      if(setting){ setting = false; return; }
      var x = row.scrollLeft;
      if(half > 0 && (x < 4 || x > half * 1.5)){ setPos(x < 4 ? x + half : x - half); }
      else pos = x;
      resumeAt = Math.max(resumeAt, Date.now() + 1200);
    }, {passive:true});
    window.addEventListener("resize", function(){ measure(); setPos(pos); });
    if(window.addEventListener) window.addEventListener("load", function(){ measure(); setPos(pos); });
    function tick(t){
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if(seen && !hold && !hover && Date.now() > resumeAt && half > 0){ setPos(pos + dir * (half / dur) * dt); }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  });
})();
