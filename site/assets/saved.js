// Reads what earlier visits saved in the browser, including by the site before this one, so games and breaks carry over.
export const COLORS=['blue','yellow','green','orange'];
const list=x=>Array.isArray(x)?x:[];

// A card game. Returns null if there is nothing usable.
export function readGame(raw){
  let d;try{d=JSON.parse(raw)}catch{return null}
  if(!d||!list(d.players).length)return null;
  const old=d.players.filter(Boolean),ids=old.map(p=>p.id).filter(Number.isInteger),seen=new Set();let next=Math.max(0,...ids)+1;
  // The old site could give two players the same id. Each gets their own here, and what was filed under the shared id is dropped.
  const shared=new Set(ids.filter((id,i)=>ids.indexOf(id)!==i));
  const players=old.map((p,i)=>{const id=Number.isInteger(p.id)&&!seen.has(p.id)?p.id:next++;seen.add(id);
    return{id,name:p.name||'',currentScore:parseInt(p.currentScore)||0,color:COLORS.includes(p.color)?p.color:COLORS[i%4],allScores:list(p.allScores),lastRecordedRound:p.lastRecordedRound||0,at:Number(p.at)||0}});
  return{players,score:parseInt(d.score)||75,
    rounds:list(d.rounds).map(r=>({...r,players:list(r?.players).filter(x=>x&&!shared.has(x.id))})),
    undo:shared.size?[]:list(d.undo),partial:shared.size?[]:list(d.partial)};
}

// The lifting timer. A break older than 12 hours is forgotten. end is when a running break finishes, and is missing in older saves.
export function readBreak(raw,now=Date.now()){
  let s;try{s=JSON.parse(raw)}catch{}
  const limit=parseInt(s?.breakLimit)||90,fresh={limit,rounds:[],left:limit,paused:false,end:0};
  if(!list(s?.rounds).length||s.transientBreak==null||!(now-new Date(s.roundTimestamp)<432e5))return fresh;
  const running=s.end&&s.end-now>-6e5;
  return{limit,rounds:s.rounds,left:running?Math.ceil((s.end-now)/1000):Number(s.transientBreak)||0,paused:true,end:running?s.end:0};
}
