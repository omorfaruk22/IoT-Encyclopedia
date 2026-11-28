import {
  SENSOR_SEEDS,
  CATEGORY_SEEDS,
  MANUFACTURER_SEEDS,
  BOARD_SEEDS,
  COMMUNICATION_SEEDS,
  PROJECT_SEEDS,
  TUTORIAL_SEEDS,
} from "../src/content";

const set = (list: { slug: string }[]) => new Set(list.map((x) => x.slug));
const sensorSet = set(SENSOR_SEEDS as never);
const catSet = set(CATEGORY_SEEDS as never);
const manSet = set(MANUFACTURER_SEEDS as never);
const boardSet = set(BOARD_SEEDS as never);

/**
 * Only fields that are *linked* in the UI must be slugs. Human-readable lists such as
 * `sensor.compatibleBoards` ("Arduino UNO (3.3 V logic)") and `module.compatibleBoards`
 * are rendered as plain badges, so they are intentionally not checked here.
 */
const bad: string[] = [];
for (const s of SENSOR_SEEDS as never[]) {
  for (const r of [...(s.alternatives ?? []), ...(s.relatedSensors ?? [])]) if (!sensorSet.has(r)) bad.push(`sensor ${s.slug} → sensor ${r}`);
  if (!catSet.has(s.categorySlug)) bad.push(`sensor ${s.slug} → category ${s.categorySlug}`);
  if (!manSet.has(s.manufacturerSlug)) bad.push(`sensor ${s.slug} → manufacturer ${s.manufacturerSlug}`);
}
for (const b of BOARD_SEEDS as never[]) {
  if (!manSet.has(b.manufacturerSlug)) bad.push(`board ${b.slug} → manufacturer ${b.manufacturerSlug}`);
  for (const c of b.compatibleCategories ?? []) if (!catSet.has(c)) bad.push(`board ${b.slug} → category ${c}`);
}
for (const m of COMMUNICATION_SEEDS as never[]) {
  if (!manSet.has(m.manufacturerSlug)) bad.push(`module ${m.slug} → manufacturer ${m.manufacturerSlug}`);
}
for (const p of PROJECT_SEEDS as never[]) {
  for (const x of p.sensorSlugs ?? []) if (!sensorSet.has(x)) bad.push(`project ${p.slug} → sensor ${x}`);
  for (const x of p.boardSlugs ?? []) if (!boardSet.has(x)) bad.push(`project ${p.slug} → board ${x}`);
}
for (const t of TUTORIAL_SEEDS as never[]) {
  for (const x of t.sensorSlugs ?? []) if (!sensorSet.has(x)) bad.push(`tutorial ${t.slug} → sensor ${x}`);
}

if (bad.length) {
  console.error(`${bad.length} unresolved cross-links:\n${bad.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`All cross-links resolve (${SENSOR_SEEDS.length} sensors, ${BOARD_SEEDS.length} boards, ${COMMUNICATION_SEEDS.length} modules).`);
}
