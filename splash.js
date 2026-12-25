(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const photo = document.querySelector(".photo"), pause = document.querySelector(".pause-slides");
  const overlay = photo.cloneNode();
  overlay.removeAttribute("src"); overlay.classList.add("photo-next"); photo.after(overlay);
  let active=photo, next=overlay, photos=[], index=0, timer=0, generation=0, delay=6000, running=false;
  const percent=(value,fallback)=>Number.isFinite(Number(value))&&value!==null&&value!==""?Math.min(100,Math.max(0,Number(value))):fallback;
  function normalize(item){
    if(typeof item==="string")item={image:item};
    if(!item||typeof item.image!=="string"||!item.image.trim())return null;
    try{const u=new URL(item.image,location.href);if(u.origin!==location.origin&&u.protocol!=="https:")return null;
      return {url:u.href,desktopX:percent(item.desktopX,50),desktopY:percent(item.desktopY,29),mobileX:percent(item.mobileX,50),mobileY:percent(item.mobileY,50),landscapeY:percent(item.landscapeY,46)};
    }catch{return null}
  }
  function position(img,p){
    for(const [key,val] of Object.entries({"desktop-x":p.desktopX,"desktop-y":p.desktopY,"wide-y":Math.max(0,p.desktopY-3),"mobile-x":p.mobileX,"mobile-y":p.mobileY,"landscape-y":p.landscapeY}))img.style.setProperty("--"+key,val+"%");
  }
  async function show(p,fade=false){
    if(!p)return;
    const token=++generation;
    if(!fade||reduce.matches){
      active.style.zIndex="-2";active.style.opacity="1";active.src=p.url;position(active,p);next.style.opacity="0";return;
    }
    next.style.zIndex="-2";next.style.opacity="0";active.style.zIndex="-3";
    next.src=p.url;position(next,p);
    try{await next.decode()}catch{return}
    if(token!==generation)return;
    next.style.opacity="1";
    const previous=active;active=next;next=previous;
    setTimeout(()=>{if(token===generation){next.style.opacity="0"}},950);
  }
  function stop(){clearInterval(timer);running=false;pause.textContent="Play";pause.setAttribute("aria-label","Play background slideshow")}
  function start(){
    if(photos.length<2||reduce.matches)return;
    stop();running=true;pause.textContent="Pause";pause.setAttribute("aria-label","Pause background slideshow");
    timer=setInterval(()=>{if(document.hidden)return;index=(index+1)%photos.length;show(photos[index],true)},delay);
  }
  pause.addEventListener("click",()=>running?stop():start());
  reduce.addEventListener?.("change",()=>{if(reduce.matches){stop();pause.hidden=true}});
  function text(selector,value){if(typeof value==="string")document.querySelector(selector).textContent=value}
  function configure(data){
    if(!data||typeof data!=="object")return;
    stop();
    text(".name",data.name);text(".credential-detail",data.experience);
    if(Array.isArray(data.specialties)&&data.specialties.length){
      document.querySelector("h1").replaceChildren(...data.specialties.filter(v=>typeof v==="string").map(value=>{const node=document.createElement("span");node.textContent=value;return node}));
    }
    if(typeof data.current==="string"){
      const el=document.querySelector(".current");el.textContent=data.current;
      const label=data.currentLinkText;
      if(typeof label==="string"&&label&&typeof data.currentLinkUrl==="string"){
        const at=data.current.indexOf(label);
        try{const u=new URL(data.currentLinkUrl);if(at>=0&&u.protocol==="https:"){
          const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;
          el.replaceChildren(document.createTextNode(data.current.slice(0,at)),a,document.createTextNode(data.current.slice(at+label.length)));
        }}catch{}
      }
    }
    if(typeof data.linkedin==="string"){try{const u=new URL(data.linkedin);if(u.protocol==="https:")document.querySelector(".social").href=u.href}catch{}}
    const list=(Array.isArray(data.backgrounds)?data.backgrounds:[]).map(normalize).filter(Boolean);
    photos=list.length?list:[normalize("/assets/splash/ocean-dusk.jpg")];
    index=0;show(photos[0]);delay=Math.min(30000,Math.max(5,Number(data.intervalSeconds)||6)*1000);
    const showControls=data.mode==="slideshow"&&photos.length>1&&!reduce.matches;
    pause.hidden=!showControls;if(showControls)start();
  }
  fetch("data/splash.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("settings");return r.json()}).then(configure).catch(()=>{});
  if(matchMedia("(hover:hover) and (pointer:fine)").matches){
    const cursor=document.createElement("div");cursor.className="custom-cursor";cursor.setAttribute("aria-hidden","true");document.body.append(cursor);
    const clear=()=>{document.documentElement.classList.remove("has-cursor");cursor.classList.remove("shown")};
    addEventListener("pointermove",e=>{
      if(e.pointerType!=="mouse"){clear();return}
      cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px";
      cursor.classList.toggle("on-link",!!e.target.closest?.("a,button"));
      cursor.classList.add("shown");document.documentElement.classList.add("has-cursor")
    },{passive:true});
    document.addEventListener("pointerleave",clear);addEventListener("blur",clear);addEventListener("keydown",e=>{if(e.key==="Tab")clear()});
  }
})();
