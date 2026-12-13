(function (root, factory) {
 'use strict';
 if (typeof module === 'object' && module.exports) module.exports = factory();
 else root.PocketOrbit = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
 'use strict';
 const RATE=16000, LENGTH=64000, PITCH=[69,74,72,76,72,69,74];
 function pcm(input){
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(bytes.length!==44+LENGTH*2||d.getUint32(0)!==0x52494646||d.getUint32(8)!==0x57415645||
     d.getUint32(12)!==0x666d7420||d.getUint32(16,true)!==16||d.getUint16(20,true)!==1||
     d.getUint16(22,true)!==1||d.getUint32(24,true)!==RATE||d.getUint16(34,true)!==16||
     d.getUint32(36)!==0x64617461||d.getUint32(40,true)!==LENGTH*2)throw Error('Invalid Pocket Orbit audio');
  const out=new Float32Array(LENGTH);
  for(let i=0;i<LENGTH;i++)out[i]=d.getInt16(44+i*2,true)/32768;
  return out;
 }
 function decode(full, bed){
  const f=pcm(full), b=pcm(bed);
  for(let i=0;i<f.length;i++)f[i]-=b[i];
  return {rate:RATE,bed:b,lead:f};
 }
 // Keep Lab modes, difficulty, and odd-singer selection. Only the phrase source changes.
 function rounds(E,seed,mode,level){
  const offsets=[0,1,2,3,4], r=E.rng((seed^0x19c908b5)>>>0);
  for(let i=4;i>0;i--){const j=Math.floor(r()*(i+1));[offsets[i],offsets[j]]=[offsets[j],offsets[i]]}
  return E.session(seed,mode,level).map((q,i)=>({...q,offset:offsets[i],notes:PITCH.slice(offsets[i],offsets[i]+3)}));
 }
 function fixedEnvelopePitch(raw,rate,midi,cents){
  // Narrow, pitch-synchronous phase read for the verified monophonic fixture.
  // Fixed output length; blend neighbouring cycles instead of truncating a resampled tail.
  const n=raw.length,period=rate/(440*2**((midi-69)/12)),ratio=2**(cents/1200),out=new Float32Array(n),ref=new Float32Array(n);
  const sample=t=>{const j=Math.floor(t),f=t-j;return (raw[j]||0)*(1-f)+(raw[j+1]||0)*f};
  for(let i=0;i<n;i++){
   const fade=Math.max(0,Math.min(1,i/(rate*.005),(n-i)/(rate*.012)));
   ref[i]=raw[i]*fade;
   const delta=i*(ratio-1),wrap=delta-Math.floor(delta/period)*period,w=wrap/period,a=i+wrap,b=a-period;
   const x=a>n-1?sample(b):b<0?sample(a):sample(a)*(1-w)+sample(b)*w;
   out[i]=x*fade;
  }
  if(!cents)return ref;
  // Match the reference local energy envelope and overall RMS, without altering cue duration.
  const p=new Float64Array(n+1),q=new Float64Array(n+1),radius=Math.max(1,Math.round(rate*.008));
  for(let i=0;i<n;i++){p[i+1]=p[i]+ref[i]*ref[i];q[i+1]=q[i]+out[i]*out[i]}
  for(let i=0;i<n;i++){const a=Math.max(0,i-radius),b=Math.min(n,i+radius+1),target=p[b]-p[a],actual=q[b]-q[a];out[i]*=actual>1e-12?Math.min(4,Math.sqrt(target/actual)):0}
  let a=0,b=0;for(let i=0;i<n;i++){a+=ref[i]*ref[i];b+=out[i]*out[i]}
  if(b>1e-12){const gain=Math.sqrt(a/b);for(let i=0;i<n;i++)out[i]*=gain}
  return out;
 }

 function render(E,p,q,a){
  const {rate,bed,lead}=a, out=new Float32Array(Math.ceil(p.duration*rate));
  for(const slot of p.slots){
   const start=Math.round(slot.start*rate), len=Math.round(E.SLOT*rate);
   for(let i=0;i<len;i++)out[start+i]+=bed[i]*Math.min(1,i/(rate*.005),(len-i)/(rate*.005));
  }
  for(const ev of p.events.filter(e=>e.kind==='voice')){
   const start=Math.round(ev.time*rate), from=Math.round((q.offset+ev.syllable)*E.BEAT*rate);
   const clip=fixedEnvelopePitch(lead.slice(from,from+Math.round(.28*rate)),rate,ev.midi,ev.cents);
   for(let i=0;i<clip.length&&start+i<out.length;i++)if(start+i>=0)out[start+i]+=clip[i];
  }
  for(let i=0;i<out.length;i++)out[i]*=.8;
  return out;
 }
 return {decode,rounds,render};
});
