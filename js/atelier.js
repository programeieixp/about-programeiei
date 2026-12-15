// Atelier motion layer: small, composable interactions with reduced-motion support.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const motionAllowed = () => !reduce.matches && !document.body.classList.contains("reduce-motion");

function addScrollProgress(){
  const bar=document.createElement("div");
  bar.className="scroll-progress";
  bar.setAttribute("aria-hidden","true");
  document.body.append(bar);
  let queued=false;
  const update=()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.transform="scaleX("+ (max>0?window.scrollY/max:0) +")";
    queued=false;
  };
  window.addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});
  update();
}
function addPointerDepth(){
  if(!matchMedia("(hover:hover) and (pointer:fine)").matches || !motionAllowed()) return;
  const visual=document.querySelector(".hero-visual");
  if(!visual) return;
  let frame=0;
  visual.addEventListener("pointermove",event=>{
    if(frame) cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      const r=visual.getBoundingClientRect();
      const x=(event.clientX-r.left)/r.width-.5;
      const y=(event.clientY-r.top)/r.height-.5;
      visual.style.setProperty("--pointer-x",(x*12).toFixed(2)+"px");
      visual.style.setProperty("--pointer-y",(y*12).toFixed(2)+"px");
      visual.style.setProperty("--pointer-rotate",(x*2.5).toFixed(2)+"deg");
    });
  });
  visual.addEventListener("pointerleave",()=>{
    visual.style.setProperty("--pointer-x","0px");
    visual.style.setProperty("--pointer-y","0px");
    visual.style.setProperty("--pointer-rotate","0deg");
  });
}
function addMagneticLinks(){
  if(!matchMedia("(hover:hover) and (pointer:fine)").matches || !motionAllowed()) return;
  document.querySelectorAll(".primary-link,.closing-link").forEach(el=>{
    el.addEventListener("pointermove",event=>{
      const r=el.getBoundingClientRect();
      const x=(event.clientX-r.left-r.width/2)/r.width;
      const y=(event.clientY-r.top-r.height/2)/r.height;
      el.style.transform="translate3d("+(x*5)+"px,"+(y*4)+"px,0)";
    });
    el.addEventListener("pointerleave",()=>{el.style.transform=""});
  });
}
function initActiveNavigation(){
  const links=[...document.querySelectorAll(".desktop-nav a,.bottom-nav a")];
  const sections=["home","links","about-info"].map(id=>document.getElementById(id)).filter(Boolean);
  if(!("IntersectionObserver" in window)) return;
  const observer=new IntersectionObserver(entries=>{
    const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if(!visible)return;
    links.forEach(link=>{
      const active=link.hash==="#"+visible.target.id;
      link.classList.toggle("nav-current",active);
      if(link.closest(".bottom-nav"))link.classList.toggle("active",active);
    });
  },{rootMargin:"-25% 0px -60% 0px",threshold:[0,.15,.4]});
  sections.forEach(section=>observer.observe(section));
}
function init(){
  addScrollProgress();
  addPointerDepth();
  addMagneticLinks();
  initActiveNavigation();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
