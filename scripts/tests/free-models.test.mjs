import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const code = await readFile(new URL('../../site/free-models.js', import.meta.url), 'utf8');
const models = ['nvidia/nemotron-3.5-lightning:free', 'particle-ai/particle-1:free', 'google/gemma-4-31b-it:free'];
const endpoint = 'https://openrouter.ai/api/v1/chat/completions';
function setup({chat = () => 200, data = models.map(id => ({id, pricing: {prompt: '0', completion: '0', request: '0'}})), catalogStatus = 200} = {}) {
  const calls = [], catalogCalls = [], listeners = {};
  const status = {textContent: ''}, events = [], model = {value: 'visitor/choice', dispatchEvent: event => events.push(event.type)};
  let now = 0;
  const document = {getElementById: id => {
    if (id === 'ns-model') return model;
    if (id === 'free-model-status') return status;
    throw Error('Unexpected field access: ' + id);
  }, addEventListener: (type, listener) => listeners[type] = listener};
  const window = {fetch: async (input, init) => {
    const request = new Request(input, init);
    request.signal.throwIfAborted();
    if (request.url.endsWith('/models')) {
      catalogCalls.push(request);
      return new Response(JSON.stringify({data}), {status: catalogStatus});
    }
    const body = request.method === 'POST' ? await request.clone().json() : {};
    calls.push({request, body});
    const result = await chat(body, request, calls.length);
    return result instanceof Response ? result : new Response('result', {status: result});
  }};
  vm.runInNewContext(code, {window, document, Request, Event, Date: {now: () => now}});
  const send = (model = models[0], extra = {}) => window.fetch(endpoint, {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: 'Bearer TEST-ONLY', 'X-Title': 'Campus'}, body: JSON.stringify({model, messages: [{role: 'user', content: 'read events'}], tools: [{type: 'function'}], stream: true, temperature: 0.2}), ...extra});
  return {window, send, calls, catalogCalls, status, listeners, model, events, advance: ms => now += ms};
}
test('both pages ship the identical early hook, explicit model button, and disclosure', async () => {
  assert.equal(await readFile(new URL('../../events/free-models.js', import.meta.url), 'utf8'), code);
  for (const folder of ['site', 'events']) {
    const html = await readFile(new URL(`../../${folder}/index.html`, import.meta.url), 'utf8');
    assert(html.indexOf('src="free-models.js"') < html.indexOf('src="site.js"'));
    assert(html.includes('id="use-free-model"')); assert(html.includes('different data policies'));
  }
});
test('recommended button only fills model on explicit click, preserving visitor choice otherwise', () => {
  const s = setup(); assert.equal(s.model.value, 'visitor/choice');
  s.listeners.click({target: {closest: () => null}}); assert.equal(s.model.value, 'visitor/choice');
  s.listeners.click({target: {closest: () => ({})}});
  assert.equal(s.model.value, models[0]); assert.deepEqual(s.events, ['input']);
  assert.match(s.status.textContent, /Save and start/);
});
test('429 falls back with unchanged request fields/headers and catalog lookup has no authorization', async () => {
  const s = setup({chat: body => body.model === models[0] ? 429 : 200});
  assert.equal((await s.send()).status, 200);
  assert.deepEqual(s.calls.map(c => c.body.model), models.slice(0, 2));
  const [first, second] = s.calls;
  assert.deepEqual({...second.body, model: first.body.model}, first.body);
  assert.deepEqual([...second.request.headers], [...first.request.headers]);
  assert.equal(s.catalogCalls[0].headers.has('authorization'), false);
  assert.equal(s.catalogCalls[0].credentials, 'omit');
  assert.match(s.status.textContent, /particle-ai/);
  // Represents later caller/partner steps: shared page fetch avoids the failed model.
  await s.send(); assert.equal(s.calls[2].body.model, models[1]); assert.equal(s.catalogCalls.length, 1);
  s.advance(91_000); await s.send(); assert.equal(s.calls[3].body.model, models[0]);
});
for (const status of [429, 404, 502, 503, 504]) test(`${status} tries each other verified model once and returns final failure`, async () => {
  const s = setup({chat: () => status}); assert.equal((await s.send()).status, status);
  assert.deepEqual(s.calls.map(c => c.body.model), models); assert.equal(s.catalogCalls.length, 1);
});
test('paid, missing, unknown, empty, and partially paid pricing never qualify', async () => {
  for (const pricing of [{prompt: '0', completion: '0.01'}, {}, {prompt: null}, {prompt: ''}, {prompt: false}, {prompt: 'invalid'}, {prompt: '0', image: '1'}]) {
    const s = setup({chat: () => 429, data: [{id: models[1], pricing}]});
    assert.equal((await s.send()).status, 429); assert.equal(s.calls.length, 1);
  }
  const s = setup({chat: () => 429, data: [{id: models[1], pricing: {prompt: 0, completion: '0.000'}}, {id: models[2], pricing: {prompt: '1'}}]});
  await s.send(); assert.deepEqual(s.calls.map(c => c.body.model), models.slice(0, 2));
});
test('failed catalog disables retries, and non-retryable responses do not fetch catalog', async () => {
  const failed = setup({chat: () => 429, catalogStatus: 503}); await failed.send(); assert.equal(failed.calls.length, 1);
  for (const status of [200, 400, 401, 403, 500]) {
    const s = setup({chat: () => status}); await s.send(); assert.equal(s.calls.length, 1); assert.equal(s.catalogCalls.length, 0);
  }
});
test('other endpoints, methods, providers and non-free models pass through', async () => {
  const s = setup({chat: () => 429});
  await s.send('paid/model');
  await s.window.fetch(endpoint, {method: 'GET'});
  await s.window.fetch('https://other.example/chat/completions', {method: 'POST', body: JSON.stringify({model: models[0]})});
  await s.window.fetch(endpoint + '?custom=1', {method: 'POST', body: JSON.stringify({model: models[0]})});
  assert.equal(s.calls.length, 4); assert.equal(s.catalogCalls.length, 0);
});
test('Request inputs work and abort stops fallback immediately', async () => {
  const s = setup({chat: body => body.model === models[0] ? 503 : 200});
  const request = new Request(endpoint, {method: 'POST', headers: {'X-Test': 'kept'}, body: JSON.stringify({model: models[0], messages: []})});
  assert.equal((await s.window.fetch(request)).status, 200); assert.equal(s.calls[1].request.headers.get('X-Test'), 'kept');
  const controller = new AbortController();
  const aborted = setup({chat: () => {controller.abort(); return 429;}});
  await assert.rejects(aborted.send(models[0], {signal: controller.signal}), {name: 'AbortError'});
  assert.equal(aborted.calls.length, 1); assert.equal(aborted.catalogCalls.length, 0);
  const before = setup(); await assert.rejects(before.send(models[0], {signal: controller.signal}), {name: 'AbortError'}); assert.equal(before.calls.length, 0);
});
test('catalog cache expires before reusing a preferred model that became paid', async () => {
  const data = models.map(id => ({id, pricing: {prompt: '0'}}));
  const s = setup({chat: body => body.model === models[0] ? 429 : 200, data});
  await s.send(); data[1].pricing.prompt = '1'; s.advance(61_000); await s.send();
  assert.deepEqual(s.calls.map(c => c.body.model), [models[0], models[1], models[0], models[2]]);
  assert.equal(s.catalogCalls.length, 2);
});

test('an unlisted free model still gets at most two fallback attempts', async () => {
  const s = setup({chat: () => 429}); await s.send('visitor/other:free');
  assert.deepEqual(s.calls.map(c => c.body.model), ['visitor/other:free', models[0], models[1]]);
});
test('network failures propagate without retry', async () => {
  const s = setup({chat: () => {throw new TypeError('network unavailable');}});
  await assert.rejects(s.send(), /network unavailable/); assert.equal(s.calls.length, 1); assert.equal(s.catalogCalls.length, 0);
});
test('remembered fallback never redirects a paid model', async () => {
  const s = setup({chat: body => body.model === models[0] ? 429 : 200});
  await s.send(); await s.send('visitor/paid');
  assert.equal(s.calls[2].body.model, 'visitor/paid');
});
