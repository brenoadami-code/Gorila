'use strict';
// [nome, séries, repMin, repMax, rirMin, rirMax, descanso(s), grupo, secundário]
const LAT='Elevação lateral máquina unilateral',POL='Elevação lateral polia pela frente',FR='Tríceps francês corda',V='Tríceps barra V',INC='Supino inclinado articulado',CRO='Crossover de baixo para cima',PULL='Pullover máquina',INV='Crucifixo inverso máquina';
const D='Deltoide lateral',T='Tríceps',P='Peitoral',C='Costas',A='Antebraço e braquial',B='Bíceps',Q='Quadríceps',H='Posterior de coxa',DP='Deltoide posterior';
const e=(n,s,a,b,c,d,r,g,x='')=>({n,s,a,b,c,d,r,g,x});
const PLAN=[
['Domingo',[e(LAT,4,12,18,2,3,90,D),e(FR,2,12,15,2,3,90,T),e(V,2,12,15,2,3,90,T)]],
['Pull A',[e('Puxada alta MAG médio',3,8,12,2,2,150,C,B),e('Remada máquina com apoio peitoral, torre única',3,8,12,1,2,150,C,B),e(PULL,2,12,15,1,2,90,C),e(INV,3,12,20,1,2,90,DP),e('Rosca direta barra W',4,8,12,1,2,120,B),e('Rosca martelo alternada',2,10,15,1,2,90,A,B),e('Flexão de punho com halteres',2,12,20,2,2,90,A)]],
['Push A',[e(LAT,3,12,18,1,2,90,D),e(POL,2,12,20,1,2,90,D),e(INC,3,8,12,2,2,180,P,T),e('Chest press horizontal',2,8,12,1,2,150,P,T),e(CRO,3,12,15,1,2,90,P),e(FR,2,12,15,2,2,90,T),e(V,1,12,15,1,2,90,T)]],
['Leg Day',[e('Hack',3,8,12,2,3,180,Q,'Glúteos'),e('Leg press 45°',3,10,15,2,2,180,Q,'Glúteos'),e('Cadeira extensora reclinada',2,12,15,1,2,90,Q),e('Stiff no Smith',2,8,12,2,3,180,H,'Glúteos'),e('Flexora sentada',2,10,15,1,2,120,H),e('Mesa flexora deitada',2,12,15,1,2,90,H)]],
['Pull B',[e('Puxada unilateral na polia',3,8,12,2,2,120,C,B),e('Remada baixa barra aberta',3,8,12,1,2,150,C,B),e(PULL,2,12,15,1,2,90,C),e(INV,3,12,20,1,2,90,DP),e('Rosca Bayesian',4,10,15,1,2,120,B),e('Rosca inversa na polia',2,10,15,2,2,90,A,B),e('Extensão de punho com halteres',2,15,20,2,2,90,A)]],
['Push B',[e(LAT,3,12,18,1,2,90,D),e(POL,2,12,20,1,2,90,D),e(INC,3,8,12,2,2,180,P,T),e(CRO,3,12,15,1,2,90,P),e('Peck deck',2,12,15,1,2,90,P),e(FR,2,12,15,2,2,90,T),e(V,2,12,15,1,2,90,T)]],
['Descanso',[]]];
// hist: mesma série, mesmo exercício e tipo de carga, da sessão mais recente para a mais antiga
function recommend(x,hist,inc,earlier,recovery={}){
  const l=hist[0],t=earlier;
  if(l&&l.pain||t&&t.pain)return{kg:null,why:'Houve dor. Não continue com dor e procure avaliação.'};
  const bad=t?t.exec==='ruim':l&&l.exec==='ruim';
  if(bad)return{kg:Math.max(0,(t||l).kg-inc),reps:x.a,why:'Reduzir: execução ruim, mesmo com reps na faixa.'};
  if(t&&t.reps<x.a&&t.rir<=x.c)return{kg:Math.max(0,t.kg-inc),reps:x.a,why:'Reduzir: a série anterior ficou abaixo da faixa.'};
  if(!l)return t?{kg:t.kg,reps:t.reps,why:'Manter a carga da série anterior.'}:{kg:null,why:'Sem histórico: escolha uma carga com folga no RIR alvo.'};
  if(l.reps<x.a&&(l.rir<=x.c||l.exec==='ruim'))return{kg:Math.max(0,l.kg-inc),reps:x.a,why:'Reduzir: abaixo da faixa na última sessão.'};
  const top=s=>s&&s.reps>=x.b&&s.rir>=x.c&&s.exec==='boa';
  if(!recovery.caution&&top(l)&&top(hist[1])&&hist[1].kg===l.kg&&(!t||t.reps>=x.a))return{kg:l.kg+inc,reps:x.a,why:'Aumentar: topo da faixa, boa execução, em 2 sessões.'};
  return{kg:l.kg,reps:Math.min(x.b,Math.max(x.a,l.reps+(l.exec==='boa'&&l.rir>=x.c?1:0))),why:recovery.caution?'Manter: recuperação abaixo do ideal; não aumentar hoje.':top(l)?'Manter: repita o topo da faixa para confirmar.':'Manter: domine a carga antes de subir.'};
}
function volume(s){return s.kg*s.reps*(s.load==='total'?1:2)}
if(typeof module!=='undefined')module.exports={PLAN,recommend,volume};
