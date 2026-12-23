import{memoryStore}from'../lib/store.js';import{storeTests}from'./store.js';
storeTests('memory',async()=>memoryStore());
