(()=>{'use strict';window.DV_MONEY={create(api){
 const esc=api.esc,money=n=>new Intl.NumberFormat('ru-RU').format(n);
 const box=document.createElement('dialog');box.id='screen-money';
 box.innerHTML='<button type="button" class="close" data-money-close aria-label="Закрыть начисление">×</button><h2>Добавить <em>деньги.</em></h2><form id="screen-money-form"><label>Команда<select id="money-team" required></select></label><p class="money-balance" id="money-balance"></p><label>Сумма игровых денег<input id="money-value" type="number" inputmode="numeric" min="1" max="1000000" step="1" placeholder="Например, 7500" required autocomplete="off"></label><label>За что<input id="money-reason" maxlength="120" placeholder="Необязательно"></label><p id="money-preview" class="note"></p><button type="submit" id="money-submit" class="primary" data-mutate>Добавить деньги</button></form><p id="money-status" role="status" aria-live="polite"></p><button id="money-retry" type="button" hidden>Повторить отправку</button>';
 document.body.append(box);let sending=false;
 const q=s=>box.querySelector(s);
 function delta(){const value=q('#money-value').value;return value.trim()?Number(value):NaN;}
 function sync(){if(!box.open||!api.board())return;const team=q('#money-team').value,n=delta(),balance=api.board().balances[team]||0,valid=Number.isInteger(n)&&n>0&&n<=1000000;
 q('#money-balance').textContent='Сейчас: '+money(balance)+' игровых';q('#money-preview').textContent=valid?'После начисления: '+money(balance+n)+' игровых':'';
 const blocked=sending||api.blocked();for(const el of box.querySelectorAll('input,select'))el.disabled=blocked;
 q('#money-submit').disabled=blocked||!valid||!team;q('#money-submit').textContent=valid?'Добавить '+money(n):'Добавить деньги';q('#money-retry').hidden=!api.pending();q('#money-retry').disabled=sending;
 }
 function open(team){const b=api.board();if(!b)return;q('#money-team').innerHTML=b.teams.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');if(b.teams.some(t=>t.id===team))q('#money-team').value=team;q('#money-value').value='';q('#money-reason').value='';q('#money-status').textContent='';if(!box.open)box.showModal();sync();q('#money-value').focus();}
 async function give(e){e.preventDefault();if(sending||api.blocked())return;const n=delta(),team=q('#money-team').value,b=api.board();if(!Number.isInteger(n)||n<=0||n>1000000||!b.teams.some(t=>t.id===team))return;const name=b.teams.find(t=>t.id===team).name,reason=q('#money-reason').value.trim()||'Ручное начисление на экране';sending=true;sync();q('#money-status').textContent='Сохраняем…';
 try{const ok=await api.send({type:'award',team,delta:n,reason,reference:'screen-manual'});if(ok){q('#money-value').value='';q('#money-status').textContent=name+': добавлено '+money(n)+' игровых.';}else q('#money-status').textContent=api.pending()?'Подтверждение не получено. Нажми «Повторить отправку».':'Начисление не принято. Проверь связь и повтори.';}finally{sending=false;sync();}
 }
 q('form').addEventListener('submit',give);box.addEventListener('input',sync);box.addEventListener('change',sync);
 document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-open-money')||b.hasAttribute('data-open-money-team'))open(b.dataset.openMoneyTeam);if(b.hasAttribute('data-money-close'))box.close();if(b.id==='money-retry'&&!sending){sending=true;sync();try{const ok=await api.retry();q('#money-status').textContent=ok?'Отправка подтверждена. Счёт обновлён.':'Пока нет подтверждения. Повтори отправку.';if(ok)q('#money-value').value='';}finally{sending=false;sync();}}});
 return {open,sync};
}};})();
