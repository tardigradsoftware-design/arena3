// Reads remotion-chat/src/Root.jsx + story JSONs (no browser/bundling needed) and emits
// a GitHub Actions matrix for MP4s that are missing or older than their story/master.wav.
import {execFileSync} from 'node:child_process';
import {appendFileSync, existsSync, readFileSync} from 'node:fs';

const force = process.argv.includes('--force');
const rootSrc = readFileSync('remotion-chat/src/Root.jsx', 'utf8');

const varToJson = new Map();
for (const m of rootSrc.matchAll(/import\s+(\w+)\s+from\s+'\.\/([\w-]+-story\.json)'/g)) {
  varToJson.set(m[1], m[2]);
}

const entries = [];
for (const m of rootSrc.matchAll(/<Composition\s+id="([^"]+)"[\s\S]*?storyData:\s*(\w+)[\s\S]*?\/>/g)) {
  const [, compId, varName] = m;
  const jsonName = varToJson.get(varName);
  if (!jsonName) continue;
  const story = JSON.parse(readFileSync(`remotion-chat/src/${jsonName}`, 'utf8'));
  if (!story.audioDir) continue; // skip legacy non-Reels stories
  const slug = story.audioDir.split('/').filter(Boolean).pop();
  entries.push({key: slug, comp: compId, out: story.outFile || `${slug}.mp4`, jsonName});
}

function lastCommitTs(paths) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%ct', '--', ...paths], {encoding: 'utf8'}).trim();
    return out ? Number(out) : 0;
  } catch {
    return 0;
  }
}

const include = [];
for (const e of entries) {
  const videoPath = `public/videos/${e.out}`;
  const videoTs = existsSync(videoPath) ? lastCommitTs([videoPath]) : 0;
  const sourcePaths = [`public/audio/${e.key}/master.wav`, `remotion-chat/src/${e.jsonName}`];
  const sourceTs = lastCommitTs(sourcePaths);
  const dirty = sourcePaths.some(p => {
    try { return execFileSync('git', ['status', '--porcelain', '--', p], {encoding: 'utf8'}).trim().length > 0; } catch { return false; }
  });
  if (force || videoTs === 0 || sourceTs >= videoTs || dirty) {
    include.push({key: e.key, comp: e.comp, out: e.out});
  }
}

const result = {include};
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${JSON.stringify(result)}\nhas_jobs=${include.length > 0}\n`);
}
console.log(JSON.stringify({has_jobs: include.length > 0, ...result}, null, 2));
