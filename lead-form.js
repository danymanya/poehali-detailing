(() => {
  const form=document.querySelector('#callback-form');
  const status=document.querySelector('#lead-status'), submit=document.querySelector('#lead-submit');
  let ready=false,pending=false;
  const intro=form.querySelector('.callback-intro');
  const set=(message,kind='')=>{status.textContent=message; status.dataset.kind=kind;};
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!ready||pending||!form.reportValidity()) return;
    pending=true;submit.disabled=true;set('Отправляем заявку…');
    try{
      const payload=Object.fromEntries(new FormData(form));
      const response=await fetch('api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const result=await response.json();
      if(!response.ok||result.ok!==true){set(result.message||'Не удалось отправить заявку. Попробуйте ещё раз или позвоните.','error');return;}
      form.reset();set('Заявка отправлена. Студия свяжется с вами.','success');
    }catch{set('Не удалось подтвердить отправку. Позвоните в студию.','error');}
    finally{pending=false;submit.disabled=!ready;}
  });
  if(location.protocol==='file:')return;
  fetch('api/form-config',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(cfg=>{
    if(cfg?.enabled===true){ready=true;submit.disabled=false;intro.textContent='Оставьте телефон — уточним задачу и договоримся о визите.';}
  }).catch(()=>{});
})();
