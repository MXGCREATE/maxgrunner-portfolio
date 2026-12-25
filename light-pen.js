(() => {
  "use strict";
  const stage = document.querySelector(".splash");
  const canvas = document.querySelector(".light-ink");
  const ctx = canvas.getContext("2d");
  const desktop = matchMedia("(hover:hover) and (pointer:fine)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const linger = 2400, fade = 1700;
  let strokes = [], active = null, pointerId = null, frame = null, width = 0, height = 0;

  function resize() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = Math.ceil(width*dpr); canvas.height = Math.ceil(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    reset();
  }
  function reset() {
    const captured = pointerId;
    active=null; pointerId=null; strokes=[];
    stage.classList.remove("draw-active");
    if(captured!==null && stage.hasPointerCapture(captured)) stage.releasePointerCapture(captured);
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;ctx.clearRect(0,0,width,height);
  }
  function wake(){ if(frame===null) frame=requestAnimationFrame(render); }
  function point(e) {
    const rect=stage.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  }
  function add(e) {
    const p=point(e),pts=active.points,last=pts[pts.length-1];
    if(Math.hypot(p.x-last.x,p.y-last.y)<1.2) return;
    if(pts.length>4096) pts.splice(0,512);
    pts.push(p);
  }
  function drawStroke(pts,alpha) {
    if(!pts.length||alpha<=0) return;
    ctx.save();
    ctx.lineCap="round";ctx.lineJoin="round";ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
    if(pts.length===1) ctx.lineTo(pts[0].x+.05,pts[0].y);
    else for(let i=1;i<pts.length-1;i++){
      const p=pts[i],n=pts[i+1];ctx.quadraticCurveTo(p.x,p.y,(p.x+n.x)/2,(p.y+n.y)/2);
    }
    if(pts.length>1){const last=pts.at(-1);ctx.lineTo(last.x,last.y)}
    ctx.shadowColor="rgba(255,255,255,.85)";ctx.shadowBlur=12;
    ctx.strokeStyle="rgba(255,255,255,.32)";ctx.lineWidth=5.5;ctx.stroke();
    ctx.shadowBlur=5;ctx.strokeStyle="#fff";ctx.lineWidth=2.1;ctx.stroke();
    ctx.restore();
  }
  function render(now) {
    frame=null;ctx.clearRect(0,0,width,height);
    strokes=strokes.filter(s=>s===active||now-s.end<linger+(reduced.matches?0:fade));
    for(const s of strokes){
      const age=s.end===null?0:now-s.end;
      const progress=Math.max(0,(age-linger)/fade);
      const alpha=reduced.matches?1:Math.max(0,1-progress*progress);
      drawStroke(s.points,alpha);
    }
    if(strokes.length) wake();
  }
  stage.addEventListener("pointerdown",e=>{
    if(!desktop.matches||e.pointerType!=="mouse"||e.button!==0||active||e.target.closest("a,button,.name,.positioning")) return;
    e.preventDefault();active={points:[point(e)],end:null};strokes.push(active);
    if(strokes.length>32) strokes.splice(0,strokes.length-32);
    pointerId=e.pointerId;stage.setPointerCapture(pointerId);stage.classList.add("draw-active");wake();
  });
  stage.addEventListener("pointermove",e=>{
    if(!active||e.pointerId!==pointerId) return;
    if(!(e.buttons&1)){finish(e);return}
    const events=e.getCoalescedEvents?.()||[e];
    for(const item of events.length?events:[e]) add(item);
  });
  function finish(e) {
    if(!active||e.pointerId!==pointerId)return;
    active.end=performance.now();active=null;const id=pointerId;pointerId=null;
    stage.classList.remove("draw-active");if(stage.hasPointerCapture(id)) stage.releasePointerCapture(id);wake();
  }
  stage.addEventListener("pointerup",finish);stage.addEventListener("pointercancel",finish);
  stage.addEventListener("lostpointercapture",finish);
  addEventListener("blur",()=>{if(active)reset()});
  addEventListener("keydown",e=>{if(e.key==="Escape")reset()});
  desktop.addEventListener?.("change",reset);
  new ResizeObserver(resize).observe(stage);resize();
})();
