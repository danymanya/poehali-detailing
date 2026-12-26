(()=>{'use strict';
const form=document.getElementById('callback-form');
if(form){form.querySelector('fieldset').disabled=false;form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;document.getElementById('lead-status').textContent='Форма заполнена корректно. В предпросмотре заявка не отправляется.';});}
document.querySelectorAll('.review-copy').forEach(p=>{if(p.textContent.trim().length<210)return;const b=document.createElement('button');b.type='button';b.className='review-expand';b.textContent='Читать полностью';b.setAttribute('aria-expanded','false');p.after(b);b.addEventListener('click',()=>{const open=p.closest('.review').classList.toggle('expanded');b.textContent=open?'Свернуть':'Читать полностью';b.setAttribute('aria-expanded',String(open));});});
})();
