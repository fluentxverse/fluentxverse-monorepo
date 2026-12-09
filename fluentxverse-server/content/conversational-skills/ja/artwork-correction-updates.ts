export interface ApprovedFigureCorrection {
  lesson: number; title: string; key: string; kind: string; label: string;
  sentence: string; url: string; previousUrl: string;
}

/** Apply only explicitly reviewed image substitutions to the current saved lesson. */
export function artworkCorrectionUpdates(original: any, scope: {level: number; chapter: number}, requested: ApprovedFigureCorrection[]): Record<string, string> {
  const num = (v: any) => typeof v === 'number' ? v : v?.low;
  const n = num(original.lessonNumber), assets = requested.filter(a => a.lesson === n);
  if (original.course !== 'conversational-skills' || num(original.level) !== scope.level || num(original.chapter) !== scope.chapter || ![1,2,3,4,6,7,8,9].includes(n) || !assets.length) throw Error('Unexpected correction slot');
  if (assets.some(a => a.title !== original.lessonName)) throw Error('Lesson title changed');
  if (new Set(assets.map(a => a.key)).size !== assets.length) throw Error('Duplicate correction target');
  const parsed: Record<string, any> = {}, updates: Record<string, string> = {};
  const read = (key: string) => {
    if (!original[key]) throw Error(`Missing ${key}`);
    return parsed[key] ??= typeof original[key] === 'string' ? JSON.parse(original[key]) : structuredClone(original[key]);
  };
  const replace = (object: any, key: string, asset: ApprovedFigureCorrection) => {
    if (object[key] !== asset.previousUrl && object[key] !== asset.url) throw Error(`Artwork changed since review: ${n} ${asset.key}`);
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
    } else if (asset.key === 'challenge1') {
      const mission = read('missionData');
      replace(mission, 'image', asset);
      if (mission.missionType === 'reading' || original.skill === 'reading') {
        if (!Array.isArray(mission.readingPassage?.blocks)) throw Error('Reading passage missing');
        for (const block of mission.readingPassage.blocks) {
          if (block.type === 'images' && Array.isArray(block.images)) block.images = block.images.map((url: string) => url === asset.previousUrl ? asset.url : url);
        }
        if (!mission.readingPassage.blocks.some((b: any) => b.type === 'images' && b.images?.includes(asset.url))) throw Error('Reading artwork changed since review');
      }
    } else throw Error('Unsupported correction target');
  }
  for (const [key, value] of Object.entries(parsed)) {
    const serialized = JSON.stringify(value);
    if (serialized !== original[key]) updates[key] = serialized;
  }
  return updates;
}
