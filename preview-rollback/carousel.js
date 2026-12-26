(()=>{"use strict";
const track=document.querySelector("#services-carousel"),prev=document.querySelector(".services-prev"),next=document.querySelector(".services-next"),cards=[...track.querySelectorAll(".service")];
const behavior=()=>matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
function update(){prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2}
function move(direction){track.scrollBy({left:direction*(cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0)),behavior:behavior()})}
prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));track.addEventListener("scroll",update,{passive:true});addEventListener("resize",update);
track.addEventListener("keydown",e=>{if(e.target!==track||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();if(e.key==="Home"||e.key==="End")track.scrollTo({left:e.key==="Home"?0:track.scrollWidth,behavior:behavior()});else move(e.key==="ArrowRight"?1:-1)});
update();
// Preview never sends a real request or exposes entered contact data.
const form=document.querySelector("#callback-form");form.addEventListener("submit",e=>{e.preventDefault();if(form.reportValidity())document.querySelector("#lead-status").textContent="Форма заполнена корректно. В предпросмотре заявка не отправляется.";});form.querySelector("fieldset").disabled=false;document.querySelector("#lead-submit").disabled=false;
})();
