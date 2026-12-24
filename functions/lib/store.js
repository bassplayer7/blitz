// Posts, one Firestore document each, keyed by slug. Settings, one document for each piece of text that is not a post. memoryStore is the same thing for tests and local work.
const slugify=t=>t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60).replace(/-+$/,'')||'post';
export const today=(now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export class NotFound extends Error{}
const TONES=4;

const build=(input,latest)=>{const now=new Date().toISOString();return{title:input.title,body:input.body,date:input.date||today(),live:input.live!==false,storyline:input.storyline||null,tone:latest?(latest.tone+1)%TONES:0,createdAt:now,updatedAt:now}};
const patch=c=>({...Object.fromEntries(['title','body','date','live','storyline'].filter(k=>c[k]!==undefined).map(k=>[k,c[k]])),updatedAt:new Date().toISOString()});

export function firestoreStore(db){
  const col=db.collection('posts'),settings=db.collection('settings'),out=d=>({id:d.id,...d.data()}),ordered=q=>q.orderBy('date','desc').orderBy('createdAt','desc');
  return{
    async create(input){
      const latest=(await col.orderBy('createdAt','desc').limit(1).get()).docs[0]?.data(),post=build(input,latest),base=slugify(input.title);
      for(let n=1;n<50;n++){const id=n===1?base:`${base}-${n}`;try{await col.doc(id).create(post);return{id,...post}}catch(e){if(e.code!==6)throw e}} // 6: that slug is taken
      throw new Error('Too many posts share this title');
    },
    async update(id,changes){try{await col.doc(id).update(patch(changes))}catch(e){if(e.code===5)throw new NotFound(id);throw e}return out(await col.doc(id).get())},
    async all(limit=50,skip=0){return(await ordered(col).offset(skip).limit(limit).get()).docs.map(out)},
    async get(id){const d=await col.doc(id).get();return d.exists?out(d):null},
    async text(name,which='text'){return(await settings.doc(name).get()).data()?.[which]??null}, // which: text, or previous
    // keeps the version before, so one bad change can be put back. Saving the same text twice, as a retry does, leaves it alone. first: what was used before anything was saved. check: throws to refuse the save, given the text it would replace
    async setText(name,text,first=null,check=()=>{}){return db.runTransaction(async t=>{const r=settings.doc(name),was=(await t.get(r)).data();if(was?.text===text)return was.previous??null;check(was?.text??first);const previous=was?.text??first;t.set(r,{text,previous,updatedAt:new Date().toISOString()});return previous})},
    // every live post without its text, newest first
    async titles(){return(await ordered(col.where('live','==',true)).select('title','date','updatedAt').get()).docs.map(out)},
    async live(page,size){const d=(await ordered(col.where('live','==',true)).offset((page-1)*size).limit(size+1).get()).docs.map(out);return{posts:d.slice(0,size),more:d.length>size}},
  };
}

export function memoryStore(seed=[]){
  const m=new Map(),texts=new Map(),sort=()=>[...m].map(([id,p])=>({id,...p})).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt)||b.n-a.n).map(({n,...p})=>p);let n=0;
  const api={
    async create(input){const latest=[...m.values()].at(-1),post=build(input,latest),base=slugify(input.title);let id=base,k=1;while(m.has(id))id=`${base}-${++k}`;m.set(id,{...post,n:n++});return{id,...post}},
    async update(id,c){if(!m.has(id))throw new NotFound(id);m.set(id,{...m.get(id),...patch(c)});const{n:_,...p}=m.get(id);return{id,...p}},
    async all(limit=50,skip=0){return sort().slice(skip,skip+limit)},
    async get(id){return sort().find(p=>p.id===id)||null},
    async text(name,which='text'){return texts.get(name)?.[which]??null},
    async setText(name,text,first=null,check=()=>{}){const was=texts.get(name);if(was?.text===text)return was.previous;check(was?.text??first);const previous=was?.text??first;texts.set(name,{text,previous});return previous},
    async titles(){return sort().filter(p=>p.live).map(({id,title,date,updatedAt})=>({id,title,date,updatedAt}))},
    async live(page,size){const a=sort().filter(p=>p.live),s=(page-1)*size;return{posts:a.slice(s,s+size),more:a.length>s+size}},
  };
  api.ready=(async()=>{for(const p of seed)await api.create(p)})();
  return api;
}
