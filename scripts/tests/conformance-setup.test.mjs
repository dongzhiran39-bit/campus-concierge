// Exercise the official checker's schema/result argument sampling without a model or browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {App,CampusPage} from '../../site/script.js';
import {registerActions} from '../../site/site-actions.js';
import {AssistantMount} from '../../site/site.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const spec=path.resolve(root,process.env.CAMPUS_SPEC_ROOT||'../spec-agentic-web');
const {ToolArguments}=await import(pathToFileURL(path.join(spec,'conformance/tool_arguments.mjs')));
test('official argument sampler can set up a valid starter draft and reach confirmation',()=>{
 const original=App.page;App.page=new CampusPage();
 try{
  const actions=[];registerActions({register:d=>actions.push(d)});const results=[];
  const run=action=>{const args=ToolArguments.build(action.inputSchema,results);const result=action.execute(args);results.unshift({name:action.name,text:JSON.stringify({status:'succeeded',result})});return {args,result};};
  for(const action of actions.filter(a=>a.effect==='read').sort((a,b)=>a.name.localeCompare(b.name)))run(action);
  const added=run(actions.find(a=>a.name==='add_course_to_plan'));assert.equal(added.result.ok,true);assert.equal(added.args.id,'ART110');
  const submit=actions.find(a=>a.name==='submit_plan');const args=ToolArguments.build(submit.inputSchema,results);
  const details=AssistantMount.dialogContent({action:'submit_plan',arguments:args,origin:'http://[::1]:8090',effect:'irreversible'});
  assert.equal(details.refusal,undefined);assert.match(details.details.Courses,/ART110/);assert.equal(App.page.locked,false);
  // The same safety checks remain: no empty draft can reach an actionable dialog.
  App.page=new CampusPage();assert.match(AssistantMount.dialogContent({action:'submit_plan',arguments:{expectedVersion:0}}).refusal,/at least one/);
 }finally{App.page=original;}
});
