import manifest from './artwork-corrections-20261206-manifest.json';

export const chapter3ArtworkCorrections = manifest.assets;
export const chapter3CorrectionSlots = [2, 3, 4];

/** Replace only the five requested figures, retaining all other media and data. */
export function chapter3ArtworkCorrectionUpdates(original: any, requested = chapter3ArtworkCorrections): Record<string, string> {
  const num = (v: any) => typeof v === 'number' ? v : v?.low;
  const assets = requested.filter(a => a.lesson === num(original.lessonNumber));
  if (original.course !== 'conversational-skills' || num(original.level) !== 3 || num(original.chapter) !== 3 || !assets.length) throw Error('Unexpected correction slot');
  if (assets.some(a => a.title !== original.lessonName)) throw Error('Lesson title changed');
  const parsed: Record<string, any> = {}, updates: Record<string, string> = {};
  const read = (key: string) => parsed[key] ??= typeof original[key] === 'string' ? JSON.parse(original[key]) : structuredClone(original[key]);
  const replace = (object: any, key: string, asset: typeof assets[number]) => {
    if (object[key] !== asset.previousUrl && object[key] !== asset.url) throw Error(`Artwork changed since review: ${asset.lesson} ${asset.key}`);
    object[key] = asset.url;
  };
  for (const asset of assets) {
    if (asset.key.startsWith('vocabulary-')) {
      const steps = read('learnData')?.steps?.filter((s: any) => s.stepType === 'vocabulary');
      if (steps?.length !== 1 || steps[0].vocabularyItems?.length !== 6) throw Error('Expected one six-item vocabulary step');
      const items = steps[0].vocabularyItems.filter((v: any) => v.highlightedWord === asset.label && v.englishText === asset.sentence);
      if (items.length !== 1) throw Error('Vocabulary changed since review');
      replace(items[0], 'image', asset);
    } else if (asset.key === 'introduce') {
      replace(read('introductionData'), 'introImage', asset);
      if (original.backgroundImage === asset.previousUrl) updates.backgroundImage = asset.url;
    } else if (asset.key === 'apply') {
      replace(read('applyData'), 'situationImage', asset);
    } else throw Error('Unsupported correction target');
  }
  for (const [key, value] of Object.entries(parsed)) {
    const serialized = JSON.stringify(value);
    if (serialized !== original[key]) updates[key] = serialized;
  }
  return updates;
}
