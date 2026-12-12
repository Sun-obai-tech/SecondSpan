// Node 18+ only. Run this file alongside index.html. No dependencies.
const fs=require('node:fs'), A=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('const get=')[0];
const solve=new Function(source+'\nreturn solve;')();
const parts=(a,b)=>({a:a.map(mm=>({mm,batch:'A'})),b:b.map(mm=>({mm,batch:'B'}))});
const example={stock:3000,kerf:3,keep:300,...parts([1800,1400,1000,600],[980])};
const r=solve(example);
A.deepEqual([r.plan.bars.length,r.sequential.bars.length,r.plan.scrap,r.plan.kerf,r.plan.saved],[2,3,205,15,0]);
for(const edit of [{keep:1100},{b:[{mm:1000,batch:'B'}]}])A.equal(solve({...example,...edit}).plan.bars.length,3);
// Independent check: assign each piece to every existing bar or open one.
// The first B part in each bar is subject to the storage rule.
function enumerate(job){
 const pieces=job.a.concat(job.b),bars=[];
 let best=Infinity;
 function visit(i){
  if(bars.length>Math.floor(best/1e8))return;
  if(i===pieces.length){
   let scrap=0,transfers=0;
   for(const b of bars){if(b.left<job.keep)scrap+=b.left;if(b.ab)transfers++}
   best=Math.min(best,bars.length*1e8+scrap*100+transfers);
   return;
  }
  const {mm,batch}=pieces[i],need=mm+job.kerf;
  for(let k=0;k<bars.length;k++){
   const b=bars[k],transfer=batch==='B'&&b.last==='A';
   if(b.left<need||transfer&&b.left<job.keep)continue;
   bars[k]={left:b.left-need,last:batch,ab:transfer||b.ab};
   visit(i+1);bars[k]=b;
  }
  bars.push({left:job.stock-need,last:batch,ab:false});
  visit(i+1);bars.pop();
 }
 visit(0);return best;
}
let seed=4702;
const next=n=>(seed=seed*16807%2147483647)%n;
const key=p=>p.batch+p.mm;
function check(job,r){
 for(const sol of [r.plan,r.sequential,r.typed,r.separate]){
  A.deepEqual(sol.bars.flatMap(b=>b.cuts.map(key)).sort(),job.a.concat(job.b).map(key).sort());
  for(const bar of sol.bars){
   let left=job.stock,last;
   for(const p of bar.cuts){
    if(last==='A'&&p.batch==='B')A(left>=job.keep);
    A(!(last==='B'&&p.batch==='A'));
    left-=p.mm+job.kerf;last=p.batch;
   }
   A.equal(left,bar.tail);A(left>=0);
  }
  A.equal(sol.used+sol.kerf+sol.scrap+sol.saved,job.stock*sol.bars.length);
 }
}
for(let k=0;k<800;k++){
 const kerf=next(6),a=1+next(5),b=next(10-a);
 const gen=n=>Array.from({length:n},()=>1+next(100-kerf));
 const job={...parts(gen(a),gen(b)),stock:100,kerf,keep:next(101)};
 const r=solve(job),s=r.plan;check(job,r);
 A.equal(s.bars.length*1e8+s.scrap*100+s.transfers,enumerate(job));
}
for(const n of [16,17,22,50,80]){
 const job={stock:100,keep:40,kerf:4,...parts(Array.from({length:n-4},()=>1+next(90)),[23,29,53,43])};
 const r=solve(job);A.equal(r.exact,n<=16);check(job,r);
}
console.log('PASS: 800 joint jobs vs independent enumeration of all three objectives. Examples and 16/17/22/50/80-piece feasibility passed.');
