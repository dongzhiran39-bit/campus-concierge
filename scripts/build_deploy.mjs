// No downloads or deployment. Uses the official builder from a reviewed spec checkout.
import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2),options={};
for(let i=0;i<args.length;i+=2){if(!['--target','--campus-url','--events-url','--spec-root'].includes(args[i])||!args[i+1])throw Error('Usage: --target github-pages|separate [--campus-url HTTPS_URL --events-url HTTPS_URL] [--spec-root PATH]');options[args[i].slice(2)]=args[i+1];}
const target=options.target||'github-pages';if(!['github-pages','separate'].includes(target))throw Error('Unknown target.');
const loopback=/(?:localhost|127(?:\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0)/i;
function productionUrl(value){const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||loopback.test(url.hostname))throw Error('Use public HTTPS URLs without credentials, query or fragment.');if(!url.pathname.endsWith('/'))url.pathname+='/';return url;}
const campus=productionUrl(options['campus-url']||(target==='github-pages'?'https://dongzhiran39-bit.github.io/campus-concierge/':''));
const events=productionUrl(options['events-url']||(target==='github-pages'?'https://dongzhiran39-bit.github.io/campus-concierge/events/':''));
if(target==='separate'&&campus.origin===events.origin)throw Error('Separate hosting needs two distinct origins.');
if(target==='github-pages'&&(campus.origin!==events.origin||events.href!==new URL('events/',campus).href))throw Error('GitHub Pages events must be under campus URL + events/.');
const builder=path.resolve(root,options['spec-root']||process.env.CAMPUS_SPEC_ROOT||'../spec-agentic-web','skills/agentify-website/scripts/build_network.mjs');
await readFile(builder); // Validate before replacing generated bundles.
const output=path.join(root,'dist',target);
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
const pairs=[['site','campus_concierge',campus,events],['events','campus_events',events,campus]];
const oldCampus='http://[::1]:8090',oldEvents='http://[::1]:8091';
function rewrite(text){return text.replaceAll(oldCampus,campus.href.slice(0,-1)).replaceAll(oldEvents,events.href.slice(0,-1));}
async function ownFiles(dir){const result=[];for(const entry of await readdir(dir,{withFileTypes:true})){if(entry.name==='runtime')continue;const file=path.join(dir,entry.name);if(entry.isDirectory())result.push(...await ownFiles(file));else result.push(file);}return result;}
for(const [source,network,url,peer] of pairs){
 const dest=target==='github-pages'?(source==='site'?output:path.join(output,'events')):path.join(output,source);
 await cp(path.join(root,source),dest,{recursive:true,filter:file=>!file.split(path.sep).includes('tests')});
 for(const file of await ownFiles(dest)){
  let text=rewrite(await readFile(file,'utf8'));
  if(file.endsWith('bridge-actions.js'))text=text.replace(/(["']?)callerOrigins\1\s*:\s*\[[^\]]*\]/g,(_match,quote)=>`${quote}callerOrigins${quote}: [${JSON.stringify(peer.origin)}]`);
  await writeFile(file,text);
 }
 const manifestFile=path.join(dest,'agent-manifest.json');const manifest=JSON.parse(await readFile(manifestFile,'utf8'));manifest.allowed_peers=[peer.origin];
 await writeFile(manifestFile,JSON.stringify(manifest,null,2)+'\n');
 const hoconFile=path.join(dest,`${network}.hocon`);const hocon=JSON.parse(await readFile(hoconFile,'utf8'));
 const partnerName=source==='site'?'campus_events':'campus_concierge';
 const alias=new URL(partnerName,peer).pathname.replace(/^\//,'').replace(/[^A-Za-z0-9_]/g,'_').replace(/^_+/,'').slice(0,60);
 for(const agent of hocon.tools)if(agent.instructions)agent.instructions=agent.instructions.replaceAll(partnerName,alias);
 await writeFile(hoconFile,JSON.stringify(hocon,null,2)+'\n');
 // Execute the official CLI unchanged in-process. Avoid subprocess dependence and
 // preserve its exit status; some restricted environments report status 0 plus EPERM.
 const previousArgv=process.argv,previousExit=process.exitCode;
 try{
  process.argv=[process.execPath,builder,hoconFile,'--manifest',manifestFile];process.exitCode=0;
  await import(pathToFileURL(builder).href+`?build=${target}-${network}-${Date.now()}`);
  if(process.exitCode!==0)throw Error(`Official builder failed for ${network}.`);
 }finally{process.argv=previousArgv;process.exitCode=previousExit;}
 // Source-only HOCON is not needed by the production runtime.
 await rm(hoconFile);await writeFile(path.join(dest,'.nojekyll'),'');
 await cp(path.join(root,'LICENSE'),path.join(dest,'LICENSE.txt'));
 const headersFile=path.join(dest,'_headers');const headers=await readFile(headersFile,'utf8');
 await writeFile(headersFile,headers.replace(/^\/(.*)$/gm,`${url.pathname}$1`));
 for(const file of await ownFiles(dest))if(loopback.test(await readFile(file,'utf8')))throw Error(`Loopback address remains in own code: ${path.relative(output,file)}`);
}
console.log(`Built ${path.relative(root,output)}. Review before publishing. Vendored runtime copied unchanged.`);
