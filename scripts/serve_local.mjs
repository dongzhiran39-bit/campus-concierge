// Self-contained dual-site static preview. No provider proxy, keys or dependencies.
import http from 'node:http';
import {readFile,realpath,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ics':'text/calendar; charset=utf-8'};
export async function createHandler(directory){
 const base=await realpath(directory);
 return async(req,res)=>{
  const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, HEAD, OPTIONS','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
  try{
   const pathname=decodeURIComponent(new URL(req.url,'http://preview.invalid').pathname);
   if(pathname.endsWith('/runtime/sandbox-worker.js'))headers['Content-Security-Policy']="default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'";
   if(req.method==='OPTIONS'){res.writeHead(204,headers);res.end();return;}
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,headers);res.end();return;}
   let file=path.resolve(base,'.'+pathname);if(file!==base&&!file.startsWith(base+path.sep))throw Error('Outside root');
   if((await stat(file)).isDirectory())file=path.join(file,'index.html');
   file=await realpath(file);if(!file.startsWith(base+path.sep))throw Error('Outside root');
   const data=await readFile(file);res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file)]||'text/plain; charset=utf-8'});res.end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404,headers);res.end('Not found');}
 };
}
export async function serve(directory,port,host='::1'){
 const server=http.createServer(await createHandler(directory));
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});return server;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const folder=process.argv[2]||'.';
 const servers=[];
 try{for(const [site,port] of [['site',8090],['events',8091]]){servers.push(await serve(path.resolve(root,folder,site),port));console.log(`${site}: http://[::1]:${port}/`);}}
 catch(error){for(const server of servers)server.close();console.error(error.message);process.exitCode=1;}
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{for(const server of servers)server.close();});
}
