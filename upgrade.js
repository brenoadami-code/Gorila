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
function poseSVG(kind,equip,end){
 const line=(a,b,c='#d6dce2',w=8)=>`<path d="M${a.join(' ')} L${b.join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
 const poly=(p,c,w)=>p.slice(1).map((v,i)=>line(p[i],v,c,w)).join('');
 let sh=[86,65],hip=[86,116],k=[86,154],foot=[86,188],el=[86,97],hand=[86,128],other=null,seat=false;
 switch(kind){
 case'lateral':el=end?[119,65]:[99,95];hand=end?[145,70]:[104,123];break;
 case'over':el=[83,39];hand=end?[83,12]:[57,58];break;
 case'pushdown':el=[95,95];hand=end?[98,127]:[123,77];break;
 case'pull':case'onepull':seat=true;el=end?[104,92]:[98,38];hand=end?[111,62]:[108,12];if(kind==='pull')other=true;break;
 case'row':seat=true;el=end?[60,91]:[114,86];hand=end?[92,94]:[145,92];break;
 case'pullover':seat=true;el=end?[112,100]:[100,38];hand=end?[126,115]:[120,24];break;
 case'flyback':case'fly':seat=true;el=(end===(kind==='flyback'))?[122,66]:[102,82];hand=(end===(kind==='flyback'))?[150,66]:[109,99];other=true;break;
 case'curl':case'bayesian':el=kind==='bayesian'?[73,97]:[94,98];hand=end?[108,66]:[el[0]+8,129];break;
 case'wrist':seat=true;el=[105,100];hand=[140,100];break;
 case'incline':seat=true;sh=[68,62];hip=[91,116];el=end?[99,40]:[98,83];hand=end?[125,20]:[112,55];break;
 case'press':seat=true;el=end?[116,68]:[75,92];hand=end?[146,68]:[104,68];break;
 case'cross':el=end?[112,59]:[111,96];hand=end?[137,42]:[143,117];other=true;break;
 case'squat':sh=end?[80,62]:[70,91];hip=end?[88,116]:[82,144];k=end?[105,151]:[122,151];foot=[111,188];el=[sh[0]+22,sh[1]+12];hand=[sh[0]+18,sh[1]-5];break;
 case'legpress':sh=[48,99];hip=[79,140];k=end?[114,108]:[100,83];foot=[end?149:128,end?76:100];el=[64,120];hand=[83,132];break;
 case'extension':case'legcurl':seat=true;el=[103,93];hand=[110,116];break;
 case'hinge':sh=end?[126,105]:[86,65];hip=[79,116];k=[88,153];foot=[88,188];el=[sh[0],sh[1]+29];hand=[sh[0],sh[1]+57];break;
 case'lyingcurl':sh=[45,119];hip=[96,119];k=[133,119];foot=end?[128,76]:[169,119];el=[35,140];hand=[18,140];break;
 }
 if(seat){k=[122,119];foot=kind==='extension'&&end?[166,119]:kind==='legcurl'&&end?[93,157]:[122,172]}
 let m='';if(['high','low','smith'].includes(equip)){const anchor=[158,equip==='high'?12:181];m+=poly([[158,10],[158,185],[174,185]],'#78838f',5)+`<rect x="150" y="139" width="16" height="40" rx="2" fill="#65717e"/>`;if(equip!=='smith')m+=line(anchor,hand,'#fbbf24',2)}
 if(seat)m+=poly([[65,118],[126,118],[126,183]],'#78838f',6);
 if(equip==='machine')m+=poly([[29,182],[29,36],[43,36]],'#78838f',5);
 if(equip==='hack')m+=poly([[28,179],[115,28],[139,28]],'#78838f',7);
 if(kind==='lyingcurl')m+=line([23,133],[135,133],'#78838f',9);
 if(kind==='incline'||kind==='legpress')m+=line([sh[0]-8,sh[1]],[hip[0]-8,hip[1]],'#78838f',10);
 let head=[sh[0],sh[1]-20];if(kind==='lyingcurl')head=[sh[0]-17,sh[1]];if(kind==='hinge'&&end)head=[sh[0]+15,sh[1]-10];
 m+=line(sh,hip,'#aab5c1',15)+poly([hip,k,foot],'#d6dce2',9)+poly([sh,el,hand],'#86efac',8)+`<circle cx="${head[0]}" cy="${head[1]}" r="12" fill="#d6dce2"/>`;
 if(other)m+=poly([sh,[2*sh[0]-el[0],el[1]],[2*sh[0]-hand[0],hand[1]]],'#86efac',8);
 if(equip==='bar'||equip==='smith')m+=line([hand[0]-23,hand[1]],[hand[0]+23,hand[1]],'#fbbf24',5);
 if(equip==='dumbbell')m+=line([hand[0]-8,hand[1]],[hand[0]+8,hand[1]],'#fbbf24',10);
 if(kind==='wrist')m+=line(hand,[151,end?89:111],'#86efac',5);
 return `<svg viewBox="0 0 180 205" role="img" aria-label="${end?'Final':'Início'} do movimento" style="width:100%;max-height:220px;background:#171717;border-radius:10px">${m}</svg>`;
}
const guideRender=render;render=function(){guideRender();if(tab!=='Treino'||!active()||!cur)return;const n=cur.x.n,g=guides[n],h=$('app').querySelector('h2');if(!g||!h)return;const d=document.createElement('div');d.style.margin='12px 0';d.innerHTML=`<details open><summary>Referência visual • início e final</summary><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><div>Início${poseSVG(g[1],g[2],false)}</div><div>Final${poseSVG(g[1],g[2],true)}</div></div><small>Ilustração esquemática, não fotografia. O equipamento pode variar.</small><p>${esc(g[0])}</p><a style="color:#60a5fa" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(n+' exercício academia')}">Consultar fotos reais (internet)</a></details>`;h.after(d)};
