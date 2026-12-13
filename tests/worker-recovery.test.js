// Minimal test harness for blockcraft worker-failure recovery logic
// Tests the chunk state machine transitions without requiring a browser

// Simulate the chunk state from blockcraft.html
class Chunk {
  constructor(cx, cz) {
    this.cx = cx;
    this.cz = cz;
    this.state = 'pending'; // pending -> ready
    this.dirty = false;
    this.inFlight = false;
    this.genRequested = false;
    this.priority = 9;
  }
}

// Simulate disableWorkers() from the PR
function simulateDisableWorkers(chunks) {
  for (const ch of chunks.values()) {
    if (ch.state === 'pending') ch.genRequested = false;
    if (ch.state === 'ready' && ch.inFlight) {
      ch.inFlight = false;
      ch.dirty = true;
    }
  }
}

// Simulate the main-thread fallback in postJob()
function simulatePostJobFallback(msg, core) {
  // This is what happens when useWorkers=false
  if (msg.type === 'gen') {
    const r = core.generateChunk(msg.cx, msg.cz);
    return { type: 'gen', cx: msg.cx, cz: msg.cz, blocks: r.blocks, heights: r.heights, biomes: r.biomes };
  } else {
    const r = core.lightAndMesh(msg.neigh);
    return { type: 'mesh', cx: msg.cx, cz: msg.cz, version: msg.version, light: r.light, opaque: r.opaque, water: r.water };
  }
}

// Test cases
function runTests() {
  console.log('Running blockcraft worker-failure recovery tests...\n');
  
  let passed = 0;
  let failed = 0;
  
  function test(name, fn) {
    try {
      fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (e) {
      console.log(`✗ ${name}`);
      console.log(`  Error: ${e.message}`);
      failed++;
    }
  }
  
  // Test 1: Pending chunks get genRequested reset
  test('Pending chunks are re-queued after worker failure', () => {
    const chunks = new Map();
    const ch1 = new Chunk(0, 0);
    const ch2 = new Chunk(1, 0);
    ch1.genRequested = true; // Was dispatched to a worker
    ch2.genRequested = true;
    chunks.set('0,0', ch1);
    chunks.set('1,0', ch2);
    
    simulateDisableWorkers(chunks);
    
    if (ch1.genRequested !== false) throw new Error('ch1.genRequested should be false');
    if (ch2.genRequested !== false) throw new Error('ch2.genRequested should be false');
  });
  
  // Test 2: Ready+inFlight chunks get dirty=true, inFlight=false
  test('In-flight meshed chunks are marked for rebuild', () => {
    const chunks = new Map();
    const ch = new Chunk(0, 0);
    ch.state = 'ready';
    ch.inFlight = true;
    ch.dirty = false;
    chunks.set('0,0', ch);
    
    simulateDisableWorkers(chunks);
    
    if (ch.inFlight !== false) throw new Error('inFlight should be false');
    if (ch.dirty !== true) throw new Error('dirty should be true');
  });
  
  // Test 3: Ready chunks that are NOT inFlight are untouched
  test('Ready chunks not in flight are unaffected', () => {
    const chunks = new Map();
    const ch = new Chunk(0, 0);
    ch.state = 'ready';
    ch.inFlight = false;
    ch.dirty = false;
    chunks.set('0,0', ch);
    
    simulateDisableWorkers(chunks);
    
    if (ch.inFlight !== false) throw new Error('inFlight should stay false');
    if (ch.dirty !== false) throw new Error('dirty should stay false');
  });
  
  // Test 4: Pending chunks that are NOT genRequested are untouched
  test('Pending chunks not requested are unaffected', () => {
    const chunks = new Map();
    const ch = new Chunk(0, 0);
    ch.state = 'pending';
    ch.genRequested = false;
    chunks.set('0,0', ch);
    
    simulateDisableWorkers(chunks);
    
    if (ch.genRequested !== false) throw new Error('genRequested should stay false');
  });
  
  // Test 5: Mixed state - some pending, some ready+inFlight, some ready
  test('Mixed chunk states are handled correctly', () => {
    const chunks = new Map();
    
    const ch1 = new Chunk(0, 0); // pending, genRequested
    ch1.genRequested = true;
    
    const ch2 = new Chunk(1, 0); // ready, inFlight
    ch2.state = 'ready';
    ch2.inFlight = true;
    ch2.dirty = false;
    
    const ch3 = new Chunk(2, 0); // ready, not inFlight
    ch3.state = 'ready';
    ch3.inFlight = false;
    ch3.dirty = false;
    
    chunks.set('0,0', ch1);
    chunks.set('1,0', ch2);
    chunks.set('2,0', ch3);
    
    simulateDisableWorkers(chunks);
    
    if (ch1.genRequested !== false) throw new Error('ch1 should be re-queued');
    if (ch2.inFlight !== false || ch2.dirty !== true) throw new Error('ch2 should be marked for rebuild');
    if (ch3.inFlight !== false || ch3.dirty !== false) throw new Error('ch3 should be unaffected');
  });
  
  console.log(`\n${passed} passed, ${failed} failed`);
  return failed === 0;
}

// Run if executed directly
if (require.main === module) {
  const success = runTests();
  process.exit(success ? 0 : 1);
}

module.exports = { runTests, Chunk, simulateDisableWorkers };