'use strict';
function recoveryToday(){const v=of('check',iso())[0]?.v||{};const n=k=>v[k]==null||v[k]===''?null:Number(String(v[k]).replace(',','.'));return {caution:(n('fadiga')??0)>=7||(n('sono h')??8)<6||(n('energia')??10)<=4||(n('dor articular')??0)>0};}
function repeatMeal(id){const l=logs.find(x=>x.id===id&&x.t==='food');if(!l||!confirm('Confirmar novamente '+l.v.gramas+' g de '+l.v.alimento+'?'))return;guard(async()=>{await write('log',s=>s.add({...l,id:'food|'+crypto.randomUUID(),date:iso(),at:Date.now()}));await load()})}
const oldFood=VIEWS.Comida;VIEWS.Comida=function(){const recent=[...of('food')].sort((a,b)=>b.at-a.at);const unique=[...new Map(recent.map(l=>[l.v.alimento+'|'+l.v.gramas,l])).values()].slice(0,8);return oldFood()+box('#FB923C','<h2>Repetir alimentos</h2>'+unique.map(l=>`<button data-repeat="${esc(l.id)}">${esc(l.v.alimento)} · ${l.v.gramas} g</button>`).join(''))};
document.addEventListener('click',e=>{if(e.target.dataset.repeat)repeatMeal(e.target.dataset.repeat)});
const oldBody=VIEWS.Corpo;VIEWS.Corpo=function(){const groups=new Map();for(const s of sets){const k=s.ex+' · '+s.load;const old=groups.get(k);if(!old||s.kg>old.kg||s.kg===old.kg&&s.reps>old.reps)groups.set(k,s)}return oldBody()+box('#86EFAC','<h2>Melhores cargas registradas</h2><small>Mesmo exercício e tipo de carga; não equivale a recorde de força validado.</small>'+[...groups].map(([k,s])=>`<p>${esc(k)}: ${s.kg} kg × ${s.reps} · RIR ${s.rir}</p>`).join(''))};
const tips={
'Elevação lateral máquina unilateral':'Ajuste o assento, mantenha o tronco estável e eleve sem impulso.',
'Elevação lateral polia pela frente':'Controle a descida e evite inclinar o tronco para compensar.',
'Hack':'Mantenha os pés apoiados e controle a amplitude confortável.',
'Leg press 45°':'Mantenha a pelve apoiada e controle a descida.',
'Stiff no Smith':'Flexione levemente os joelhos e mova o quadril para trás com coluna neutra.',
'Supino inclinado articulado':'Apoie as costas, controle a descida e evite impulso.',
'Rosca Bayesian':'Mantenha o braço estável e controle a extensão do cotovelo.'};
const priorRender=render;render=function(){priorRender();if(tab==='Treino'&&active()&&cur){const h=$('app').querySelector('h2');if(h){const p=document.createElement('p');p.textContent=tips[cur.x.n]||'Ajuste o equipamento, controle a amplitude confortável e evite compensações.';h.after(p)}}};
