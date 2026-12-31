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
// Referências vetoriais locais: posições esquemáticas, não fotografias.
const guides={
'Elevação lateral máquina unilateral':['Ajuste o eixo próximo ao ombro; eleve o cotovelo lateralmente sem encolher o ombro.','lateral','machine'],
'Elevação lateral polia pela frente':['Polia baixa; eleve lateralmente sem girar o tronco.','lateral','low'],
'Tríceps francês corda':['De costas para a polia, mantenha os braços elevados e estenda os cotovelos.','over','high'],
'Tríceps barra V':['Cotovelos junto ao tronco; estenda para baixo sem balançar.','pushdown','high'],
'Puxada alta MAG médio':['Sentado, puxe a pegada em direção ao peito, sem jogar o tronco para trás.','pull','high'],
'Remada máquina com apoio peitoral, torre única':['Apoie o peito; puxe os cotovelos para trás e retorne devagar.','row','machine'],
'Pullover máquina':['Ajuste o apoio dos braços; conduza os cotovelos para baixo em arco.','pullover','machine'],
'Crucifixo inverso máquina':['Peito apoiado; abra os braços para trás com cotovelos levemente flexionados.','flyback','machine'],
'Rosca direta barra W':['Segure a barra W; flexione os cotovelos sem impulso.','curl','bar'],
'Rosca martelo alternada':['Palmas voltadas uma para a outra; alterne os braços sem balançar.','curl','dumbbell'],
'Flexão de punho com halteres':['Antebraço apoiado, palma para cima; flexione apenas o punho.','wrist','dumbbell'],
'Supino inclinado articulado':['Costas apoiadas no encosto inclinado; empurre as alças para cima e à frente.','incline','machine'],
'Chest press horizontal':['Ajuste as alças à altura do peito; empurre à frente sem tirar as costas do apoio.','press','machine'],
'Crossover de baixo para cima':['Polias baixas; aproxime as mãos à frente e acima do peito.','cross','low'],
'Hack':['Costas apoiadas no trenó; flexione joelhos e quadris com pés firmes.','squat','hack'],
'Leg press 45°':['Pelve apoiada; flexione os joelhos sem arredondar a lombar.','legpress','hack'],
'Cadeira extensora reclinada':['Alinhe o joelho ao eixo; estenda a perna sem chutar.','extension','machine'],
'Stiff no Smith':['Quadril para trás, joelhos levemente flexionados; barra próxima das pernas.','hinge','smith'],
'Flexora sentada':['Ajuste o eixo ao joelho; puxe o rolo para baixo e para trás.','legcurl','machine'],
'Mesa flexora deitada':['Deitado de bruços, flexione os joelhos mantendo a pelve apoiada.','lyingcurl','machine'],
'Puxada unilateral na polia':['Puxe o cotovelo para baixo em direção ao quadril; evite rodar o tronco.','onepull','high'],
'Remada baixa barra aberta':['Sentado, puxe a barra em direção ao tronco sem embalar.','row','low'],
'Rosca Bayesian':['Polia baixa atrás do corpo; flexione o cotovelo mantendo o braço estável.','bayesian','low'],
'Rosca inversa na polia':['Pegada pronada; flexione os cotovelos sem mover os ombros.','curl','low'],
'Extensão de punho com halteres':['Antebraço apoiado, palma para baixo; eleve o dorso da mão.','wrist','dumbbell'],
'Peck deck':['Costas apoiadas; aproxime os braços à frente do peito sem elevar os ombros.','fly','machine']};
// Interface only: preserves database schema and records.
const flowRender=render;
render=function(){
 flowRender(); if(tab!=='Treino'||!active())return;
 const app=$('app'),a=active(),plan=PLAN[a.day][1];
 const complete=plan.every(x=>skipped(x)||!nextSet(x));
 const finalForm=app.querySelector('form[data-t="final"]');
 const finalSection=finalForm?.closest('section')||[...app.querySelectorAll('section')].find(s=>s.querySelector('h2')?.textContent==='Avaliação final');
 if(finalSection&&!complete)finalSection.remove();
 const finishNote=$('final');if(finishNote){finishNote.placeholder='Observações finais (opcional)';if(!complete){finishNote.hidden=true;const b=finishNote.closest('section').querySelector('button');if(b)b.textContent='Encerrar treino antecipadamente';}}
 const pending=[...app.querySelectorAll('form[data-t="pump"]')];
 for(const f of pending){const section=f.closest('section');if(!plan.some(x=>x.g===f.dataset.g&&today().some(s=>s.ex===x.n)))section.remove();}
 const pumps=[...app.querySelectorAll('form[data-t="pump"]')];
 const anchor=cur?app.querySelector('#kg')?.closest('section'):finalSection;
 if(anchor)for(const f of pumps)anchor.before(f.closest('section'));
 if(cur){const n=cur.x.n,g=guides[n],h=app.querySelector('#kg')?.closest('section')?.querySelector('h2');
 if(g&&h){const d=document.createElement('div');d.innerHTML=`<p>${esc(g[0])}</p><a style="color:#60a5fa" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(n+' anatomia exercício posição inicial final')}" >Ver referência anatômica (internet)</a>`;h.after(d);}
 const ex=$('exec'),pain=$('pain');if(ex&&pain){const details=document.createElement('details');details.innerHTML='<summary>Execução e dor (se necessário)</summary>';ex.closest('.r').before(details);details.append(ex.closest('.r'),pain.closest('.r'));if(editing&&(pain.value||ex.value!=='boa'))details.open=true;}
 const photoInput=app.querySelector('input[type=file][accept="image/*"]');if(photoInput){const label=photoInput.closest('label');const details=document.createElement('details');details.innerHTML='<summary>Adicionar foto da sua academia (opcional)</summary>';label.before(details);details.append(label);}
 }
};
