// ME-03: deterministic adapter from already analyzed monophonic lead notes.
 // No audio extraction, stem separation, rights verification or network operations.
 // Usage: node generate-chart.mjs analysis.json chart.json
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function generateChart(input){
 const {songId,segmentId,title,bpm,loopStartSec,pads,leadNotes,starts=3,phraseLength=6,minConfidence=.8}=input;
 const fail=m=>{throw Error(m)};
 if(![songId,segmentId].every(x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x)))fail('Invalid songId/segmentId');
 if(typeof title!=='string'||!title.trim()||title.length>100)fail('Invalid title');
 if(!Number.isFinite(bpm)||bpm<60||bpm>140||!Number.isFinite(loopStartSec)||loopStartSec<0)fail('Invalid tempo or loop start');
 if(!Array.isArray(pads)||![4,6].includes(pads.length)||new Set(pads).size!==pads.length||!pads.every(n=>Number.isInteger(n)&&n>=36&&n<=96))fail('Provide 4 or 6 unique authored MIDI pad pitches');
 if(!Number.isInteger(starts)||starts<3||starts>4||!Number.isInteger(phraseLength)||phraseLength<6||phraseLength>8||phraseLength-starts+1<3||phraseLength-starts+1>5)fail('Invalid round progression');
 if(!Number.isFinite(minConfidence)||minConfidence<0||minConfidence>1||!Array.isArray(leadNotes))fail('Invalid leadNotes or confidence');
 const notes=leadNotes.slice().sort((a,b)=>a.onsetBeat-b.onsetBeat);
 // Input onsets relative to the selected eight-beat backing loop, not full-song seconds.
 const candidates=[];
 for(let i=0;i<=notes.length-phraseLength;i++){
   const segment=notes.slice(i,i+phraseLength);let prev=-1,end=0;
   if(!segment.every(n=>{if(!n||!pads.includes(n.midi)||!Number.isFinite(n.confidence)||n.confidence<minConfidence||n.confidence>1||!Number.isFinite(n.onsetBeat)||!Number.isFinite(n.durationBeat)||n.onsetBeat<0||n.onsetBeat<=prev||n.onsetBeat<end-1e-6||n.durationBeat<=0||n.onsetBeat+n.durationBeat>8+1e-6)return false;prev=n.onsetBeat;end=prev+n.durationBeat;return true}))continue;
   candidates.push({segment,confidence:segment.reduce((s,n)=>s+n.confidence,0)/phraseLength,i});
 }
 candidates.sort((a,b)=>b.confidence-a.confidence||a.i-b.i);
 if(!candidates.length)fail('No valid contiguous phrase. Adjust segment, pad set or analysis; never silently quantize pitches.');
 const picked=candidates[0].segment;
 return {gameId:'melody_echo',schemaVersion:1,scoreModelVersion:'first_attempt_v1',songId,segmentId,title,bpm,beatsPerBar:4,loopStartSec,loopLengthBeats:8,pads:pads.slice(),notes:picked.map(n=>({pad:pads.indexOf(n.midi),onsetBeat:n.onsetBeat,durationBeat:n.durationBeat})),roundLengths:Array.from({length:phraseLength-starts+1},(_,i)=>starts+i)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{if(process.argv.length!==4)throw Error('Usage: node generate-chart.mjs analysis.json chart.json');const input=JSON.parse(readFileSync(process.argv[2],'utf8'));writeFileSync(process.argv[3],JSON.stringify(generateChart(input),null,2)+'\n')}catch(e){console.error(e.message);process.exitCode=1}}
