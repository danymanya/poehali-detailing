(() => {
  'use strict';
  const data = poehaliCatalog;
  const classExamples = poehaliClassExamples;
  const fmt = new Intl.NumberFormat('ru-RU');
  const dialog = document.getElementById('service-dialog');
  const track = document.getElementById('services-carousel');
  const cards = [...track.querySelectorAll('.service')];
  const next = document.querySelector('.services-next');
  const prev = document.querySelector('.services-prev');
  const count = document.querySelector('.services-count');
  const progress = document.querySelector('.services-trackline span');
  const car = document.getElementById('catalog-car');
  const order = document.getElementById('wash-order');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const form = document.getElementById('callback-form');
  let chosenWash = null, chosenExtras = new Set(), active = null, opener = null, generatedNote = '';
  const rub = amount => fmt.format(amount) + ' ₽';
  const from = (row, key) => {
    const fixed = row.default ?? row.prices[key];
    return fixed == null ? null : {amount:fixed, from:row.kind === 'from'};
  };
  function displayPrice(row,key) {
    if(key || row.default != null) {
      const result = from(row,key);
      return result ? (result.from?'от ':'')+rub(result.amount) : 'Уточнить';
    }
    const prices=Object.values(row.prices);
    return prices.length ? 'от '+rub(Math.min(...prices)) : 'Уточнить';
  }
  function selectedRows() {
    return [...(chosenWash === null ? [] : [{row: data.wash[chosenWash], type:'wash'}]),
      ...[...chosenExtras].sort((a,b)=>a-b).map(i=>({row:data.extras[i],type:'extra',index:i}))];
  }
  function updatePricing() {
    document.querySelectorAll('[data-price]').forEach(n => {
      const [group,i]=n.dataset.price.split(':');
      const value=displayPrice(data[group][Number(i)],car.value);
      n.textContent=value;
      n.classList.toggle('price-unknown',value==='Уточнить');
    });
    document.getElementById('car-example').textContent = car.value ? 'Примеры: '+classExamples[car.value] : 'Не знаете класс? Можно продолжить без выбора.';
    document.querySelectorAll('[data-wash-pick]').forEach(b=>{
      const on=Number(b.dataset.washPick)===chosenWash;
      b.setAttribute('aria-pressed',String(on));
      b.textContent=on?'Выбрано ✓':'Выбрать';
      b.closest('.price-package').classList.toggle('selected',on);
    });
    document.querySelectorAll('[data-extra]').forEach(input=>{
      const i=Number(input.value);
      const included=chosenWash===3 && (i===1 || i===3);
      if(included) chosenExtras.delete(i);
      input.disabled=included;
      input.checked=chosenExtras.has(i);
      input.closest('.price-extra').classList.toggle('included',included);
      input.closest('.price-extra').classList.toggle('selected',input.checked);
      const message=input.closest('.price-extra').querySelector('.included-message');
      if(included && !message){const small=document.createElement('small');small.className='included-message';small.textContent='Кварц или воск входит в VIP';input.closest('.price-extra').querySelector('.extra-info').append(small)}
      if(!included&&message)message.remove();
    });
    const finalRows=selectedRows();
    const label=document.getElementById('selection-label');
    const total=document.getElementById('selection-price');
    order.disabled=!finalRows.length;
    label.textContent=finalRows.length ? (chosenWash===null?'Дополнительные услуги':data.wash[chosenWash].label)+(chosenExtras.size && chosenWash!==null?' + '+chosenExtras.size+' доп.':'') : 'Ничего не выбрано';
    if(!finalRows.length){total.textContent='Выберите услуги';return;}
    if(!car.value&&finalRows.some(x=>x.row.default==null)){total.textContent='Уточните класс авто';return;}
    const prices=finalRows.map(x=>from(x.row,car.value));
    if(prices.some(x=>!x)){total.textContent='Стоимость уточним';return;}
    const value=prices.reduce((sum,x)=>sum+x.amount,0);
    total.textContent=(prices.some(x=>x.from)?'от ':'')+rub(value);
  }
  function closePanel(restoreFocus=true) {
    if(dialog.open)dialog.close();
    document.querySelectorAll('[data-catalog-panel]').forEach(p=>p.hidden=true);
    document.querySelectorAll('.catalog-open').forEach(b=>b.setAttribute('aria-expanded','false'));
    active=null;
    if(restoreFocus)opener?.focus({preventScroll:true});
  }
  function openPanel(button) {
    closePanel(false);
    opener=button;
    active=button.dataset.open;
    const panel=document.getElementById('catalog-'+active);
    panel.hidden=false;
    button.setAttribute('aria-expanded','true');
    dialog.showModal();
    dialog.scrollTop=0;
    panel.querySelector('.catalog-close')?.focus({preventScroll:true});
  }
  document.querySelectorAll('.catalog-open').forEach(b=>b.addEventListener('click',()=>openPanel(b)));
  document.querySelectorAll('.catalog-close').forEach(b=>b.addEventListener('click',()=>closePanel()));
  dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)closePanel()});
  car.addEventListener('change',updatePricing);
  document.querySelectorAll('[data-wash-pick]').forEach(b=>b.addEventListener('click',()=>{let i=Number(b.dataset.washPick);chosenWash=chosenWash===i?null:i;updatePricing()}));
  document.querySelectorAll('[data-extra]').forEach(input=>input.addEventListener('change',()=>{
    const i=Number(input.value);
    if(input.checked){chosenExtras.add(i);if(i===6)chosenExtras.delete(7);if(i===7)chosenExtras.delete(6)}
    else chosenExtras.delete(i);
    updatePricing();
  }));
  function applySelection(service,lines) {
    if(!form)return;
    const field=form.elements.service, comment=form.elements.comment, detail=form.querySelector('details');
    field.value=[...field.options].some(o=>o.value===service)?service:'Другая услуга';
    const box=document.getElementById('chosen-services');
    box.replaceChildren();
    const heading=document.createElement('b');heading.textContent='Вы выбрали';box.append(heading);
    const list=document.createElement('ul');
    lines.forEach(line=>{const el=document.createElement('li');el.textContent=line;list.append(el)});
    box.append(list);
    const reset=document.createElement('button');reset.type='button';reset.textContent='Сбросить выбор';
    reset.addEventListener('click',()=>{
      box.hidden=true;
      if(generatedNote && comment.value.startsWith(generatedNote+'\n'))comment.value=comment.value.slice(generatedNote.length+1);
      generatedNote='';field.value='Нужна консультация';
    });box.append(reset);box.hidden=false;
    const note=lines.join(' · ');
    const manual=generatedNote&&comment.value.startsWith(generatedNote+'\n')?comment.value.slice(generatedNote.length+1):comment.value;
    if(note.length+1+manual.length<=1000){comment.value=note+'\n'+manual;generatedNote=note}else{comment.value=manual;generatedNote=''}
    closePanel(false);
    document.getElementById('quote').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
    form.elements.phone?.focus({preventScroll:true});
  }
  order.addEventListener('click',()=>{
    const rows=selectedRows();
    if(!rows.length)return;
    const cls=car.value?car.selectedOptions[0].textContent:'Класс уточнит администратор';
    const lines=[cls,...rows.map(({row})=>row.label+' — '+displayPrice(row,car.value))];
    const main=chosenWash!==null?'Мойка автомобиля':chosenExtras.size===1&&chosenExtras.has(5)?'Мойка двигателя':chosenExtras.size===1&&(chosenExtras.has(6)||chosenExtras.has(7)||chosenExtras.has(8))?'Мойка арок':'Дополнительная услуга мойки';
    applySelection(main,lines);
  });
  document.querySelectorAll('.catalog-order[data-service]').forEach(b=>b.addEventListener('click',()=>applySelection(b.dataset.service,[b.dataset.service])));
  form?.elements.service.addEventListener('change',()=>{const box=document.getElementById('chosen-services');if(!box.hidden){box.hidden=true;if(generatedNote&&form.elements.comment.value.startsWith(generatedNote+'\n'))form.elements.comment.value=form.elements.comment.value.slice(generatedNote.length+1);generatedNote=''}});
  const pad=n=>String(n).padStart(2,'0');
  function updateTrack(){
    const max=Math.max(0,track.scrollWidth-track.clientWidth),r=track.getBoundingClientRect();
    const seen=cards.map((c,i)=>{const a=c.getBoundingClientRect();return Math.min(a.right,r.right)-Math.max(a.left,r.left)>a.width*.55?i+1:0}).filter(Boolean);
    const first=seen[0]||1,last=seen.at(-1)||first;
    count.innerHTML=(first===last?pad(first):pad(first)+'–'+pad(last))+' <span>/ '+pad(cards.length)+'</span>';
    prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=max-2;
    const w=100*(seen.length||1)/cards.length;
    progress.style.width=w+'%';progress.style.transform='translateX('+(max?track.scrollLeft/max*(100-w)/w*100:0)+'%)';
  }
  function move(n){track.scrollBy({left:n*(cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0)),behavior:reduced.matches?'auto':'smooth'});}
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',updateTrack,{passive:true});window.addEventListener('resize',updateTrack);
  track.addEventListener('keydown',e=>{if(e.target!==track||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();if(e.key==='Home'||e.key==='End')track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:reduced.matches?'auto':'smooth'});else move(e.key==='ArrowRight'?1:-1)});
  updateTrack();updatePricing();
})();
