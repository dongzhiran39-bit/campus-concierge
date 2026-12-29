import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHandler} from '../serve_local.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
let buildNumber=0;
async function runBuild(args){const previous=process.argv;try{process.argv=[process.execPath,'scripts/build_deploy.mjs',...args];await import(pathToFileURL(path.join(root,'scripts/build_deploy.mjs')).href+`?test=${buildNumber++}`);}finally{process.argv=previous;}}
async function files(dir){const output=[];for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())output.push(...await files(file));else output.push(file);}return output;}
for(const target of ['github-pages','separate'])test(`${target} build preserves runtime and rewrites all published own code`,async()=>{
 const args=['--target',target];if(target==='separate')args.push('--campus-url','https://campus-example.netlify.app/','--events-url','https://events-example.netlify.app/');
 await runBuild(args);
 const output=path.join(root,'dist',target);const campus=target==='github-pages'?output:path.join(output,'site');const events=path.join(output,'events');
 for(const [dir,source,peer] of [[campus,'site',target==='github-pages'?'https://dongzhiran39-bit.github.io':'https://events-example.netlify.app'],[events,'events',target==='github-pages'?'https://dongzhiran39-bit.github.io':'https://campus-example.netlify.app']]){
  const all=(await files(dir)).filter(f=>!(target==='github-pages'&&source==='site'&&path.relative(dir,f).startsWith('events/')));assert(all.some(f=>f.endsWith('/.nojekyll')));assert(all.some(f=>f.endsWith('/.well-known/nsdeploy.json')));assert(!all.some(f=>f.includes('/tests/')||f.endsWith('.hocon')));
  assert.equal(await readFile(path.join(dir,'free-models.js'),'utf8'),await readFile(path.join(root,source,'free-models.js'),'utf8'));
  const html=await readFile(path.join(dir,'index.html'),'utf8');assert(html.indexOf('src="free-models.js"')<html.indexOf('src="site.js"'));
  const manifest=JSON.parse(await readFile(path.join(dir,'agent-manifest.json'),'utf8'));assert.deepEqual(manifest.allowed_peers,[peer]);
  const network=JSON.parse(await readFile(path.resolve(dir,manifest.networks[0].hocon),'utf8'));assert.equal(network.llm_config.model_name,'nvidia/nemotron-3.5-lightning:free');const front=network.tools.find(t=>t.name===manifest.networks[0].front_man);const url=front.tools.find(t=>t.startsWith('https://'));const alias=new URL(url).pathname.slice(1).replace(/[^A-Za-z0-9_]/g,'_').slice(0,60);assert(front.instructions.includes(alias));
  const bridge=await readFile(path.join(dir,'bridge/bridge-actions.js'),'utf8');assert(bridge.includes(peer));for(const match of bridge.matchAll(/callerOrigins\s*["']?\s*:\s*(\[[^\]]*\])/g))assert.deepEqual(JSON.parse(match[1]),[peer]);
  const {registerActions}=await import(pathToFileURL(path.join(dir,'bridge/bridge-actions.js')).href+'?test='+buildNumber);
  const shared=[];registerActions({register:definition=>shared.push(definition)});
  assert(shared.length>0,'production bridge must register actions');
  for(const action of shared){assert.equal(action.effect,'read');assert.deepEqual(action.callerOrigins,[peer]);}
  for(const file of all){if(file.includes('/runtime/')){const rel=path.relative(path.join(dir,'runtime'),file);assert.deepEqual(await readFile(file),await readFile(path.join(root,source,'runtime',rel)));}else assert(!/(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)/i.test(await readFile(file,'utf8')),file);}
  const headers=await readFile(path.join(dir,'_headers'),'utf8');assert(headers.includes((target==='github-pages'?'/campus-concierge/'+(source==='events'?'events/':''):'/')+'runtime/sandbox-worker.js'));
 }
});
test('production build rejects loopback URLs and same-origin separate hosting',async()=>{
 for(const urls of [['https://localhost/','https://events.example/'],['https://example.com/','https://example.com/events/']])await assert.rejects(runBuild(['--target','separate','--campus-url',urls[0],'--events-url',urls[1]]));
});
test('static handler serves CORS, worker CSP, discovery, modules, and refuses traversal',async()=>{
 const handler=await createHandler(path.join(root,'site'));
 async function request(url,method='GET'){let status,headers,body;await handler({url,method},{writeHead:(s,h)=>{status=s;headers=h;},end:b=>{body=b;}});return {status,headers,body};}
 for(const file of ['/agent-manifest.json','/.well-known/nsdeploy.json','/runtime/sandbox-worker.js','/script.js']){const response=await request(file);assert.equal(response.status,200);assert.equal(response.headers['Access-Control-Allow-Origin'],'*');if(file.includes('sandbox-worker'))assert.match(response.headers['Content-Security-Policy'],/connect-src 'none'/);if(file.endsWith('.js'))assert.match(response.headers['Content-Type'],/javascript/);}
 assert.equal((await request('/agent-manifest.json','OPTIONS')).status,204);
 assert.equal((await request('/%2e%2e%2fREADME.md')).status,404);
 assert.equal((await request('/bridge/action-bridge.html')).headers['X-Frame-Options'],undefined);
 assert.equal((await request('/script.js','HEAD')).body,undefined);
 assert.equal((await request('/script.js','POST')).status,405);
});
