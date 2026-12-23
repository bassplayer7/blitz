// The same checks run against memory here and against real Firestore in firestore.test.js.
import test from'node:test';import assert from'node:assert/strict';
import{NotFound,today}from'../lib/store.js';
export function storeTests(name,make){
  test(`${name}: posts`,async()=>{
    const s=await make(),a=await s.create({title:"It's Café & Co!",body:'one',date:'2026-01-02'}),b=await s.create({title:"It's Café & Co!",body:'two',date:'2026-01-05'}),c=await s.create({title:'!!!',body:'three',date:'2026-01-02'});
    assert.deepEqual([a.id,b.id,c.id],['its-cafe-co','its-cafe-co-2','post']);assert.deepEqual([a.tone,b.tone,c.tone],[0,1,2]);
    assert.deepEqual((await s.all()).map(p=>p.id),[b.id,c.id,a.id]);
    assert.deepEqual((await s.live(1,2)).posts.map(p=>p.id),[b.id,c.id]);assert.equal((await s.live(1,2)).more,true);assert.deepEqual((await s.live(2,2)).posts.map(p=>p.id),[a.id]);assert.equal((await s.live(2,2)).more,false);
    const u=await s.update(b.id,{live:false,title:undefined});assert.equal(u.title,b.title);assert.equal(u.live,false);assert.deepEqual((await s.live(1,9)).posts.map(p=>p.id),[c.id,a.id]);assert.equal((await s.all()).length,3);
    await assert.rejects(s.update('missing',{title:'x'}),NotFound);
    const d=await s.create({title:'Now',body:'x'});assert.equal(d.date,today());assert.equal(d.live,true)});
}
test('today follows Kansas City time',()=>assert.equal(today(new Date('2026-12-24T03:00:00Z')),'2026-12-23'));
