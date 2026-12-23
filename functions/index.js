import{http}from'@google-cloud/functions-framework';
import{Firestore}from'@google-cloud/firestore';
import{app}from'./lib/app.js';
import{firestoreStore}from'./lib/store.js';
// BLOG_MCP_KEY comes from Secret Manager (infra/main.tf). It is never in git.
http('site',app({store:firestoreStore(new Firestore({databaseId:'posts'})),key:()=>process.env.BLOG_MCP_KEY}));
