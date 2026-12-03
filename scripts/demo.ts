import { SAMPLES } from '../src/engine/samples';
import { triageDocument } from '../src/engine/triage';

for (const sample of SAMPLES) {
  const result = triageDocument({
    summary: sample.summary,
    description: sample.description,
    comments: sample.comments,
    source: 'fictional-preview',
    sourceLabel: sample.title,
  });
  console.log(`\n${sample.id}`);
  console.log(`  ${result.callLabel} · ${result.className ?? 'no class'} · ${result.exposureLabel}`);
  console.log(`  ${result.summaryLine}`);
  console.log(`  missing: ${result.missing.join(', ') || 'none'}`);
  console.log(`  signals: ${result.scores.map((score) => `${score.name} ${score.points}`).join(', ') || 'none'}`);
}
