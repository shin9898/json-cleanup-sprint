// JSON cleanup: read a JSON array of objects from stdin, keep the first
// record for each id, sort the survivors by ascending numeric id and write
// the resulting JSON array to stdout with every field preserved.
const { readFileSync } = require('node:fs');

const records = JSON.parse(readFileSync(0, 'utf8'));

// One pass: a Map keyed by id remembers only the first record seen per id.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Numeric comparison, so -5 < 2 < 10. Ids are safe integers, so the
// difference always has the right sign.
const result = [...firstById.values()].sort((a, b) => a.id - b.id);

process.stdout.write(JSON.stringify(result));
