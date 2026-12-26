// Local UI utilities; not the A1 intelligence runtime.
export const tools=Object.freeze([
{id:'words',label:'Text statistics',description:'Count words, characters and lines.'},
{id:'checklist',label:'Build checklist',description:'Turn nonempty lines into a checklist.'},
{id:'focus',label:'Review goals',description:'Display saved goals alongside a working note.'}
]);
export function runTool(id,input='',goals=''){
if(typeof input!=='string'||typeof goals!=='string')throw new TypeError('Expected text');
if(input.length>20000||goals.length>10000)throw new RangeError('Input too long');
const lines=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
switch(id){
case 'words':return 'Words: '+(input.trim()?input.trim().split(/\s+/u).length:0)+'\nCharacters: '+Array.from(input).length+'\nLines: '+(input?input.split(/\r?\n/).length:0);
case 'checklist':return lines.length?lines.map(x=>'☐ '+x).join('\n'):'Add one task per line.';
case 'focus':return 'Saved goals:\n'+(goals.trim()||'No goals saved.')+'\n\nWorking note:\n'+(input.trim()||'No note provided.');
default:throw new RangeError('Unknown local utility');
}}
