/* Smile Care embed SDK. One tag:
   <script src="/agent.js" data-clinic-id="SCC-1001" data-theme="teal" data-lang="kn,hi,en"></script> */
(function(){
  var s=document.currentScript, cfg={clinic:s.getAttribute("data-clinic-id")||"SCC-1001",theme:s.getAttribute("data-theme")||"teal",
    lang:(s.getAttribute("data-lang")||"en").split(",")[0],src:s.getAttribute("data-src")||new URL("widget.html",s.src).href};
  var color={teal:"#0e7c86",blue:"#2563eb",green:"#059669"}[cfg.theme]||"#0e7c86";
  var b=document.createElement("button");b.textContent="Chat";b.setAttribute("aria-label","Open booking assistant");
  b.style.cssText="position:fixed;right:20px;bottom:20px;z-index:2147483000;border:0;border-radius:28px;padding:14px 20px;color:#fff;font:600 15px system-ui;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);background:"+color;
  var f=document.createElement("iframe");f.title="Booking assistant";f.allow="microphone";
  f.style.cssText="position:fixed;right:20px;bottom:76px;width:min(420px,calc(100vw - 40px));height:min(680px,calc(100vh - 100px));border:0;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.3);z-index:2147483000;display:none;background:#fff";
  var loaded=false;b.onclick=function(){var open=f.style.display==="none";f.style.display=open?"block":"none";b.textContent=open?"Close":"Chat";
    if(open&&!loaded){f.src=cfg.src+"?clinic="+encodeURIComponent(cfg.clinic)+"&lang="+cfg.lang;loaded=true;}};
  document.body.appendChild(f);document.body.appendChild(b);window.SmileCareAgent=cfg;
})();
