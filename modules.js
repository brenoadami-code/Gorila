'use strict';
let tab='Treino',edit2=null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TYPES=['food','def','water','cardio','check','pump','final'];
// kcal, proteína, carbo, gordura por 100 g
const FOODS={'Arroz parboilizado cozido':[128,2.5,28.1,.2],'Peito de frango assado':[159,32,0,2.5],'Picanha assada sem capa':[238,31,0,11],'Pão de forma':[254,9.4,50,3.8],'Medalhão de frango com bacon':[230,25,0,14],'Batata frita no óleo':[267,5,35.6,13.1],'Pão francês':[300,8,58.6,3.1],'Amendoim':[600,25,16,50],'Whey (40 g = 147 kcal)':[367.5,65,21.25,2.5]};
const foods=()=>({...FOODS,...Object.fromEntries(logs.filter(l=>l.t==='def').map(l=>[l.v.nome,[+l.v.kcal,+l.v.p,+l.v.c,+l.v.g]]))});
const of=(t,d)=>logs.filter(l=>l.t===t&&(!d||l.date===d));
const weekStart=()=>{const d=new Date();d.setDate(d.getDate()-d.getDay());return iso(d)};
const F={food:['refeição','alimento:s','gramas:n'],def:['nome:r','kcal:n','p:n','c:n','g:n'],water:['bebida:o:Água,Coca-Cola Zero,Sprite Zero,Cotuba Zero','ml:n','sódio mg do rótulo'],cardio:['modalidade:o:Corrida na rua,Corrida na esteira,Caminhada,Corrida e caminhada,Bicicleta na academia,Bicicleta em casa','minutos:n','km','bpm','kcal','intensidade:o:leve,moderada,forte','obs'],check:['peso','sono h','qualidade do sono','energia','disposição','fadiga','dor muscular','dor articular','cintura','abdômen','ombros','peitoral','bíceps','antebraço','quadríceps','panturrilha','quadril','pescoço','gordura % (bioimpedância)','obs'],final:['energia','força','fadiga','dor articular','satisfação','obs']};
function form(t,label,fields=F[t]){return `<form data-t="${t}">${fields.map(f=>{const[n,k,o]=f.split(':'),val=edit2&&edit2.t===t?edit2.v[n]??'':'';const opts=k==='s'?Object.keys(foods()):k==='o'?o.split(','):null;
 return `<div class="r"><label>${n}</label>${opts?`<select name="${n}">${opts.map(v=>`<option ${v===val?'selected':''}>${esc(v)}</option>`).join('')}</select>`:`<input name="${n}" value="${esc(val)}" ${k==='n'?'inputmode="decimal" required':k==='r'?'required':''}>`}</div>`}).join('')}${t==='food'?'<button type="button" onclick="sim(this.form)">Simular (não grava)</button><p class="sim"></p>':''}<button class="go">${label}</button></form>`}
const macro=(n,g)=>(foods()[n]||[0,0,0,0]).map(v=>v*g/100);
const eaten=d=>of('food',d).reduce((a,l)=>a.map((v,i)=>v+l.v.m[i]),[0,0,0,0]);
const GOAL=[2700,200,328,65],NAMES=['kcal','Proteína','Carbo','Gordura'];
function sim(f){const g=+f.gramas.value.replace(',','.')||0,m=macro(f.alimento.value,g),now=eaten(iso()),p=foods()[f.alimento.value][1],left=Math.max(0,200-now[1]);
 f.querySelector('.sim').textContent='Simulação: '+NAMES.map((n,i)=>`${n} ${Math.round(now[i]+m[i])}/${GOAL[i]}`).join(', ')+(p>5?`. Para completar a proteína: ${Math.round(left/p*100)} g deste alimento.`:'')}
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,t=f.dataset.t,v=Object.fromEntries(new FormData(f));
 for(const k of ['gramas','ml','minutos','kcal','p','c','g'])if(k in v&&v[k]!==''){v[k]=+String(v[k]).replace(',','.');if(!(v[k]>=0&&v[k]<1e5))return alert('Valor inválido em '+k)}
 if(t==='food')v.m=macro(v.alimento,v.gramas);
 const old=edit2&&edit2.t===t?edit2:null,date=old?old.date:t==='pump'||t==='final'?active().date:iso();
 const id=old?old.id:['check','pump','final'].includes(t)?`${t}|${date}${t==='pump'?'|'+f.dataset.g:''}`:`${t}|${crypto.randomUUID()}`;
 if(t==='pump')v.grupo=f.dataset.g;
 const prev=logs.find(l=>l.id===id);if(t==='check'&&prev)for(const k in v)if(v[k]==='')v[k]=prev.v[k];
 guard(async()=>{await write('log',s=>s.put({id,t,date,v,at:Date.now()}));edit2=null;await load()})});
const list=(t,d,txt)=>of(t,d).map(l=>`<div class="r"><span style="flex:1">${esc(txt(l.v))}</span><button class="s" data-e="${esc(l.id)}">✎</button><button class="s" data-d="${esc(l.id)}">×</button></div>`).join('');
document.addEventListener('click',e=>{const{e:ed,d}=e.target.dataset;if(ed){edit2=logs.find(l=>l.id===ed);render()}if(d&&confirm('Apagar registro?'))guard(async()=>{await write('log',s=>s.delete(d));await load()})});
function chart(title,pts){if(!pts.length)return `<p>${title}: sem dados.</p>`;const y=pts.map(p=>p[1]),lo=Math.min(...y),hi=Math.max(...y),xy=(v,i)=>`${pts.length<2?150:i*300/(pts.length-1)},${70-(hi===lo?35:(v-lo)/(hi-lo)*60)}`;
 return `<p>${esc(title)}: ${+y.at(-1).toFixed(1)} (mín. ${lo.toFixed(1)}, máx. ${hi.toFixed(1)})</p><svg viewBox="-5 0 310 80" width="100%"><polyline fill="none" stroke="#86EFAC" stroke-width="3" points="${y.map(xy).join(' ')}"/>${y.map((v,i)=>`<circle r="3" fill="#F4F4F4" cx="${xy(v,i).split(',')[0]}" cy="${xy(v,i).split(',')[1]}"/>`).join('')}</svg>`}
const series=k=>of('check').filter(l=>+String(l.v[k]||'').replace(',','.')).map(l=>[l.date,+String(l.v[k]).replace(',','.')]).sort();
const box=(c,h)=>`<section style="border-top:4px solid ${c}">${h}</section>`;
const VIEWS={
Comida(){const n=eaten(iso());return box('#FB923C',`<h2>Nutrição de hoje</h2>${n.map((v,i)=>`${NAMES[i]} ${Math.round(v)}/${GOAL[i]}, faltam ${Math.max(0,Math.round(GOAL[i]-v))}<progress max="${GOAL[i]}" value="${v}"></progress>`).join('')}${form('food','Confirmar consumo')}${list('food',iso(),v=>`${v.refeição}: ${v.gramas} g ${v.alimento}`)}`)+box('#FB923C',`<h2>Novo alimento (por 100 g)</h2>${form('def','Cadastrar')}${list('def',null,v=>v.nome)}<h2>Dias anteriores</h2>${[...new Set(of('food').map(l=>l.date))].sort().reverse().slice(0,14).map(d=>`<p>${d}: ${eaten(d).map(Math.round).join(' / ')}</p>`).join('')}`)},
Cardio(){const w=of('cardio').filter(l=>l.date>=weekStart()&&l.date<weekEnd()).reduce((a,l)=>a+l.v.minutos,0),ml=of('water',iso()),sum=a=>a.reduce((t,l)=>t+l.v.ml,0);
 return box('#60A5FA',`<h2>Cardio: ${w}/200 min</h2>Restam ${Math.max(0,200-w)}<progress max="200" value="${w}"></progress>${form('cardio','Salvar cardio')}${list('cardio',null,v=>`${v.modalidade}: ${v.minutos} min`+(parseFloat(v.km)?`, ${v.km} km, ${(v.minutos/parseFloat(String(v.km).replace(',','.'))).toFixed(2)} min/km`:''))}`)+box('#60A5FA',`<h2>Líquidos: ${sum(ml)} ml</h2>Água pura ${sum(ml.filter(l=>l.v.bebida==='Água'))} ml${form('water','Registrar bebida')}${list('water',iso(),v=>`${v.bebida}: ${v.ml} ml`)}`)},
Corpo(){const w=series('peso'),avg=w.map(([d],i)=>{const a=w.filter(p=>p[0]<=d&&(new Date(d)-new Date(p[0]))<7*864e5);return[d,a.reduce((t,p)=>t+p[1],0)/a.length]});
 const days=[...new Set(sets.map(s=>s.date))].sort(),by=d=>sets.filter(s=>s.date===d),vol=d=>by(d).reduce((t,s)=>t+volume(s),0),exs=[...new Set(sets.map(s=>s.ex))];
 return box('#C4B5FD',`<h2>Check-in de hoje</h2>${form('check','Salvar check-in')}${list('check',null,v=>`peso ${v.peso||'-'}, sono ${v['sono h']||'-'} h`)}`)+box('#86EFAC',`<h2>Evolução</h2>${chart('Peso',w)}${chart('Média de 7 dias',avg)}${['cintura','abdômen','ombros','peitoral','bíceps','antebraço','quadríceps','panturrilha','quadril','pescoço'].filter(k=>series(k).length).map(k=>chart(k,series(k))).join('')}${chart('Volume por sessão (kg×reps)',days.map(d=>[d,vol(d)]))}${exs.map(x=>chart(x+' (maior kg)',days.filter(d=>by(d).some(s=>s.ex===x)).map(d=>[d,Math.max(...by(d).filter(s=>s.ex===x).map(s=>s.kg))]))).join('')}<h2>Histórico</h2>${days.reverse().map(d=>`<p>${d}: ${by(d).length} séries, ${by(d).reduce((t,s)=>t+s.reps,0)} reps, ${vol(d)} kg, RIR ${(by(d).reduce((t,s)=>t+s.rir,0)/by(d).length).toFixed(1)}, ${meta['load|'+by(d)[0].ex]||''}</p>`).join('')}`)},
Dados(){return tools()+box('#FBBF24','<h2>Histórico do ChatGPT</h2><p>Use Restaurar com um JSON no formato do LEIAME. Registros existentes não são sobrescritos.</p>')}};
const workout=render;
render=function(){const nav=`<div class="r">${['Treino','Comida','Cardio','Corpo','Dados'].map(t=>`<button style="padding:4px;font-size:14px;${t===tab?'background:#86EFAC;color:#101010':''}" onclick="tab='${t}';edit2=null;render()">${t}</button>`).join('')}</div>`;
 if(tab!=='Treino'){$('app').innerHTML=nav+VIEWS[tab]();return}
 workout();const a=active();let h='';
 if(a){const l=PLAN[a.day][1],d=a.date;for(const g of new Set(l.map(x=>x.g)))if(l.filter(x=>x.g===g).every(x=>!nextSet(x)||skipped(x))&&!logs.some(q=>q.id===`pump|${d}|${g}`))h+=box('#C4B5FD',`<h2>Pump: ${g}</h2>`+form('pump','Salvar pump',['pump 0 a 10:o:0,1,2,3,4,5,6,7,8,9,10']).replace('<form',`<form data-g="${g}"`));
  h+=box('#C4B5FD','<h2>Avaliação final</h2>'+(logs.some(q=>q.id===`final|${d}`)?'Salva.':form('final','Salvar avaliação')));
  const s=$('app').querySelector('h2');if(s&&cur){const n=cur.x.n;s.insertAdjacentHTML('afterend',(meta['img|'+n]?`<img src="${meta['img|'+n]}" alt="Equipamento" style="max-width:100%;border-radius:12px">`:'')+`<label>Foto do equipamento<input type="file" accept="image/*" onchange="photo(this.files[0])"></label>`)}}
 $('app').insertAdjacentHTML('afterbegin',nav);$('app').insertAdjacentHTML('beforeend',h)};
function photo(f){const n=cur.x.n;guard(async()=>{const b=await createImageBitmap(f),k=Math.min(1,800/b.width),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);await setMeta('img|'+n,c.toDataURL('image/jpeg',.7))})}
const obj=v=>v&&typeof v==='object';
const weekEnd=()=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+7);return iso(d)};
const validLog=l=>obj(l)&&typeof l.id==='string'&&TYPES.includes(l.t)&&l.id.startsWith(l.t+'|')&&/^\d{4}-\d\d-\d\d$/.test(l.date)&&obj(l.v)&&(l.t!=='food'||Array.isArray(l.v.m)&&l.v.m.length===4&&l.v.m.every(Number.isFinite))&&['ml','minutos'].every(k=>!(k in l.v)||Number.isFinite(l.v[k]));
function validMeta(k,v){const p=k.split('|')[0];return p==='extra'?Number.isInteger(v):p==='skip'?v===true:p==='load'?LOADS.includes(v):p==='inc'?v>0:p==='img'?/^data:image\/jpeg;base64,[\w+/=]+$/.test(v):(p==='session'||k==='active')&&obj(v)&&Number.isInteger(v.day)&&v.day>=0&&v.day<6&&Number.isFinite(v.start)&&/^\d{4}-\d\d-\d\d$/.test(v.date)||k==='rest'&&obj(v)&&Number.isFinite(v.end)&&Number.isFinite(v.total)}
restore=async function(f){try{const d=JSON.parse(await f.text()),hist=d.formato==='gorila-historico';
 if(!hist&&(d.app!==DBN||![1,2].includes(d.schema)))throw Error('arquivo de outro app ou modo (teste/real)');
 const S=(d.sets||[]).map(s=>hist?{note:'',exec:'regular',load:'total',pain:false,extra:false,...s,id:`${s.date}|${s.ex}|${s.n}`,at:s.at||Date.parse(s.date)}:s),L=d.log||[];
 if(new Set(S.map(s=>s.id)).size!==S.length||new Set(L.map(l=>l.id)).size!==L.length)throw Error('IDs duplicados no arquivo');
 if(!Array.isArray(S)||!Array.isArray(L)||!S.every(valid)||!L.every(validLog))throw Error('registro inválido');
 await load();const hs=new Set(sets.map(s=>s.id)),hl=new Set(logs.map(l=>l.id)),ns=S.filter(s=>!hs.has(s.id)),nl=L.filter(l=>!hl.has(l.id));
 const m=hist?[]:Object.entries(d.meta||{}).filter(([k,v])=>!(k in meta)&&validMeta(k,v));
 await new Promise((ok,no)=>{const t=db.transaction(['sets','log','meta'],'readwrite');t.oncomplete=ok;t.onabort=()=>no(t.error);ns.forEach(s=>t.objectStore('sets').put(s));nl.forEach(l=>t.objectStore('log').put(l));m.forEach(([k,v])=>t.objectStore('meta').put({k,v}))});
 await load();render();alert(`Restaurados: ${ns.length} séries e ${nl.length} registros.`)}catch(e){alert('Nada restaurado: '+e.message)}};
TYPES.push('acc');
F.acc=['exercício:o:Abdominal na polia com corda,Panturrilha','séries:n','carga kg','reps','obs'];
const base=render;
render=function(){base();
 if(tab==='Treino')$('app').insertAdjacentHTML('beforeend',box('#86EFAC','<h2>Abdominal e panturrilha (fora das 93)</h2>'+form('acc','Salvar')+list('acc',iso(),v=>`${v.exercício}: ${v.séries}×${v.reps} ${v['carga kg']} kg`)));
 if(tab==='Dados')$('app').insertAdjacentHTML('beforeend',box('#FBBF24','<button onclick="report()">Exportar relatório para o ChatGPT</button>'))};
async function report(){try{await load();const txt=JSON.stringify({relatorio:'GORILA HYBRID',modo:DEMO?'teste':'real',gerado:iso(),metas:{kcal:2700,proteina:200,carbo:328,gordura:65,cardio_min:200},series:sets,registros:logs,sessoes:Object.entries(meta).filter(([k])=>k.startsWith('session|')).map(([,v])=>v)},null,1);
 const f=new File([txt],`gorila-relatorio-${iso()}.txt`,{type:'text/plain'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{const l=document.createElement('a');l.href=URL.createObjectURL(f);l.download=f.name;l.click()}}catch(e){if(e.name!=='AbortError')alert('Relatório não gerado: '+e.message)}}
