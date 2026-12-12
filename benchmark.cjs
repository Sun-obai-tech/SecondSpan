// Synthetic, fixed-seed comparison. No shop data. Re-run with Node 18+.
// Usage: node benchmark.cjs > paired-orders.csv
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('const get=')[0];
const solve=new Function(source+'\nreturn solve;')();
let seed=20261212;
const rand=n=>(seed=seed*16807%2147483647)%n;
const generate=(batch,n)=>Array.from({length:n},()=>({mm:300+50*rand(37),batch}));
const cols=['id','a_mm','b_mm','bars_first','bars_joint','short_first_mm','short_joint_mm','kerf_mm','handoffs_first','handoffs_joint','bars_avoided'];
const rows=[cols.join(',')];
for(let i=1;i<=500;i++){
 const job={stock:3000,kerf:3,keep:300,a:generate('A',3+rand(4)),b:generate('B',1+rand(4))};
 const {sequential:s,plan:p,exact}=solve(job);
 assert(exact&&s.bars.length>=p.bars.length);
 rows.push([i,job.a.map(x=>x.mm).join(' '),job.b.map(x=>x.mm).join(' '),s.bars.length,p.bars.length,s.scrap,p.scrap,p.kerf,s.transfers,p.transfers,s.bars.length-p.bars.length].join(','));
}
process.stdout.write(rows.join('\n')+'\n');
