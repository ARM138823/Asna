const camera=document.getElementById("camera");
const cover=document.getElementById("cover");
const pages=[...document.querySelectorAll(".page-front")];
const tip=document.getElementById("tip");
const caption=document.getElementById("caption");
const replay=document.getElementById("replay");

let current=0, ready=false, startX=null, startY=null, moved=false, autoTimer=null, turning=false;

function stack(){
  pages.forEach((p,i)=>{
    p.style.zIndex=pages.length-i;
    p.style.transform="rotateY(0deg)";
  });
}
function showState(){
  pages.forEach((p,i)=>{
    const turned=i<current;
    p.style.zIndex=turned?i:pages.length-i;
    p.style.transform=turned?"rotateY(-178deg)":"rotateY(0deg)";
    if(turned)p.classList.add("turning");else p.classList.remove("turning");
  });
  if(current===0){
    tip.style.opacity="1";
  }else{
    tip.style.opacity=current===pages.length-1?"0":"1";
  }
  if(current===pages.length-1) replay.classList.add("show");
  else replay.classList.remove("show");
}
function openBook(){
  camera.classList.add("arrived");
  caption.style.opacity="0";
  setTimeout(()=>{
    cover.classList.add("open");
    setTimeout(()=>{
      ready=true;
      current=0;
      showState();
      tip.style.opacity="1";
    },2500);
  },3800);
}
function turn(dir){
  if(!ready || turning)return;
  let next=current;
  if(dir==="next" && current<pages.length-1) next++;
  if(dir==="prev" && current>0) next--;
  if(next===current)return;

  turning=true;
  current=next;
  showState();

  // Match the longer physical page-turn animation.
  setTimeout(()=>{ turning=false; }, 2200);
}
function start(e){
  if(!ready)return;
  const p=e.touches?e.touches[0]:e;
  startX=p.clientX;startY=p.clientY;moved=false;
}
function move(e){
  if(startX===null)return;
  const p=e.touches?e.touches[0]:e;
  const dx=p.clientX-startX,dy=p.clientY-startY;
  if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)){
    moved=true;
    if(e.cancelable)e.preventDefault();
  }
}
function end(e){
  if(startX===null)return;
  const p=e.changedTouches?e.changedTouches[0]:e;
  const dx=p.clientX-startX;
  startX=startY=null;
  if(!moved||Math.abs(dx)<45)return;
  turn(dx<0?"next":"prev");
}
document.addEventListener("touchstart",start,{passive:true});
document.addEventListener("touchmove",move,{passive:false});
document.addEventListener("touchend",end,{passive:true});
document.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")start(e)});
document.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")move(e)});
document.addEventListener("pointerup",e=>{if(e.pointerType==="mouse")end(e)});
document.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft")turn("next");
  if(e.key==="ArrowRight")turn("prev");
});
replay.addEventListener("click",()=>{
  ready=false;current=0;replay.classList.remove("show");tip.style.opacity="0";
  cover.classList.remove("open");camera.classList.remove("arrived");
  stack();caption.style.opacity=".8";
  setTimeout(openBook,700);
});
stack();
setTimeout(openBook,900);
