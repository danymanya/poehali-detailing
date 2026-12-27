(()=>{
"use strict";
const track=document.querySelector("#services-carousel"),prev=document.querySelector(".services-prev"),next=document.querySelector(".services-next"),cards=[...track.querySelectorAll(".service")];
const behavior=()=>matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
function update(){prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2}
function move(direction){track.scrollBy({left:direction*(cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0)),behavior:behavior()})}
prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));track.addEventListener("scroll",update,{passive:true});addEventListener("resize",update);
track.addEventListener("keydown",e=>{if(e.target!==track||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();if(e.key==="Home"||e.key==="End")track.scrollTo({left:e.key==="Home"?0:track.scrollWidth,behavior:behavior()});else move(e.key==="ArrowRight"?1:-1)});
update();
const info={
 wash:{title:"Мойка автомобиля",select:"Мойка автомобиля",category:"Уход"},
 polish:{title:"Полировка кузова",select:"Полировка кузова",category:"Кузов",price:"По запросу",description:"Убираем мелкие царапины, потёртости и следы от моек, возвращаем блеск кузову. Объём полировки подбираем по состоянию лакокрасочного покрытия."},
 clean:{title:"Химчистка салона",select:"Химчистка автомобиля",category:"Салон",price:"от 10 000 ₽",description:"Очистка сидений, потолка, дверей и других поверхностей салона. Способ чистки подбираем с учётом материала и загрязнения."},
 dent:{title:"Удаление вмятин",select:"Удаление вмятин",category:"Кузов",price:"По запросу",description:"Восстанавливаем форму кузова. Возможность устранения вмятины без покраски определим после осмотра автомобиля."},
 wheel:{title:"Шиномонтаж",select:"Шиномонтаж",category:"Колёса",price:"По запросу",description:"Сезонная замена колёс. Необходимый объём работ согласуем при записи."},
 sound:{title:"Шумоизоляция",select:"Шумоизоляция",category:"Комфорт",price:"По запросу",description:"Снижение шума в салоне. Подбираем участки обработки и объём работ с учётом автомобиля."},
 service:{title:"Сервисные работы",select:"Сервисные работы",category:"Обслуживание",price:"По запросу",description:"Расскажите, какие работы требуются вашему автомобилю. Администратор уточнит возможность выполнения и стоимость."}
};
const matrix=[[1200,1200,1300,1400,1600,1800],[1700,1800,2000,2200,2400,2600],[2100,2200,2400,2600,2600,3000],[4900,5000,5200,5500,5500,6000]];
const extras={quartz:[null,1000,null,1200,1200,1200],wax:[1700,1500,1700,1700,1700,1700],arches:[null,5000,null,null,6000,null],archesFull:[null,7000,null,null,8000,null]};
const rub=n=>n.toLocaleString("ru-RU")+" ₽";
const sheet=document.querySelector("#service-sheet"),classSelect=document.querySelector("#car-class"),wash=document.querySelector("#wash-content"),generic=document.querySelector("#generic-content"),field=document.querySelector("#lead-service");
let active=null,opener=null;
function prices(){
 const cls=classSelect.value==="all"?null:Number(classSelect.value);
 sheet.querySelectorAll("[data-price]").forEach(el=>{
   const row=Number(el.dataset.price), amount=cls===null?Math.min(...matrix[row]):matrix[row][cls];
   el.textContent=(cls===null||row!==3?"от ":"")+rub(amount);
 });
 sheet.querySelectorAll("[data-extra]").forEach(el=>{
   const values=extras[el.dataset.extra],amount=cls===null?Math.min(...values.filter(v=>v!==null)):values[cls];
   el.textContent=amount===null?"Уточнить":(cls===null?"от ":"")+rub(amount);
 });
}
classSelect.addEventListener("change",prices);
function detail(key,button){
 if(!info[key])return;
 active=key;opener=button;
 const item=info[key];
 document.querySelector("#sheet-title").textContent=item.title;
 document.querySelector("#sheet-category").textContent=item.category;
 wash.hidden=key!=="wash";generic.hidden=key==="wash";
 if(key==="wash"){prices()}else{
  document.querySelector("#generic-description").textContent=item.description;
  document.querySelector("#generic-price").textContent=item.price;
 }
 sheet.showModal();document.body.classList.add("sheet-open");sheet.querySelector(".sheet-content").scrollTop=0;
}
track.querySelectorAll("[data-details]").forEach(el=>el.addEventListener("click",()=>detail(el.dataset.details,el)));
sheet.querySelector(".sheet-close").addEventListener("click",()=>sheet.close());
sheet.addEventListener("click",e=>{if(e.target===sheet){sheet.close()}});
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
 if(sheet.open){sheet.close()}
 requestAnimationFrame(()=>{document.querySelector("#quote").scrollIntoView({behavior:behavior(),block:"start"});history.replaceState(null,"","#quote");});
}
track.querySelectorAll("[data-book]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();book(el.dataset.book,false)}));
document.querySelector("#sheet-book").addEventListener("click",()=>book(active,true));
const form=document.querySelector("#callback-form");
// Preview only: no real request is sent or contact retained.
form.addEventListener("submit",e=>{e.preventDefault();if(form.reportValidity())document.querySelector("#lead-status").textContent="Форма заполнена корректно. В предпросмотре заявка не отправляется.";});
form.querySelector("fieldset").disabled=false;document.querySelector("#lead-submit").disabled=false;
})();
