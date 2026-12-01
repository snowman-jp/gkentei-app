// Fully isolated simulation: production URLs are never contacted; fetch is replaced.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const crypto=require('node:crypto').webcrypto;
const source=fs.readFileSync(path.join(__dirname,'../cloud-sync.js'),'utf8');
const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const at=(n)=>new Date(Date.UTC(2026,10,30,0,n)).toISOString();
const old=[{id:1,ok:true,at:at(1)},{id:100,ok:false,at:at(2)},{id:101,ok:true,at:at(3)},{id:300,ok:false,at:at(4)}];
const added=[{id:301,ok:true,at:at(5)},{id:400,ok:false,at:at(6)},{id:401,ok:true,at:at(8)},{id:450,ok:false,at:at(9)}];
const event=(n,id,ok)=>({event_id:('00000000-0000-4000-8000-'+String(n).padStart(12,'0')),question_id:String(id),is_correct:ok,answered_at:at(n),user_id:user});
const store=initial=>{const map=new Map(Object.entries(initial||{}));return{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}};
function mockDb(){return {answers:[],sets:[],uploads:0,setUploads:0,allowed:true,failWrite:false}};
function device(db,initial){
 const elements=new Map();
 const get=id=>{if(!elements.has(id))elements.set(id,{checked:false,disabled:false,hidden:false,textContent:'',style:{},value:'',listeners:{},addEventListener(t,f){this.listeners[t]=f}});return elements.get(id)};
 const localStorage=store({'gkentei-formal-cloud-opt-in-v1':'yes','gkentei-formal-remember-login-v1':'yes','gkentei-formal-persisted-session-v1':JSON.stringify({access_token:'mock-token',refresh_token:'mock-refresh',expires_at:Date.now()/1000+3600})});
 const respond=(v,ok=true)=>({ok,status:ok?200:502,text:async()=>JSON.stringify(v),json:async()=>v});
 const copy=x=>JSON.parse(JSON.stringify(x));
 const fetch=async(url,options={})=>{
  const p=String(url);
  if(p.includes('/allowed_sync_users?'))return respond(db.allowed?[{user_id:user}]:[]);
  if(p.endsWith('/auth/v1/user'))return respond({id:user});
  if(p.includes('/answer_events?'))return respond(copy(db.answers));
  if(p.includes('/set_completion_events?'))return respond(copy(db.sets));
  if(p==='/api/answer-sync'){
   if(db.failWrite)return respond({error:'mock failure'},false);
   for(const row of JSON.parse(options.body)){assert.equal(row.user_id,user);assert.ok(Number(row.question_id)>=1&&Number(row.question_id)<=450);if(!db.answers.some(x=>x.event_id===row.event_id)){db.answers.push(copy(row));db.uploads++}}
   return respond({ok:true});
  }
  if(p==='/api/set-sync'){for(const row of JSON.parse(options.body)){assert.equal(row.user_id,user);if(!db.sets.some(x=>x.event_id===row.event_id)){db.sets.push(copy(row));db.setUploads++}}return respond({ok:true})}
  throw new Error('Unexpected mock request: '+p);
 };
 const window={confirm:()=>true,addEventListener:()=>{}};
 const context=vm.createContext({window,localStorage,sessionStorage:store(),location:{hash:'',search:'',pathname:'/',origin:'https://test.invalid'},URLSearchParams,Date,JSON,Number,Set,Map,Array,Math,crypto,TextEncoder,Uint8Array,fetch,document:{readyState:'complete',visibilityState:'hidden',getElementById:get,addEventListener:()=>{},body:{classList:{contains:()=>false}}},setInterval:()=>{},setTimeout:()=>{},clearTimeout:()=>{},storageReadFailed:false,loaded:{readOnly:false},data:copy(initial),persist:()=>true});
 vm.runInContext(source,context);
 return {sync:()=>get('cloudSyncButton').listeners.click(),data:()=>copy(context.data),status:()=>get('cloudStatus').textContent,localStorage};
}
test('IDs 1,100,101,300,301,400,401,450 sync between two devices, preserving legacy UUID duplicates and completion events',async()=>{
 const db=mockDb();
 db.answers.push(event(4,300,false)); // same semantic event, different UUID from newly generated client UUID
 const setId='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 const A=device(db,{history:[...old,...added],wrong:[100,300,400,450],sets:3,setCompletionEvents:[{event_id:setId,completed_at:at(7)}]});
 await A.sync();
 assert.match(A.status(),/同期完了/);assert.equal(db.answers.length,8);assert.equal(db.uploads,7);assert.equal(db.sets.length,3);
 assert.equal(A.data().history.length,8);assert.equal(A.data().sets,3);
 const B=device(db,{history:[],wrong:[],sets:0,setCompletionEvents:[]});
 await B.sync();assert.match(B.status(),/同期完了/);assert.deepEqual(B.data().history.map(x=>x.id),[1,100,101,300,301,400,401,450]);assert.deepEqual(B.data().wrong,[100,300,400,450]);assert.equal(B.data().sets,3);
 await A.sync();await B.sync();assert.equal(db.answers.length,8);assert.equal(db.uploads,7);assert.equal(db.sets.length,3);
});
test('Denied sync or write failure preserves all local history, sets and wrong flags',async()=>{
 const db=mockDb(),initial={history:[...old,...added],wrong:[100,300,400,450],sets:3,setCompletionEvents:[]};
 const A=device(db,initial);db.allowed=false;await A.sync();assert.match(A.status(),/同期できません/);assert.deepEqual(A.data(),initial);assert.equal(db.answers.length,0);
 db.allowed=true;db.failWrite=true;await A.sync();assert.match(A.status(),/同期できません/);assert.deepEqual(A.data(),initial);assert.equal(db.answers.length,0);
});
