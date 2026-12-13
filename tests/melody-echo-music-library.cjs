const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), crypto=require('node:crypto');
const dir='games/melody-echo/v0.3-music-library/';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
test('both authentic verified eight-beat backing excerpts and corrected charts are bound to the public entry',()=>{
 const catalog=JSON.parse(fs.readFileSync(dir+'songs.json'));
 assert.deepEqual(catalog.map(a=>a.id),['kids-world','touch']);
 const h=fs.readFileSync(dir+'index.html','utf8');
 const c=h.match(/function validateChart\(c\)\{[\s\S]+?\n\}/)[0];
 const load=vm.runInNewContext('('+c+')');
 for(const a of catalog){
  load(a.chart);
  const b=fs.readFileSync(dir+a.id+'.wav');
  assert.equal(sha(b),a.id==='kids-world'?'ba8af03fa2dbb46da9267bec47b82cddcbe2ed2b4b8c403ec68f071324dfc49c':'b04c01ef37bab0590ab8222c5146180aabf0fb89e6050f4946a7a8e2131b7de8');
  assert.ok(Math.abs((b.length-44)/32000-480/a.chart.bpm)<.001);
  assert.deepEqual(a.chart.roundLengths,[3,4,5,6]);
 }
 assert.deepEqual(catalog[0].chart.notes.map(n=>n.pad),[0,1,2,2,3,2]);
 assert.deepEqual(catalog[1].chart.pads,[57,62,64,66]);
 assert.equal(catalog[0].cue,'captured');assert.equal(catalog[1].cue,'keys');
 assert.ok(fs.statSync(dir+'kids-world-cues.wav').size>44);
 assert.match(fs.readFileSync('index.html','utf8'),/href="games\/melody-echo\/v0\.3-music-library\/"/);
 assert.doesNotMatch(h, /vercel\.app|ml03-private|protection-bypass/);
});
