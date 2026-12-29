// Site-owned hook: loaded synchronously before any runtime modules. No key storage.
(() => {
  'use strict';
  const recommended = 'nvidia/nemotron-3.5-lightning:free';
  const models = [recommended, 'particle-ai/particle-1:free', 'google/gemma-4-31b-it:free'];
  const endpoint = 'https://openrouter.ai/api/v1/chat/completions';
  const retryable = new Set([429, 404, 502, 503, 504]);
  const nativeFetch = window.fetch.bind(window);
  let catalog = null, catalogUntil = 0, preferred = null, preferredUntil = 0;
  const notice = model => {
    const status = document.getElementById('free-model-status');
    if (status) status.textContent = `Free-model fallback: using ${model} for this request.`;
  };
  async function freeModels(signal) {
    signal.throwIfAborted();
    if (catalog && Date.now() < catalogUntil) return catalog;
    try {
      // Never forward chat headers, authorization, cookies or body to the catalog.
      const response = await nativeFetch('https://openrouter.ai/api/v1/models', {credentials: 'omit', signal});
      if (!response.ok) return null;
      const body = await response.json();
      if (!Array.isArray(body.data)) return null;
      const free = new Set(body.data.filter(model => {
        const prices = Object.values(model.pricing || {});
        return models.includes(model.id) && prices.length > 0 && prices.every(value =>
          (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') &&
          Number.isFinite(Number(value)) && Number(value) === 0);
      }).map(model => model.id));
      signal.throwIfAborted();
      catalog = free; catalogUntil = Date.now() + 60_000;
      return free;
    } catch (error) {
      signal.throwIfAborted();
      return null; // Fail closed: no verified catalog means no fallback.
    }
  }
  window.fetch = async function(input, init) {
    const url = input instanceof Request ? input.url : String(input);
    const method = String(init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    if (url !== endpoint || method !== 'POST') return nativeFetch(input, init);
    const request = new Request(input, init);
    let body;
    try { body = JSON.parse(await request.clone().text()); }
    catch { return nativeFetch(input, init); }
    if (typeof body?.model !== 'string' || !body.model.endsWith(':free')) return nativeFetch(input, init);
    const signal = request.signal;
    signal.throwIfAborted();
    const original = body.model;
    let current = original, allowed = null;
    if (preferred && Date.now() < preferredUntil && preferred !== original) {
      allowed = await freeModels(signal);
      if (allowed?.has(preferred)) current = preferred;
    }
    const tried = new Set();
    let response;
    while (current) {
      signal.throwIfAborted();
      tried.add(current);
      // A fresh clone preserves all request options/headers and the original body
      // bytes on the first attempt; retries change only the JSON model field.
      const attempt = current === original ? request.clone() : new Request(request.clone(), {
        body: JSON.stringify({...body, model: current}),
      });
      if (current !== original) notice(current);
      response = await nativeFetch(attempt);
      signal.throwIfAborted();
      if (response.ok) {
        if (current !== original) { preferred = current; preferredUntil = Date.now() + 90_000; }
        return response;
      }
      if (current === preferred) { preferred = null; preferredUntil = 0; }
      if (!retryable.has(response.status)) return response;
      allowed ||= await freeModels(signal);
      const next = models.find(model => model !== original && !tried.has(model) && allowed?.has(model));
      if (!next || tried.size >= 3) return response;
      // Release the failed response before making another attempt.
      await response.body?.cancel();
      current = next;
    }
    return response;
  };
  // The runtime initially fills Gemma when an OpenRouter key is entered.
  // Use this site's recommended free model for that initial suggestion only.
  let previousModel = null;
  document.addEventListener('input', event => {
    if (event.target?.id !== 'ns-key') return;
    previousModel = document.getElementById('ns-model')?.value || '';
  }, true);
  document.addEventListener('input', event => {
    if (event.target?.id !== 'ns-key') return;
    const model = document.getElementById('ns-model');
    const router = document.getElementById('ns-router');
    const isOpenRouter = String(event.target.value || '').trim().startsWith('sk-or-');
    if (isOpenRouter && model && router &&
        router.value.replace(/\/$/, '') === 'https://openrouter.ai/api/v1' &&
        model.value === 'google/gemma-4-31b-it:free' && previousModel === '') {
      model.value = recommended;
      model.dispatchEvent(new Event('input', {bubbles: true}));
    }
    previousModel = null;
  });
  // Deliberate opt-in avoids racing the runtime's key/provider defaults and never
  // overwrites a visitor's model choice automatically. No key field is accessed.
  document.addEventListener('click', event => {
    if (!event.target.closest('#use-free-model')) return;
    const input = document.getElementById('ns-model');
    const status = document.getElementById('free-model-status');
    if (!input || input.disabled) {
      if (status) status.textContent = 'Wait for AI model settings to load, then try again.';
      return;
    }
    input.value = recommended;
    input.dispatchEvent(new Event('input', {bubbles: true}));
    if (status) status.textContent = `Recommended model filled: ${recommended}. Select Save and start in AI model settings.`;
  });
})();
