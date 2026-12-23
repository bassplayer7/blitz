// Runs only against the Firestore emulator: npm run test:firestore (needs Java 25)
import test from'node:test';import{storeTests}from'./store.js';import{firestoreStore}from'../lib/store.js';
if(process.env.FIRESTORE_EMULATOR_HOST){
  const{Firestore}=await import('@google-cloud/firestore'),db=new Firestore({projectId:'demo-site',databaseId:'posts'});
  storeTests('firestore',async()=>{await db.recursiveDelete(db.collection('posts'));await db.recursiveDelete(db.collection('settings'));return firestoreStore(db)});
}else test('firestore',{skip:'no emulator running'},()=>{});
