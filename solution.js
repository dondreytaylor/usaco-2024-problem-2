// We use Node's built-in "fs" module so we can read all input from standard input.
// In competitive programming, the input is usually provided through stdin.
const fs = require("fs");

// Read the entire input as a single string.
// The argument 0 means "read from standard input".
// "utf8" means we want the input as normal text.
const rawInput = fs.readFileSync(0, "utf8").trim();

// If the input is empty, there is nothing to solve.
// This guard is not strictly required for USACO, but it makes the file safer.
if (rawInput.length === 0) {
  process.exit(0);
}

// Split the input by any whitespace (spaces, tabs, newlines).
// This gives us an array of tokens we can read one by one.
const tokens = rawInput.split(/\s+/);

// We keep an index pointer so we can consume the tokens in order.
let pointer = 0;

// Read N = number of cows.
const N = Number(tokens[pointer++]);

// Read M = number of minutes.
const M = Number(tokens[pointer++]);

// Read the direction string, made of only 'L' and 'R'.
const s = tokens[pointer++];

// Read the capacities of the cows.
// We store them in an array called "a".
const a = new Array(N);
for (let i = 0; i < N; i++) {
  a[i] = Number(tokens[pointer++]);
}

// We will store the total initial milk in a BigInt.
// Why BigInt?
// Because each capacity can be up to 1e9 and there can be 2e5 cows,
// so the total can be as large as about 2e14, which is beyond the safe range
// for some integer operations in JavaScript if we are not careful.
let totalMilk = 0n;
for (let i = 0; i < N; i++) {
  totalMilk += BigInt(a[i]);
}

// Special case:
// If every cow points in the same direction, then milk is perfectly preserved.
// Why?
// Because every cow sends out 1 liter and receives exactly 1 liter each minute.
// So nobody overflows and nobody runs out due to the circular movement.
let hasL = false;
let hasR = false;
for (let i = 0; i < N; i++) {
  if (s[i] === "L") hasL = true;
  if (s[i] === "R") hasR = true;
}

if (!hasL || !hasR) {
  console.log(totalMilk.toString());
  process.exit(0);
}

// -----------------------------
// Step 1: Break the circular string into maximal runs.
// -----------------------------
// Example:
//   s = "RRRLLRR"
// runs are:
//   "RRR", "LL", "RR"
//
// For each run, we want to know:
// - the character of the run ('L' or 'R')
// - the total capacity sum inside that run
// - the first cow's capacity in that run
// - the last cow's capacity in that run
//
// These values are enough to calculate the milk loss around each RL boundary.

// Because the cows are in a circle, we need a good place to start scanning.
// We choose an index where the character differs from the previous character.
// That guarantees we start at a run boundary.
let start = 0;
while (start < N && s[start] === s[(start - 1 + N) % N]) {
  start++;
}

// If we somehow did not find a boundary, then all characters are identical.
// We already handled that case above, but this check keeps the code robust.
if (start === N) {
  console.log(totalMilk.toString());
  process.exit(0);
}

// Arrays to describe all runs.
const runChars = [];       // 'L' or 'R' for each run
const runSums = [];        // sum of capacities in the run
const runFirstCaps = [];   // first cow capacity in the run
const runLastCaps = [];    // last cow capacity in the run

// We will walk exactly N positions around the circle, starting from "start".
let processed = 0;
let index = start;

while (processed < N) {
  // The current run character.
  const currentChar = s[index];

  // Sum of capacities in this run.
  let currentRunSum = 0n;

  // We will also track the first and last capacity in the run.
  let firstCap = null;
  let lastCap = null;

  // Consume the whole run.
  while (true) {
    const cap = a[index];

    // The first time we visit a cow in this run, that capacity is the first one.
    if (firstCap === null) {
      firstCap = cap;
    }

    // Every visited capacity becomes the current last capacity.
    // When the loop finishes, this will be the true last capacity of the run.
    lastCap = cap;

    // Add this cow's capacity into the run sum.
    currentRunSum += BigInt(cap);

    // Move forward one cow around the circle.
    index = (index + 1) % N;
    processed++;

    // Stop if we have processed all N cows.
    if (processed === N) {
      break;
    }

    // Stop if the next cow belongs to a different run.
    if (s[index] !== currentChar) {
      break;
    }
  }

  // Store the completed run information.
  runChars.push(currentChar);
  runSums.push(currentRunSum);
  runFirstCaps.push(firstCap);
  runLastCaps.push(lastCap);
}

// -----------------------------
// Step 2: Compute total milk lost.
// -----------------------------
// For every run i, look at the next run.
// If run i is 'R' and run i+1 is 'L', then there is an RL boundary.
//
// At that boundary:
// - the last cow of the R run is part of the forever-stable pair
// - the first cow of the L run is part of the forever-stable pair
// - all earlier cows in the R run eventually spill into that last R cow
// - all later cows in the L run eventually spill into that first L cow
//
// So the two spill sources are:
//   R-side source = sum of R run except its last cow
//   L-side source = sum of L run except its first cow
//
// Since only 1 liter can spill per minute from one side,
// the spilled milk from one side after M minutes is min(M, sourceSum).
let totalLoss = 0n;
const runCount = runChars.length;

for (let i = 0; i < runCount; i++) {
  const next = (i + 1) % runCount;

  // We only care about R followed by L.
  if (runChars[i] === "R" && runChars[next] === "L") {
    // Milk on the left side of the boundary:
    // everything in the R run except the last R.
    const leftSource = runSums[i] - BigInt(runLastCaps[i]);

    // Milk on the right side of the boundary:
    // everything in the L run except the first L.
    const rightSource = runSums[next] - BigInt(runFirstCaps[next]);

    // Spill from each side is capped by M minutes.
    const leftLost = leftSource < BigInt(M) ? leftSource : BigInt(M);
    const rightLost = rightSource < BigInt(M) ? rightSource : BigInt(M);

    totalLoss += leftLost + rightLost;
  }
}

// Final answer = initial milk - spilled milk.
const answer = totalMilk - totalLoss;

// Print the answer.
console.log(answer.toString());
