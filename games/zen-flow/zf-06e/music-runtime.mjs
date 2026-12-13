// All layers advance from the same sample clock, including those muted at launch.
export function startStems(context, clips, output, anchor, { loop = true, offset = 0, allAudible = false } = {}) {
  const layers = clips.map((clip, index) => {
    const gain = context.createGain();
    gain.gain.value = allAudible ? 0 : index === 0 ? 1 : 0;
    if (allAudible) {
      gain.gain.setValueAtTime(0, anchor);
      gain.gain.linearRampToValueAtTime(1, anchor + .012);
    }
    gain.connect(output);
    const source = context.createBufferSource();
    source.buffer = clip;
    source.loop = loop;
    source.loopEnd = clip.duration;
    source.connect(gain);
    return { gain, source };
  });
  for (const { source } of layers) source.start(anchor, offset);
  return layers;
}
