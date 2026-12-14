(()=>{
"use strict";
const $=id=>document.getElementById(id),wrap=$("avatar-wrap"),ornament=$("avatar-ornament"),frame=$("avatar-frame-path"),glow=$("avatar-glow-path"),clip=$("avatar-image-clip-path");
const previewOrnament=$("studio-preview-ornament"),previewPath=$("studio-preview-path"),previewGlow=$("studio-preview-glow"),previewImage=$("studio-preview-image"),profileImage=$("profile-image");
const KEY="material-you-v6-avatar-studio",defaults={preset:"flower",petals:8,speed:36,direction:"normal",size:116,depth:18,roundness:50,morph:12,glow:45,border:3,inner:78,colorA:"#bca7f5",colorB:"#e9a9c4",animate:true,customPath:""};
const limits={petals:[4,16],speed:[12,120],size:[100,148],depth:[4,38],roundness:[0,100],morph:[0,35],glow:[0,100],border:[0,10],inner:[58,92]};
let s={...defaults},spinTimer;
function read(){try{s={...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){s={...defaults}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function num(k,v){const n=Number(v);return Number.isFinite(n)?Math.max(limits[k][0],Math.min(limits[k][1],n)):defaults[k]}
function validPath(d){return typeof d==="string"&&d.length>10&&d.length<1800&&/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(d)&&/[Mm]/.test(d)&&/[Zz]/.test(d)}
function path(){
 if(s.preset==="custom"&&validPath(s.customPath))return s.customPath;
 let n=s.preset==="circle"?0:s.preset==="diamond"?4:s.preset==="hexagon"?6:s.preset==="octagon"?8:s.petals;
 const pts=[],steps=Math.max(64,(n||8)*12),depth=s.depth/100;
 for(let i=0;i<steps;i++){
  const a=-Math.PI/2+i*Math.PI*2/steps;let wave=n?Math.cos(a*n):0;
  if(s.preset==="rosette")wave=Math.cos(a*n*2);if(s.preset==="multi-flower")wave=.72*Math.cos(a*n)+.28*Math.cos(a*n*2);if(s.preset==="scallop")wave=Math.cos(a*n*1.5);
  if(s.preset==="blob"||s.preset==="organic")wave=.58*Math.sin(a*3+1)+.32*Math.cos(a*5-.4)+.1*Math.sin(a*2);
  if(s.preset==="squircle")wave=Math.cos(a*4)*.06;
  if(s.preset==="rounded"||s.preset==="circle")wave=0;
  let amp=.62*depth;
  if(s.preset==="starburst")amp=.42;
  if(s.preset==="soft-star")amp=.20;
  if(s.preset==="diamond")amp=.42;
  if(s.preset==="hexagon"||s.preset==="octagon")amp=.08;
  const r=48*(1+wave*amp);pts.push([60+Math.cos(a)*r,60+Math.sin(a)*r]);
 }
 return "M "+pts.map(p=>p.map(v=>v.toFixed(2)).join(" ")).join(" L ")+" Z";
}
function renderPath(){const d=path();[frame,glow,previewPath,previewGlow,clip].forEach(el=>el.setAttribute("d",d))}
function update(){
 const p=s.preset;wrap.dataset.preset=p;wrap.style.setProperty("--avatar-size",s.size+"px");wrap.style.setProperty("--avatar-speed",s.speed+"s");wrap.style.setProperty("--avatar-inner",s.inner/100);wrap.style.setProperty("--avatar-glow",s.glow/100);wrap.style.setProperty("--avatar-border",s.border+"px");wrap.style.setProperty("--avatar-image-radius",(100-s.roundness*.62)+"%");wrap.style.setProperty("--avatar-morph-scale",1+s.morph/1000);$("studio-preview-wrap").style.setProperty("--avatar-morph-scale",1+s.morph/1000);
 const dir=s.direction==="reverse"?"reverse":"normal";ornament.style.animationDirection=dir;previewOrnament.style.animationDirection=dir;
 const bloom=Math.max(3,9-s.morph/7);ornament.style.animationDuration=s.speed+"s, "+bloom+"s";previewOrnament.style.animationDuration=s.speed+"s, "+bloom+"s";
 wrap.classList.toggle("is-animating",s.animate);$("studio-preview-wrap").classList.toggle("is-animating",s.animate);
 $("avatar-stop-a").setAttribute("stop-color",s.colorA);$("avatar-stop-b").setAttribute("stop-color",s.colorB);
 [frame,previewPath].forEach(el=>{el.setAttribute("stroke","url(#avatar-gradient)");el.setAttribute("stroke-width",s.border)});
 [glow,previewGlow].forEach(el=>{el.setAttribute("stroke","url(#avatar-gradient)");el.setAttribute("opacity",s.glow/100)});
 // Keep the actual profile photo in its normal rounded shape. The selected preset
 // belongs to the decorative SVG frame only; never clip the user photo into a flower.
 wrap.style.setProperty("--avatar-clip","none");$("studio-preview-avatar").style.setProperty("--avatar-clip","none");
 $("studio-preview-wrap").style.setProperty("--avatar-inner",s.inner/100);$("studio-preview-wrap").style.setProperty("--avatar-image-radius",(100-s.roundness*.62)+"%");
 const opt=$("avatar-preset").querySelector('option[value="'+p+'"]');$("studio-shape-name").textContent=opt?opt.textContent:p;
 $("custom-path-control").style.display=p==="custom"?"block":"none";
 $("avatar-preset").value=p;$("avatar-direction").value=s.direction;$("avatar-color-a").value=s.colorA;$("avatar-color-b").value=s.colorB;$("avatar-custom-path").value=s.customPath;
 const vals={petals:s.petals,speed:s.speed+"s",size:s.size+"px",depth:s.depth+"%",roundness:s.roundness+"%",morph:s.morph+"%",glow:s.glow+"%",border:s.border+"px",inner:s.inner+"%"};
 Object.keys(vals).forEach(k=>{$("avatar-"+k).value=s[k];$("avatar-"+k+"-value").textContent=vals[k]});
 $("avatar-animation").setAttribute("aria-checked",String(s.animate));
}
function apply(){renderPath();update();save()}
Object.keys(limits).forEach(k=>$("avatar-"+k).addEventListener("input",e=>{s[k]=num(k,e.target.value);apply()}));
$("avatar-preset").addEventListener("change",e=>{s.preset=e.target.value;apply()});
$("avatar-direction").addEventListener("change",e=>{s.direction=e.target.value;update();save()});
$("avatar-color-a").addEventListener("input",e=>{s.colorA=e.target.value;update();save()});
$("avatar-color-b").addEventListener("input",e=>{s.colorB=e.target.value;update();save()});
$("avatar-custom-path").addEventListener("input",e=>{s.customPath=e.target.value;renderPath();update();save()});
$("avatar-animation").addEventListener("click",()=>{s.animate=!s.animate;update();save()});
$("avatar-reset").addEventListener("click",()=>{s={...defaults};apply()});
function spin(){if(document.body.classList.contains("reduce-motion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;wrap.classList.remove("is-spinning");void wrap.offsetWidth;wrap.classList.add("is-spinning");clearTimeout(spinTimer);spinTimer=setTimeout(()=>wrap.classList.remove("is-spinning"),1300)}
$("avatar-spin").addEventListener("click",spin);$("avatar").addEventListener("click",spin);
new MutationObserver(()=>{previewImage.src=profileImage.currentSrc||profileImage.src}).observe(profileImage,{attributes:true,attributeFilter:["src"]});previewImage.src=profileImage.src;
read();Object.keys(limits).forEach(k=>s[k]=num(k,s[k]));
if(!validPath(s.customPath))s.customPath="";
if(!["normal","reverse"].includes(s.direction))s.direction="normal";
if(!["circle","rounded","squircle","flower","multi-flower","rosette","scallop","blob","organic","starburst","soft-star","diamond","hexagon","octagon","custom"].includes(s.preset))s.preset="flower";
if(typeof s.animate!=="boolean")s.animate=true;apply();
})();