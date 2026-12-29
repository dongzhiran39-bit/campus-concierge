import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fillPrompt} from '../../site/judging.js';
import {calendarText} from '../../site/calendar.js';
test('suggestions fill and focus the input without sending, and respect busy state',()=>{
 const events=[];let focused=false;const input={value:'',disabled:false,dispatchEvent:e=>events.push(e.type),focus:()=>focused=true};
 const document={querySelector:()=>input};assert.equal(fillPrompt(document,'Read public events'),true);assert.equal(input.value,'Read public events');assert.deepEqual(events,['input']);assert(focused);
 input.disabled=true;assert.equal(fillPrompt(document,'Do not overwrite'),false);assert.equal(input.value,'Read public events');assert.equal(fillPrompt({querySelector:()=>null},'Wait'),false);
});
test('calendar escapes data, uses CRLF and folds Unicode at 75 bytes',()=>{
 const text=calendarText([{id:'x',title:'Long '+ '港'.repeat(80),date:'2027-01-27',start:'18:00',end:'19:00',location:'A;B,C',description:'first\nsecond\\third'}]);
 assert.match(text,/LOCATION:A\\;B\\,C/);assert.match(text,/DESCRIPTION:first\\nsecond\\\\third/);assert(text.endsWith('\r\n'));assert(!text.replaceAll('\r\n','').includes('\n'));
 for(const line of text.split('\r\n'))assert(new TextEncoder().encode(line).length<=75);
});
for(const [folder,network] of [['site','campus_concierge'],['events','campus_events']])test(`${folder} publishes strict OpenRouter BYOK and an early assistant`,async()=>{
 const load=async f=>JSON.parse(await readFile(new URL(`../../${folder}/${f}`,import.meta.url),'utf8'));
 const manifest=await load('agent-manifest.json');const networkData=await load(network+'.network.json');
 assert.equal(manifest.llm_router.base_url,'https://openrouter.ai/api/v1');assert.equal(manifest.llm_router.byok_router,manifest.llm_router.base_url);assert.equal(manifest.llm_router.mock,false);assert(!manifest.llm_router.publisher_funded);
 assert.equal(networkData.llm_config.model_name,'nvidia/nemotron-3.5-lightning:free');for(const tool of networkData.tools)if(tool.llm_config?.model_name)assert.equal(tool.llm_config.model_name,networkData.llm_config.model_name);
 const html=await readFile(new URL(`../../${folder}/index.html`,import.meta.url),'utf8');assert(html.indexOf('id="assistant"')<html.indexOf('class="workspace"'));assert(html.includes('data-prompt='));assert(html.includes('bridge/agent-manifest.json'));assert(html.includes('same-origin GitHub Pages'));
});
