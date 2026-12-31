const a=require('assert'),{PLAN,recommend:r}=require('./core.js');
a.deepStrictEqual(PLAN.map(p=>p[1].reduce((t,x)=>t+x.s,0)),[8,19,16,14,19,17,0]);
const g={};PLAN.forEach(p=>p[1].forEach(x=>g[x.g]=(g[x.g]||0)+x.s));
a.deepStrictEqual(Object.values(g).sort((x,y)=>x-y),[6,6,8,8,8,11,14,16,16]);
const x={a:8,b:12,c:2},s={kg:50,reps:12,rir:2,exec:'boa'};
a.strictEqual(r(x,[s],5).kg,50);a.strictEqual(r(x,[s,s],5).kg,55);
a.strictEqual(r(x,[{...s,reps:6,rir:0}],5).kg,45);a.strictEqual(r(x,[{...s,pain:true}],5).kg,null);
console.log('testes de lógica: OK');
a.strictEqual(r(x,[{...s,reps:10,exec:'ruim'}],5).kg,45);console.log('execução ruim: OK');
