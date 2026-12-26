import {load,save,clear} from './storage.mjs';
const $=id=>document.getElementById(id);
const status=message=>{$('status').textContent=message;};
let state=load(localStorage);
function render(){ $('name').value=state.name; $('tone').value=state.tone; $('goals').value=state.goals; $('note').value=state.note; }
function persist(next){try{state=save(localStorage,next);status('Saved on this device.');}catch{status('Unable to save locally. Export your data before leaving.');}}
render();
$('preferences').addEventListener('submit',e=>{e.preventDefault();persist({...state,name:$('name').value,tone:$('tone').value,goals:$('goals').value});});
$('save-note').addEventListener('click',()=>persist({...state,note:$('note').value}));
$('export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({...state,name:$('name').value,tone:$('tone').value,goals:$('goals').value,note:$('note').value},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='owniq-local-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Export requested.');});
$('delete').addEventListener('click',()=>{if(!confirm('Delete OwnIQ local preferences and notes from this device?'))return;try{state=clear(localStorage);render();status('Local OwnIQ data deleted.');}catch{status('Unable to delete local data.');}});
function connection(){ $('connection').textContent=navigator.onLine?'Online · local-first':'Offline · local features available';}
window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>status('Offline shell registration unavailable.'));

import {tools,runTool} from './local-tools.mjs';
for(const tool of tools){const option=document.createElement('option');option.value=tool.id;option.textContent=tool.label;$('tool').append(option);const li=document.createElement('li');li.textContent=tool.label+': '+tool.description;$('catalogue').append(li);}
$('utility').addEventListener('submit',e=>{e.preventDefault();try{$('result').textContent=runTool($('tool').value,$('note').value,state.goals);}catch{$('result').textContent='Unable to run utility. Check the input length.';}});
$('delete').addEventListener('click',()=>{$('result').textContent='';});
