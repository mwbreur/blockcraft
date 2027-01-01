// Save-format tests: extract the pure BlockCraftSave block from
// blockcraft.html and exercise exactly the code the game ships
// (no browser, no copy of the logic to drift out of sync).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'blockcraft.html'), 'utf8');
const start = html.indexOf('// === BlockCraftSave:start ===');
const end = html.indexOf('// === BlockCraftSave:end ===');
if (start < 0 || end < 0 || end <= start) {
  console.error('✗ BlockCraftSave markers not found in blockcraft.html');
  process.exit(1);
}
const code = html.slice(start, end);
const BlockCraftSave = vm.runInNewContext(code + '\n;BlockCraftSave;', {});

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); passed++; }
  catch (e) { console.log(`✗ ${name}\n  Error: ${e.message}`); failed++; }
}
function eq(actual, expected, what) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${what}: expected ${b}, got ${a}`);
}

function sampleState() {
  const inventory = new Array(36).fill(null);
  inventory[0] = { id: 10, count: 64 };            // planks
  inventory[1] = { id: 110, count: 1, dur: 37 };   // wooden pickaxe, worn
  inventory[35] = { id: 130, count: 3 };           // raw beef
  return {
    seed: 123456789,
    savedAt: '2027-01-01T12:00:00.000Z',
    edits: {
      '0,0': [['1,64,2', 10], ['3,63,2', 0]],     // placed planks, mined block
      '-2,3': [['-30,70,50', 14]],                // torch in a negative chunk
    },
    player: { pos: [10.5, 65, -3.25], spawn: [0.5, 64, 0.5], yaw: 1.25, pitch: -0.5, health: 17 },
    inventory,
    selectedSlot: 4,
    time: 0.62,
    day: 3,
  };
}

console.log('Running blockcraft save-format tests...\n');

test('serialise/restore round-trip preserves edits, inventory and player', () => {
  const parsed = BlockCraftSave.parseSave(BlockCraftSave.serializeSave(sampleState()));
  if (!parsed.ok) throw new Error('parse failed: ' + parsed.reason);
  const s = parsed.save;
  eq(s.saveVersion, 1, 'saveVersion');
  eq(s.seed, 123456789, 'seed');
  eq(s.edits, sampleState().edits, 'edits');
  eq(s.player.pos, [10.5, 65, -3.25], 'player.pos');
  eq(s.player.spawn, [0.5, 64, 0.5], 'player.spawn');
  eq(s.player.health, 17, 'player.health');
  eq(s.inventory[0], { id: 10, count: 64 }, 'inventory[0]');
  eq(s.inventory[1], { id: 110, count: 1, dur: 37 }, 'inventory[1] (tool durability)');
  eq(s.inventory[35], { id: 130, count: 3 }, 'inventory[35]');
  eq(s.inventory[2], null, 'inventory[2] empty');
  eq(s.selectedSlot, 4, 'selectedSlot');
  eq(s.time, 0.62, 'time');
  eq(s.day, 3, 'day');
});

test('no save is reported, not an error', () => {
  eq(BlockCraftSave.parseSave(null), { ok: false, reason: 'no-save' }, 'null');
  eq(BlockCraftSave.parseSave(''), { ok: false, reason: 'no-save' }, 'empty');
});

test('corrupt JSON falls back instead of throwing', () => {
  eq(BlockCraftSave.parseSave('{not json').reason, 'corrupt', 'garbage');
  eq(BlockCraftSave.parseSave('"a string"').reason, 'corrupt', 'wrong type');
  eq(BlockCraftSave.parseSave('{"saveVersion":1}').reason, 'corrupt', 'missing fields');
});

test('outdated save version is rejected with its own reason', () => {
  const raw = JSON.parse(BlockCraftSave.serializeSave(sampleState()));
  raw.saveVersion = 999;
  eq(BlockCraftSave.parseSave(JSON.stringify(raw)).reason, 'unsupported-version', 'future version');
  delete raw.saveVersion;
  eq(BlockCraftSave.parseSave(JSON.stringify(raw)).reason, 'unsupported-version', 'missing version');
});

test('invalid edit entries are dropped, valid ones kept', () => {
  const raw = JSON.parse(BlockCraftSave.serializeSave(sampleState()));
  raw.edits['0,0'].push(['99,64,2', 10]);    // x outside chunk 0
  raw.edits['0,0'].push(['1,999,2', 10]);    // y above world height
  raw.edits['0,0'].push(['1,64,2', 999]);    // unknown block id
  raw.edits['0,0'].push(['garbage', 10]);    // malformed coordinate
  raw.edits['not-a-chunk'] = [['1,2,3', 10]];
  const parsed = BlockCraftSave.parseSave(JSON.stringify(raw));
  if (!parsed.ok) throw new Error('parse failed: ' + parsed.reason);
  eq(parsed.save.edits, sampleState().edits, 'only the original valid edits survive');
});

test('invalid inventory stacks are dropped, valid ones kept', () => {
  const raw = JSON.parse(BlockCraftSave.serializeSave(sampleState()));
  raw.inventory[2] = { id: -5, count: 10 };
  raw.inventory[3] = { id: 10, count: 0 };
  raw.inventory[4] = { id: 10, count: 9999 };
  raw.inventory[5] = 'planks please';
  const parsed = BlockCraftSave.parseSave(JSON.stringify(raw));
  if (!parsed.ok) throw new Error('parse failed: ' + parsed.reason);
  eq(parsed.save.inventory.slice(2, 6), [null, null, null, null], 'bad stacks dropped');
  eq(parsed.save.inventory[0], { id: 10, count: 64 }, 'good stack kept');
});

test('out-of-range player values are clamped, not trusted', () => {
  const raw = JSON.parse(BlockCraftSave.serializeSave(sampleState()));
  raw.player.health = 0;              // died just before saving
  raw.player.pitch = 99;
  raw.selectedSlot = 42;
  raw.time = 2.25;
  const parsed = BlockCraftSave.parseSave(JSON.stringify(raw));
  if (!parsed.ok) throw new Error('parse failed: ' + parsed.reason);
  eq(parsed.save.player.health, 1, 'health clamped to alive');
  if (!(parsed.save.player.pitch < Math.PI / 2)) throw new Error('pitch not clamped');
  eq(parsed.save.selectedSlot, 8, 'selectedSlot clamped');
  eq(parsed.save.time, 0.25, 'time wrapped into [0,1)');
});

test('structurally wrong player position rejects the save', () => {
  const raw = JSON.parse(BlockCraftSave.serializeSave(sampleState()));
  raw.player.pos = ['x', null, {}];
  eq(BlockCraftSave.parseSave(JSON.stringify(raw)).reason, 'corrupt', 'bad pos');
  raw.player.pos = [0, 5000, 0];
  eq(BlockCraftSave.parseSave(JSON.stringify(raw)).reason, 'corrupt', 'pos above world');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
