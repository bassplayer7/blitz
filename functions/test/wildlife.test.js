import test from'node:test';import assert from'node:assert/strict';
import{cast}from'../../site/assets/wildlife.js';
const at=t=>{const o=[];cast(t,30,0,(k,w)=>o.push({k,...w}));return o},gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('the bear and the hikers keep well apart, and nobody walks into the trucks',()=>{let near=1e9,jump=0,last;
  for(let t=0;t<1100;t+=.1){const all=at(t),bear=all.find(w=>w.k==='bear'),people=all.filter(w=>w.k==='hiker'||w.k==='dog'),first=people.filter(w=>w.z<90);assert.equal(first.length,3);
    for(const w of all)for(const n of['x','y','z','h'])assert.ok(Number.isFinite(w[n]),`${w.k} ${n} at ${t}`);
    for(const p of people)near=Math.min(near,gap(p,bear));
    for(const w of all.filter(w=>['runner','jeep','sign','log'].includes(w.k)))for(const p of[bear,...first])assert.ok(gap(w,p)>1.2,`${p.k} walks into the ${w.k} at ${t}`);
    const now=[bear,...first];if(last)now.forEach((w,i)=>{jump=Math.max(jump,gap(w,last[i]))});last=now}
  assert.ok(near>14,`they came within ${near.toFixed(1)} m`);assert.ok(jump<.2,`something jumped ${jump.toFixed(2)} m`)});
