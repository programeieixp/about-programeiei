// Advanced site-wide customization. Settings are local to this browser and safe to reset.
const KEY = "dreamscape-customization-v1";
const DEFAULTS = { accent:"", width:1160, radius:24, glow:55, blur:20, scale:"1", grid:true, ambient:true, glass:true };
const $ = (id) => document.getElementById(id);
const controls = {
  accent:$("custom-accent"), width:$("custom-width"), radius:$("custom-radius"),
  glow:$("custom-glow"), blur:$("custom-blur"), scale:$("custom-scale"),
  grid:$("grid-switch"), ambient:$("glow-switch"), glass:$("glass-switch")
};
function load(){
  try{return {...DEFAULTS,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {...DEFAULTS}}
}
function save(state){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function apply(state){
  const root=document.body;
  root.classList.toggle("custom-accent-active",/^#[0-9a-f]{6}$/i.test(state.accent));
  if(/^#[0-9a-f]{6}$/i.test(state.accent))root.style.setProperty("--user-accent",state.accent);
  root.style.setProperty("--custom-page-width",Math.max(900,Math.min(1440,Number(state.width)||1160))+"px");
  root.style.setProperty("--custom-radius",Math.max(10,Math.min(40,Number(state.radius)||24))+"px");
  root.style.setProperty("--custom-glow",Math.max(0,Math.min(100,Number(state.glow)||0))/100);
  root.style.setProperty("--custom-blur",Math.max(0,Math.min(32,Number(state.blur)||0))+"px");
  root.style.setProperty("--custom-scale",["0.9","1","1.08","1.15"].includes(String(state.scale))?state.scale:"1");
  root.classList.toggle("grid-off",!state.grid);
  root.classList.toggle("ambient-off",!state.ambient);
  root.classList.toggle("glass-off",!state.glass);
  controls.accent.value=state.accent||"#b9a9ff";
  for(const key of ["width","radius","glow","blur","scale"])controls[key].value=state[key];
  $("custom-width-value").textContent=state.width+"px";
  $("custom-radius-value").textContent=state.radius+"px";
  $("custom-glow-value").textContent=state.glow+"%";
  $("custom-blur-value").textContent=state.blur+"px";
  for(const key of ["grid","ambient","glass"])controls[key].setAttribute("aria-checked",String(!!state[key]));
}
export function initCustomization(){
  let state=load();
  apply(state);
  const bind=(key,control,immediate=false)=>{
    control.addEventListener(immediate?"change":"input",()=>{
      state[key]=key==="accent"?control.value:key==="scale"?control.value:Number(control.value);
      apply(state);save(state);
    });
  };
  bind("accent",controls.accent);
  for(const key of ["width","radius","glow","blur"])bind(key,controls[key]);
  bind("scale",controls.scale,true);
  for(const key of ["grid","ambient","glass"]){
    controls[key].addEventListener("click",()=>{state[key]=!state[key];apply(state);save(state)});
  }
  $("custom-accent-reset").addEventListener("click",()=>{
    state.accent="";apply(state);save(state);
  });
  $("customizer-reset").addEventListener("click",()=>{
    state={...DEFAULTS};apply(state);save(state);
  });
}
