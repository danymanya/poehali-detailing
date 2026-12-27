(()=>{
"use strict";
const track=document.querySelector("#services-carousel"),prev=document.querySelector(".services-prev"),next=document.querySelector(".services-next"),cards=[...track.querySelectorAll(".service")];
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const behavior=()=>reduced.matches?"auto":"smooth";
function motion(el, frames, options){if(reduced.matches||typeof el.animate!=="function")return null;return el.animate(frames,{...options,easing:"cubic-bezier(.2,.7,.25,1)"});}
function setPrice(el,value,animated){if(el.textContent===value)return;el.textContent=value;if(animated)motion(el,[{opacity:.45,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],{duration:240});}

function update(){prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2}
function move(direction){track.scrollBy({left:direction*(cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0)),behavior:behavior()})}
prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));track.addEventListener("scroll",update,{passive:true});addEventListener("resize",update);
track.addEventListener("keydown",e=>{if(e.target!==track||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();if(e.key==="Home"||e.key==="End")track.scrollTo({left:e.key==="Home"?0:track.scrollWidth,behavior:behavior()});else move(e.key==="ArrowRight"?1:-1)});
update();
const info={
 wash:{title:"Мойка автомобиля",select:"Мойка автомобиля",category:"Уход"},
 polish:{title:"Полировка кузова",select:"Полировка кузова",category:"Кузов",price:"По запросу",description:"Удаляем мелкие царапины, потёртости и следы от моек, возвращаем кузову блеск и глубину цвета. Подбираем степень полировки после осмотра лакокрасочного покрытия. После полировки по желанию можно нанести керамическое покрытие или воск для дополнительной защиты кузова. Стоимость покрытия уточняется отдельно."},
 clean:{title:"Химчистка салона",select:"Химчистка автомобиля",category:"Салон",price:"от 10 000 ₽",description:"Глубокая очистка сидений, дверных карт, потолка, ковров и других поверхностей салона. Подбираем составы и способ чистки под материал обивки и характер загрязнений. При необходимости можно дополнительно заказать кондиционер кожи или обработку сухим туманом для нейтрализации запахов."},
 dent:{title:"Удаление вмятин",select:"Удаление вмятин",category:"Кузов",price:"По запросу",description:"Восстанавливаем форму кузовных элементов после небольших ударов и других повреждений. Если позволяет состояние металла и лакокрасочного покрытия, вмятину можно устранить без покраски с сохранением заводского покрытия. Метод и стоимость зависят от размера, глубины и расположения повреждения."},
 wheel:{title:"Шиномонтаж",select:"Шиномонтаж",category:"Колёса",price:"По запросу",description:"Сезонная замена колёс и работы, связанные с обслуживанием шин. При записи уточним размер колёс и необходимые операции, например балансировку. Стоимость зависит от диаметра колёс и объёма согласованных работ."},
 sound:{title:"Шумоизоляция",select:"Шумоизоляция",category:"Комфорт",price:"По запросу",description:"Помогаем сделать поездки комфортнее, уменьшив дорожный шум, гул и вибрации в салоне. Можно обсудить обработку отдельных зон, например дверей, пола или колёсных арок, либо комплексную шумоизоляцию. Подберём объём работ с учётом автомобиля и ваших пожеланий."},
 service:{title:"Сервисные работы",select:"Сервисные работы",category:"Обслуживание",price:"По запросу",description:"Обслуживание автомобиля с учётом его модели, состояния и ваших пожеланий. Расскажите, какие работы требуются или что вас беспокоит. Администратор уточнит возможность выполнения, предварительный объём работ, стоимость и время визита."}
};
const descriptionHighlights={"polish":["мелкие царапины, потёртости","блеск и глубину цвета","керамическое покрытие или воск"],"clean":["Глубокая очистка сидений","кондиционер кожи","сухим туманом"],"dent":["вмятину можно устранить без покраски","с сохранением заводского покрытия"],"wheel":["Сезонная замена колёс","балансировку"],"sound":["дорожный шум, гул и вибрации","дверей, пола или колёсных арок","комплексную шумоизоляцию"],"service":["Обслуживание автомобиля","предварительный объём работ, стоимость и время визита"]};
function renderDescription(key,description){
 const target=document.querySelector("#generic-description");
 target.replaceChildren();
 const phrases=(descriptionHighlights[key]||[]).map(phrase=>({phrase,at:description.indexOf(phrase)})).filter(item=>item.at>=0).sort((a,b)=>a.at-b.at);
 let cursor=0;
 for(const {phrase,at} of phrases){
  if(at<cursor)continue;
  target.append(document.createTextNode(description.slice(cursor,at)));
  const strong=document.createElement("strong");
  strong.textContent=phrase;
  target.append(strong);
  cursor=at+phrase.length;
 }
 target.append(document.createTextNode(description.slice(cursor)));
}
const matrix=[[1200,1200,1300,1400,1600,1800],[1700,1800,2000,2200,2400,2600],[2100,2200,2400,2600,2600,3000],[4900,5000,5200,5500,5500,6000]];
const extras={quartz:[1000,1000,1200,1200,1200,1200],wax:[1700,1500,1700,1700,1700,1700],arches:[4500,5000,5500,5500,6000,6500],archesFull:[6500,7000,7500,7500,8000,8500]};
const rub=n=>n.toLocaleString("ru-RU")+" ₽";
const sheet=document.querySelector("#service-sheet"),classSelect=document.querySelector("#car-class"),wash=document.querySelector("#wash-content"),generic=document.querySelector("#generic-content"),field=document.querySelector("#lead-service");
let active=null,opener=null,closing=false;
function prices(animated=false){
 const cls=classSelect.value==="all"?null:Number(classSelect.value);
 sheet.querySelectorAll("[data-price]").forEach(el=>{
   const row=Number(el.dataset.price), amount=cls===null?Math.min(...matrix[row]):matrix[row][cls];
   setPrice(el,(cls===null||row!==3?"от ":"")+rub(amount),animated);
 });
 sheet.querySelectorAll("[data-extra]").forEach(el=>{
   const values=extras[el.dataset.extra],amount=cls===null?Math.min(...values.filter(v=>v!==null)):values[cls];
   setPrice(el,(cls===null?"от ":"")+rub(amount),animated);
 });
}
classSelect.addEventListener("change",()=>prices(true));
function detail(key,button){
 if(!info[key]||sheet.open||closing)return;
 active=key;opener=button;
 const item=info[key];
 document.querySelector("#sheet-title").textContent=item.title;
 document.querySelector("#sheet-category").textContent=item.category;
 wash.hidden=key!=="wash";generic.hidden=key==="wash";
 if(key==="wash"){prices()}else{
  renderDescription(key,item.description);
  document.querySelector("#generic-price").textContent=item.price;
 }
 sheet.showModal();document.body.classList.add("sheet-open");sheet.querySelector(".sheet-content").scrollTop=0;
 sheet.querySelectorAll(".extra-item[open]").forEach(el=>{el.open=false;});
 motion(sheet,[{opacity:0,transform:matchMedia("(max-width:740px)").matches?"translateY(32px)":"translateY(12px) scale(.985)"},{opacity:1,transform:"translateY(0) scale(1)"}],{duration:270});
}
track.querySelectorAll("[data-details]").forEach(el=>el.addEventListener("click",()=>detail(el.dataset.details,el)));
function closeSheet(after=()=>{}){
 if(!sheet.open){after();return;}
 if(closing)return;
 closing=true;
 const finish=()=>{sheet.close();closing=false;document.body.classList.remove("sheet-open");after();};
 const animation=motion(sheet,[{opacity:1,transform:"translateY(0) scale(1)"},{opacity:0,transform:"translateY(12px) scale(.99)"}],{duration:150});
 if(animation){animation.finished.then(finish,finish)}else{finish()}
}
sheet.querySelector(".sheet-close").addEventListener("click",()=>closeSheet());
sheet.addEventListener("cancel",e=>{e.preventDefault();closeSheet();});
sheet.addEventListener("click",e=>{if(e.target===sheet){closeSheet()}});
sheet.querySelectorAll(".extra-item").forEach(el=>{
 const summary=el.querySelector("summary"),content=el.querySelector("p");
 let running=null;
 summary.addEventListener("click",e=>{
  if(reduced.matches||typeof el.animate!=="function")return;
  e.preventDefault();
  if(running){running.cancel();running=null;}
  if(!el.open){
   el.open=true;
   const height=content.getBoundingClientRect().height;
   running=motion(content,[{height:"0px",opacity:0,marginTop:"0px"},{height:height+"px",opacity:1,marginTop:"0px"}],{duration:220});
   if(running)running.finished.then(()=>{running=null},()=>{});
  }else{
   const height=content.getBoundingClientRect().height;
   const anim=running=motion(content,[{height:height+"px",opacity:1},{height:"0px",opacity:0}],{duration:160});
   if(anim)anim.finished.then(()=>{if(running===anim){el.open=false;running=null;}},()=>{});
   else el.open=false;
  }
 });
});
sheet.addEventListener("close",()=>{document.body.classList.remove("sheet-open");if(opener)opener.focus({preventScroll:true});});
function book(key,includeClass){
 const item=info[key];if(!item)return;
 field.value=item.select;
 if(key==="wash"&&includeClass&&classSelect.value!=="all"){
  const comment=document.querySelector("#lead-comment"),details=comment.closest("details"),marker="Класс автомобиля: ";
  const clean=comment.value.split("\n").filter(line=>!line.startsWith(marker)).filter(Boolean);
  comment.value=[...clean,marker+classSelect.selectedOptions[0].textContent].join("\n");
  details.open=true;
 }else{
  const comment=document.querySelector("#lead-comment");
  comment.value=comment.value.split("\n").filter(line=>!line.startsWith("Класс автомобиля: ")).join("\n");
 }
 const scroll=()=>requestAnimationFrame(()=>{document.querySelector("#quote").scrollIntoView({behavior:behavior(),block:"start"});history.replaceState(null,"","#quote");});
 if(sheet.open){closeSheet(scroll)}else{scroll()}

}
track.querySelectorAll("[data-book]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();book(el.dataset.book,false)}));
document.querySelector("#sheet-book").addEventListener("click",()=>book(active,true));
const form=document.querySelector("#callback-form");
// Preview only: no real request is sent or contact retained.
form.addEventListener("submit",e=>{e.preventDefault();if(form.reportValidity())document.querySelector("#lead-status").textContent="Форма заполнена корректно. В предпросмотре заявка не отправляется.";});
form.querySelector("fieldset").disabled=false;document.querySelector("#lead-submit").disabled=false;
// Motion is additive: sections are always readable if animations are disabled or JS is unavailable.
if(!reduced.matches&&"IntersectionObserver" in window){
 const reveal=new IntersectionObserver((entries,observer)=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);motion(entry.target,[{opacity:.35,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],{duration:460});}},{threshold:.14});
 document.querySelectorAll(".hero-body,.section-head,.faq-list,.photo-estimate-inner,.quote-band,.contact-grid").forEach(el=>reveal.observe(el));
 const cardReveal=new IntersectionObserver((entries,observer)=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);motion(entry.target,[{opacity:.45,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:350});}},{root:track,threshold:.18});
 cards.forEach(el=>cardReveal.observe(el));
}
})();
