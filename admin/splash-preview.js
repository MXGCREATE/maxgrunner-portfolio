(() => {
  "use strict";
  if (!window.CMS || !CMS.registerPreviewTemplate || !CMS.React) return;
  const { createElement:h, useState } = CMS.React;
  const base = new URL("../", document.baseURI);
  CMS.registerPreviewStyle(new URL("./splash-preview.css", document.baseURI).href);
  const defaultImage = new URL("assets/splash/ocean-dusk.jpg",base).href;
  const pct=(v,d)=>Number.isFinite(Number(v))&&v!==null&&v!==""?Math.max(0,Math.min(100,Number(v))):d;
  function readAsset(image,getAsset){
    if(typeof image!=="string"||!image)return defaultImage;
    try{const asset=getAsset(image);if(asset?.url)return asset.url}catch{}
    try{const url=new URL(image,base);return url.protocol==="https:"||url.origin===base.origin||url.protocol==="blob:"?url.href:defaultImage}catch{return defaultImage}
  }
  function Frame({data,photo,asset,kind}){
    const pos=kind==="mobile"?[pct(photo.mobileX,50),pct(photo.mobileY,50)]:[pct(photo.desktopX,50),pct(photo.desktopY,29)];
    const label=data.currentLinkText, current=data.current||"";
    const at=typeof label==="string"&&label?current.indexOf(label):-1;
    const line=at<0?current:[current.slice(0,at),h("span",{className:"sp-link",key:"link"},label),current.slice(at+label.length)];
    const lines=Array.isArray(data.specialties)?data.specialties:[];
    return h("section",{className:"sp-frame "+kind,"aria-label":kind+" landing page preview"},
      h("img",{className:"sp-bg",src:asset,alt:"",style:{objectPosition:pos.map(v=>v+"%").join(" ")}}),
      h("div",{className:"sp-top"},h("span",{className:"sp-name"},data.name||"Max Grunner."),h("span",{className:"sp-social","aria-hidden":true},"in")),
      h("div",{className:"sp-info"},h("h1",{className:"sp-title"},lines.map((line,i)=>h("span",{key:i},line))),
        h("p",{className:"sp-credentials"},h("span",{className:"sp-detail"},data.experience||""),h("span",{className:"sp-current"},line))));
  }
  function SplashPreview({entry,getAsset}){
    const data=entry.get("data")?.toJS?.()||{};
    const photos=(Array.isArray(data.backgrounds)?data.backgrounds:[]).map(p=>typeof p==="string"?{image:p}:p).filter(Boolean);
    const [selected,setSelected]=useState(0);
    const index=Math.min(selected,Math.max(0,photos.length-1));
    const photo=photos[index]||{};
    const asset=readAsset(photo.image,getAsset);
    return h("div",{className:"sp-editor"},h("div",{className:"sp-caption"},"Preview before saving"),
      h("p",{className:"sp-note"},"This shows the selected image behind the current draft text. Select any photo to check its desktop and mobile crop."),
      photos.length>1&&h("label",{className:"sp-select"},"Photo to preview",h("select",{value:index,onChange:e=>setSelected(Number(e.target.value))},photos.map((p,i)=>h("option",{key:i,value:i},"Photo "+(i+1))))),
      h("div",{className:"sp-note"},data.mode==="slideshow"?photos.length+" photos · Slideshow":"Single photo · First image on the live site"),
      h("div",{className:"sp-label"},"Desktop"),h(Frame,{data,photo,asset,kind:"desktop"}),
      h("div",{className:"sp-label"},"Mobile"),h(Frame,{data,photo,asset,kind:"mobile"}));
  }
  CMS.registerPreviewTemplate("splash_page",SplashPreview);
})();
