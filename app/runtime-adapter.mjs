// A2 adapter: inject A1 Runtime; no network or copied runtime implementation.
import {tools,runTool} from './local-tools.mjs';
export function runtimeOptions(state){return {maxLevel:0,tone:state.tone==='balanced'?'neutral':state.tone,disabled:[]};}
export function registerUtilities(runtime){
 for(const tool of tools)runtime.register({id:'a2.'+tool.id,task:tool.id,level:0,run:({text,goals})=>runTool(tool.id,text,goals),validate:(output,input)=>typeof output==='string'&&output===runTool(tool.id,input.text,input.goals)});
 return runtime;
}
export async function executeUtility(runtime,id,text,goals,state){
 if(!tools.some(tool=>tool.id===id))throw new RangeError('Unknown utility');
 return runtime.execute(id,{text,goals},runtimeOptions(state));
}
