export function fillPrompt(document,prompt){
 const input=document.querySelector('#ns-input');
 if(!input||input.disabled)return false;
 input.value=prompt;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();return true;
}
if(typeof window!=='undefined')document.getElementById('suggested-prompts').addEventListener('click',event=>{
 const button=event.target.closest('[data-prompt]');if(!button)return;
 const filled=fillPrompt(document,button.dataset.prompt);
 document.getElementById('prompt-status').textContent=filled?'Prompt filled. Review it, then press Send when ready.':'Wait for the assistant to load or finish, then try again.';
});

if(typeof window!=='undefined'){
 const pattern=/\[([^\]\n]+)\]\((https?:\/\/(?:\[[0-9a-fA-F:]+\]|[^\s)])[^\s)]*)\)/g;
 function linkify(){
  const log=document.getElementById('ns-msgs');if(!log)return;
  const walker=document.createTreeWalker(log,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(walker.nextNode()){
   const n=walker.currentNode,parent=n.parentElement;
   if(parent && parent.closest('.ns-msg.bot em,.ns-msg.bot strong') && !parent.closest('a,code'))nodes.push(n);
  }
  for(const n of nodes){
   pattern.lastIndex=0;
   if(!pattern.test(n.textContent))continue;
   pattern.lastIndex=0;
   const frag=document.createDocumentFragment();let last=0;
   for(const m of n.textContent.matchAll(pattern)){
    let url;try{url=new URL(m[2]);}catch{continue;}
    if(!['http:','https:'].includes(url.protocol))continue;
    frag.append(n.textContent.slice(last,m.index));
    const a=document.createElement('a');a.href=url.href;a.textContent=m[1];a.rel='noopener noreferrer';
    frag.append(a);last=m.index+m[0].length;
   }
   frag.append(n.textContent.slice(last));n.replaceWith(frag);
  }
 }
 let scheduled=false;
 new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;linkify();});}})
  .observe(document.getElementById('agent-app'),{childList:true,subtree:true,characterData:true});
}
