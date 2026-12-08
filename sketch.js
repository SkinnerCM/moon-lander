let landerX, landerY;
let velX, velY;
let fuel;
let thrustUp = false;
let thrustLeft = false;
let thrustRight = false;
let landed = false;
let crashed = false;
let stars = [];
let clouds = [];
let thrusterNoise;
let terrain = [];
let score = null;
let scoreDetail = null;
let phase = "menu";
let difficultyId = null;
let runFuel = 0;
let madeBoard = false;
let flightStartMs = 0;
let flightSeconds = 0;
let maxPastPad = 0;

let musicEl = null;
let musicStarted = false;
let musicMuted = false;
let inputBound = false;
let physicsCarryMs = 0;
let physicsLastMs = 0;

const heldKeys = new Set();
const touchThrust = { up: false, left: false, right: false };
const thrustPointers = { up: new Set(), left: new Set(), right: new Set() };
const touchControls = usesTouchControls();

const GRAVITY = 1.62;
const THRUST_ACCEL = 5;
const SCALE = 2;
const LANDER_WIDTH = 20;
const LANDER_HEIGHT = 30;
const LANDER_GEAR_PX = 5;
const FOOT_M = LANDER_GEAR_PX / SCALE;
const INITIAL_FUEL = 3500;
const SAFE_PAD_M = 5;
const TIME_BUDGET = 10000;
const TIME_PER_SEC = 40;
const FUEL_POINTS = 4000;
const SOFT_POINTS = 5000;
const SOFT_REF_MPS = 10;
const PAD_POINTS = 4000;
const OVERSHOOT_PER_M = 25;
const MUSIC_GAIN = 0.75;
const THRUSTER_GAIN = 0.20;
const TERRAIN_SPAN_M = 2200;
const MIN_FEATURE_GAP_M = 10;
const LANDING_CRATER_W = 100;
const SCORE_KEY = "moonlander-top-scores";
const DIFFICULTIES = {
  easy: { label: "Easy", speed: 8, fuelScale: 1.5, scoreScale: 1 },
  medium: { label: "Medium", speed: 5, fuelScale: 1.2, scoreScale: 1.5 },
  hard: { label: "Hard", speed: 2, fuelScale: 1, scoreScale: 2 }
};

function setup() {
  const canvas = createCanvas(1280, 480);
  canvas.parent("game");
  angleMode(RADIANS);
  pixelDensity(1);
  placeCraft();
  fuel = INITIAL_FUEL;
  terrain = placeTerrain(() => random());
  fitCanvas();
  refillStars();

  for (let i = 0; i < 20; i++) {
    const angle = random(TWO_PI);
    const r = random(0, 46);
    clouds.push({
      x: r * cos(angle),
      y: r * sin(angle) * 0.72,
      size: random(10, 22)
    });
  }

  initThrusterNoise();
  bindInput();
  refreshSetupPanel();
  tryStartMusic();
}

function placeCraft() {
  landerX = -1000;
  landerY = 100;
  velX = 0;
  velY = 0;
  landed = false;
  crashed = false;
  score = null;
  scoreDetail = null;
  thrustUp = false;
  thrustLeft = false;
  thrustRight = false;
  heldKeys.clear();
  clearTouchThrust();
  flightSeconds = 0;
  maxPastPad = 0;
  resetPhysicsClock();
}

function windowResized() {
  fitCanvas();
}

function fitCanvas() {
  const game = document.getElementById("game");
  if (!game) return;
  const w = Math.floor(game.clientWidth);
  const h = Math.floor(game.clientHeight);
  if (w < 200 || h < 160) return;
  if (Math.abs(w - width) <= 1 && Math.abs(h - height) <= 1) return;
  resizeCanvas(w, h);
  refillStars();
}

function refillStars() {
  const target = Math.max(40, Math.round((width * height) / 4800));
  if (stars.length > target) stars.length = target;
  while (stars.length < target) {
    stars.push({ x: random(width), y: random(height) });
  }
  for (let i = 0; i < stars.length; i++) {
    if (stars[i].x > width || stars[i].y > height) {
      stars[i].x = random(width);
      stars[i].y = random(height);
    }
  }
}

function draw() {
  fitCanvas();
  background(0);
  drawStars();
  drawEarth();
  updateInput();

  if (phase === "flying") stepPhysics();
  else resetPhysicsClock();

  if (thrusterNoise) {
    const thrusting = phase === "flying" &&
      (thrustUp || thrustLeft || thrustRight) && fuel > 0;
    thrusterNoise.amp(thrusting ? THRUSTER_GAIN : 0, 0.02);
  }

  push();
  translate(width / 2 - landerX * SCALE, height - 50);
  drawMoonSurface();
  drawLander();
  pop();

  drawCockpit();
  if (phase === "flying") checkLanding();
  if (phase !== "flying") drawScoreboard();
  refreshSetupPanel();
  refreshAgainButton();
}

function drawStars() {
  fill(255);
  noStroke();
  for (let star of stars) {
    ellipse(star.x, star.y, 1, 1);
  }
}

function drawEarth() {
  push();
  translate(width - 150, 150);

  noFill();
  for (let i = 14; i >= 1; i--) {
    stroke(120, 186, 255, 8 + (14 - i) * 4);
    strokeWeight(2);
    circle(0, 0, 100 + i * 3.2);
  }

  const ctx = drawingContext;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 50, 0, Math.PI * 2);
  ctx.clip();

  const ocean = ctx.createRadialGradient(-18, -20, 8, 8, 10, 64);
  ocean.addColorStop(0, "#b7e6ff");
  ocean.addColorStop(0.22, "#3aa0dc");
  ocean.addColorStop(0.55, "#0f62b0");
  ocean.addColorStop(1, "#071a36");
  ctx.fillStyle = ocean;
  ctx.fillRect(-50, -50, 100, 100);

  noStroke();
  fill(46, 138, 64);
  // North America
  beginShape();
  vertex(-30, -30);
  vertex(-18, -38);
  vertex(-8, -30);
  vertex(-6, -18);
  vertex(-14, -12);
  vertex(-12, -2);
  vertex(-24, -6);
  vertex(-34, -16);
  endShape(CLOSE);
  // South America
  beginShape();
  vertex(-14, 0);
  vertex(-6, 6);
  vertex(-4, 18);
  vertex(-10, 34);
  vertex(-18, 22);
  vertex(-18, 8);
  endShape(CLOSE);
  // Africa
  fill(58, 150, 72);
  beginShape();
  vertex(2, -8);
  vertex(16, -16);
  vertex(24, -2);
  vertex(18, 16);
  vertex(8, 28);
  vertex(0, 12);
  vertex(-2, 0);
  endShape(CLOSE);
  // Europe
  fill(70, 158, 78);
  ellipse(2, -22, 16, 9);
  // Australia
  fill(52, 145, 68);
  ellipse(26, 22, 14, 8);

  fill(255, 255, 255, 150);
  ellipse(-8, -16, 42, 8);
  ellipse(12, -2, 50, 9);
  ellipse(-6, 14, 36, 7);
  ellipse(16, 28, 24, 6);
  for (let cloud of clouds) {
    ellipse(cloud.x, cloud.y, cloud.size * 1.15, cloud.size * 0.4);
  }

  const night = ctx.createLinearGradient(-10, -20, 52, 16);
  night.addColorStop(0, "rgba(0,0,0,0)");
  night.addColorStop(0.62, "rgba(0,0,0,0)");
  night.addColorStop(1, "rgba(2,6,18,0.72)");
  ctx.fillStyle = night;
  ctx.fillRect(-50, -50, 100, 100);

  ctx.restore();

  noFill();
  stroke(198, 228, 255, 210);
  strokeWeight(1.5);
  circle(0, 0, 100);
  pop();
}

const PHYSICS_STEP_MS = 1000 / 60;
const PHYSICS_STEP_CAP = 6;

function resetPhysicsClock() {
  physicsCarryMs = 0;
  physicsLastMs = 0;
}

// One physics step per 1/60 second of real time. A phone that draws fewer
// frames would otherwise drift and thrust more slowly than a computer.
function stepPhysics() {
  const now = performance.now();
  if (!physicsLastMs) {
    physicsLastMs = now;
    return;
  }
  let elapsed = now - physicsLastMs;
  physicsLastMs = now;
  if (elapsed > 100) elapsed = 100;
  physicsCarryMs += elapsed;
  let steps = 0;
  while (physicsCarryMs >= PHYSICS_STEP_MS && steps < PHYSICS_STEP_CAP) {
    updatePhysics();
    physicsCarryMs -= PHYSICS_STEP_MS;
    steps += 1;
  }
}

function updatePhysics() {
  velY -= GRAVITY * 0.016;
  if (thrustUp && fuel > 0) {
    velY += THRUST_ACCEL * 0.016;
    fuel -= 2;
  }
  if (thrustLeft && fuel > 0) {
    velX -= THRUST_ACCEL * 0.016;
    fuel -= 1;
  }
  if (thrustRight && fuel > 0) {
    velX += THRUST_ACCEL * 0.016;
    fuel -= 1;
  }
  landerX += velX * 0.016;
  landerY += velY * 0.016;
  if (landerX > maxPastPad) maxPastPad = landerX;
}

function drawMoonSurface() {
  for (let feature of terrain) {
    if (feature.kind === "mound" && !feature.solid) drawDistantMound(feature);
  }

  // The gray surface follows the view. Craters and hills stay where they
  // were placed, but the moon itself has no edge.
  fill(150);
  noStroke();
  const groundLeft = landerX * SCALE - width;
  rect(groundLeft, 0, width * 2, 80);

  for (let feature of terrain) {
    if (feature.kind === "crater") {
      drawCraterBowl(feature.x * SCALE, feature.w, feature.h);
    }
  }

  for (let feature of terrain) {
    if (feature.kind === "mound" && feature.solid) drawMound(feature);
  }

  fill(186);
  rect(-10, 0, 20, 5);
}

// Occupied features stay at least MIN_FEATURE_GAP_M apart, edge to edge,
// including the landing crater. Mound blend stays away from a pure
// semicircle (1) and a pure triangle (0).
function placeTerrain(rng) {
  const occupied = [{ x: 0, halfM: (LANDING_CRATER_W / 2) / SCALE }];
  const placed = [];

  function fits(x, halfM) {
    for (let i = 0; i < occupied.length; i++) {
      const other = occupied[i];
      if (Math.abs(other.x - x) < other.halfM + halfM + MIN_FEATURE_GAP_M) {
        return false;
      }
    }
    return true;
  }

  function tryAdd(make) {
    for (let n = 0; n < 80; n++) {
      const feature = make();
      if (Math.abs(feature.x) + feature.halfM > TERRAIN_SPAN_M - 30) continue;
      if (!fits(feature.x, feature.halfM)) continue;
      occupied.push({ x: feature.x, halfM: feature.halfM });
      placed.push(feature);
      return;
    }
  }

  for (let i = 0; i < 36; i++) {
    tryAdd(() => {
      const w = 36 + rng() * 130;
      const h = Math.max(12, Math.min(26, w * (0.14 + rng() * 0.1)));
      const halfM = w / 2 / SCALE;
      const x = (rng() * 2 - 1) * (TERRAIN_SPAN_M - 80);
      return { kind: "crater", x, w, h, halfM };
    });
  }

  for (let i = 0; i < 22; i++) {
    const solid = i % 2 === 0;
    tryAdd(() => {
      const w = 46 + rng() * 130;
      const h = Math.min(64, w * (0.32 + rng() * 0.34));
      const halfM = w / 2 / SCALE;
      const x = (rng() * 2 - 1) * (TERRAIN_SPAN_M - 80);
      return {
        kind: "mound",
        x,
        w,
        h,
        halfM,
        solid,
        blend: 0.22 + rng() * 0.56,
        peak: 0.3 + rng() * 0.4,
        lit: solid ? 176 + Math.floor(rng() * 36) : 96
      };
    });
  }

  return placed;
}

function moundHeightAt(feature, u) {
  const peak = feature.peak;
  const tri = u <= peak ? u / peak : (1 - u) / (1 - peak);
  const nx = u * 2 - 1;
  const semi = Math.sqrt(Math.max(0, 1 - nx * nx));
  return (tri * (1 - feature.blend) + semi * feature.blend) * feature.h;
}

function drawDistantMound(feature) {
  const left = feature.x * SCALE - feature.w / 2;
  const bury = 6;
  const steps = 14;
  noStroke();
  fill(72, 78, 90);
  beginShape();
  vertex(left, bury);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    vertex(left + feature.w * u, bury - moundHeightAt(feature, u) * 0.72);
  }
  endShape(CLOSE);
}

function drawMound(feature) {
  const left = feature.x * SCALE - feature.w / 2;
  const steps = 18;
  stroke(70);
  strokeWeight(1.25);
  fill(feature.lit);
  beginShape();
  vertex(left, 0);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    vertex(left + feature.w * u, -moundHeightAt(feature, u));
  }
  endShape(CLOSE);

  noStroke();
  fill(255, 255, 255, 30);
  beginShape();
  vertex(left, 0);
  const litUntil = Math.max(0.2, feature.peak - 0.08);
  for (let i = 0; i <= steps; i++) {
    const u = litUntil * (i / steps);
    vertex(left + feature.w * u, -moundHeightAt(feature, u));
  }
  vertex(left + feature.w * litUntil, 0);
  endShape(CLOSE);

  fill(0, 0, 0, 48);
  const shadeFrom = Math.max(feature.peak, 0.55);
  beginShape();
  vertex(left + feature.w * shadeFrom, 0);
  for (let i = 0; i <= steps; i++) {
    const u = shadeFrom + (1 - shadeFrom) * (i / steps);
    vertex(left + feature.w * u, -moundHeightAt(feature, u));
  }
  vertex(left + feature.w, 0);
  endShape(CLOSE);
}

// Side view of a crater: the rim rises into the sky and the mouth is a
// black gap in the horizon, not a gray circle painted inside the ground.
function drawCraterBowl(cx, w, depth) {
  if (w < 8 || depth < 3) return;
  const rimH = Math.max(4, Math.min(12, depth * 0.55));
  const rimW = Math.max(6, w * 0.16);
  const left = cx - w / 2;
  const right = cx + w / 2;
  const mouthL = left + rimW;
  const mouthR = right - rimW;
  const mouthW = Math.max(4, mouthR - mouthL);
  const steps = 12;

  noStroke();
  fill(196);
  beginShape();
  vertex(left, 0);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    vertex(left + rimW * u, -rimH * Math.sin(u * Math.PI));
  }
  vertex(mouthL, 0);
  endShape(CLOSE);
  fill(132);
  beginShape();
  vertex(mouthR, 0);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    vertex(mouthR + rimW * u, -rimH * 0.82 * Math.sin(u * Math.PI));
  }
  vertex(right, 0);
  endShape(CLOSE);

  fill(0);
  beginShape();
  vertex(mouthL, 0);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const nx = u * 2 - 1;
    vertex(mouthL + mouthW * u, depth * (1 - nx * nx));
  }
  endShape(CLOSE);

  fill(42);
  beginShape();
  vertex(mouthL, 0);
  for (let i = 0; i <= 6; i++) {
    const u = (i / 6) * 0.34;
    const nx = u * 2 - 1;
    vertex(mouthL + mouthW * u + 2, depth * (1 - nx * nx) * 0.88);
  }
  vertex(mouthL + mouthW * 0.12, 0);
  endShape(CLOSE);
}

function drawLander() {
  push();
  translate(landerX * SCALE, -landerY * SCALE);

  if (thrustUp && fuel > 0) {
    fill(255, 100, 0);
    noStroke();
    triangle(-5, 0, 5, 0, 0, 15);
  }
  if (thrustLeft && fuel > 0) {
    fill(255, 100, 0);
    noStroke();
    triangle(LANDER_WIDTH / 2, -LANDER_HEIGHT / 2,
             LANDER_WIDTH / 2, -LANDER_HEIGHT / 2 + 10,
             LANDER_WIDTH / 2 + 10, -LANDER_HEIGHT / 2 + 5);
  }
  if (thrustRight && fuel > 0) {
    fill(255, 100, 0);
    noStroke();
    triangle(-LANDER_WIDTH / 2, -LANDER_HEIGHT / 2,
             -LANDER_WIDTH / 2, -LANDER_HEIGHT / 2 + 10,
             -LANDER_WIDTH / 2 - 10, -LANDER_HEIGHT / 2 + 5);
  }

  fill(200);
  noStroke();
  rect(-LANDER_WIDTH / 2, -LANDER_HEIGHT, LANDER_WIDTH, LANDER_HEIGHT);

  stroke(150);
  strokeWeight(2);
  line(-LANDER_WIDTH / 2 + 2, 0, -LANDER_WIDTH / 2 - 5, LANDER_GEAR_PX);
  line(LANDER_WIDTH / 2 - 2, 0, LANDER_WIDTH / 2 + 5, LANDER_GEAR_PX);

  noStroke();
  fill(0, 191, 255);
  ellipse(0, -LANDER_HEIGHT / 2 - 5, 8, 8);

  stroke(255);
  strokeWeight(1);
  noFill();
  beginShape();
  curveVertex(-5, -LANDER_HEIGHT / 2 + 10);
  curveVertex(-5, -LANDER_HEIGHT / 2 + 10);
  curveVertex(-2, -LANDER_HEIGHT / 2 + 5);
  curveVertex(5, -LANDER_HEIGHT / 2 + 10);
  curveVertex(5, -LANDER_HEIGHT / 2 + 10);
  endShape();
  beginShape();
  curveVertex(5, -LANDER_HEIGHT / 2 + 10);
  curveVertex(5, -LANDER_HEIGHT / 2 + 10);
  curveVertex(2, -LANDER_HEIGHT / 2 + 5);
  curveVertex(-5, -LANDER_HEIGHT / 2 + 10);
  curveVertex(-5, -LANDER_HEIGHT / 2 + 10);
  endShape();

  noStroke();
  pop();
}

function drawCockpit() {
  const roundOver = landed || crashed;
  const detail = roundOver ? scoreDetail : null;
  const showVy = detail ? detail.vy : velY;
  const showVx = detail ? detail.vx : velX;
  fill(0, 100);
  noStroke();
  rect(0, 0, width, roundOver ? 118 : 100);

  fill(255);
  textSize(16);
  text(`Altitude: ${max(0, round(landerY - FOOT_M))} m`, 10, 20);
  text(`Fuel: ${max(0, round(fuel))} units`, 10, 40);
  text(`${detail ? "Impact vert" : "Vert Speed"}: ${round(showVy * 10) / 10} m/s`, 10, 60);
  text(`${detail ? "Impact horiz" : "Horiz Speed"}: ${round(showVx * 10) / 10} m/s`, 10, 80);
  text(`Dist to Pad: ${round(abs(detail ? detail.xMeters : landerX))} m / ${SAFE_PAD_M}`, 200, 20);
  text(`Time: ${shownFlightSeconds().toFixed(1)} s`, 480, 20);

  textAlign(RIGHT);
  if (landed) {
    text("LANDED SUCCESSFULLY!", width - 16, 24);
  } else if (crashed) {
    text("CRASHED: " + crashReason(detail), width - 16, 24);
  }
  if (detail) text("Score: " + score, width - 16, 48);
  if (madeBoard) text("Saved to the top 10", width - 16, 72);
  textAlign(LEFT);

  if (detail) {
    textSize(13);
    text("Press R or Play again", 10, 112);
    text(landingDetailLine(detail), 220, 112);
  }
}

function returnToMenu() {
  phase = "menu";
  difficultyId = null;
  madeBoard = false;
  placeCraft();
  fuel = INITIAL_FUEL;
  if (thrusterNoise) thrusterNoise.amp(0, 0.05);
  refreshSetupPanel();
  refreshAgainButton();
}

function startRun(id) {
  const chosen = DIFFICULTIES[id];
  if (!chosen) return;
  difficultyId = id;
  runFuel = Math.round(INITIAL_FUEL * chosen.fuelScale);
  madeBoard = false;
  placeCraft();
  fuel = runFuel;
  flightStartMs = performance.now();
  phase = "flying";
  pokeAudio();
  refreshSetupPanel();
  refreshAgainButton();
}

function shownFlightSeconds() {
  if (phase === "flying") return (performance.now() - flightStartMs) / 1000;
  return flightSeconds;
}

function computeLandingScore(vx, vy, fuelLeft, xMeters, elapsedSec, passedPadM, tankSize) {
  const landingSpeed = Math.hypot(vx, vy);
  const seconds = Math.max(0, elapsedSec);
  const timePoints = Math.max(0, Math.round(TIME_BUDGET - seconds * TIME_PER_SEC));
  const tank = tankSize > 0 ? tankSize : INITIAL_FUEL;
  const fuelPoints = Math.round(FUEL_POINTS * (Math.max(0, fuelLeft) / tank));
  const softness = Math.max(0, 1 - Math.min(landingSpeed, SOFT_REF_MPS) / SOFT_REF_MPS);
  const softPoints = Math.round(SOFT_POINTS * softness);
  const padM = Math.abs(xMeters);
  const padCloseness = Math.max(0, 1 - Math.min(padM, SAFE_PAD_M) / SAFE_PAD_M);
  const padPoints = Math.round(PAD_POINTS * padCloseness);
  const overshootM = Math.max(0, passedPadM);
  const penalty = Math.round(overshootM * OVERSHOOT_PER_M);
  const base = Math.max(0, timePoints + fuelPoints + softPoints + padPoints - penalty);
  const chosen = difficultyId ? DIFFICULTIES[difficultyId] : null;
  const scoreScale = chosen ? chosen.scoreScale : 1;
  const total = Math.round(base * scoreScale);
  return {
    score: total, scoreScale, landingSpeed, timePoints, fuelPoints, softPoints, padPoints,
    penalty, overshootM, seconds, vx, vy, xMeters
  };
}

function landingDetailLine(detail) {
  return (
    detail.seconds.toFixed(1) + " s (" + detail.timePoints + ")" +
    "   fuel " + detail.fuelPoints +
    "   soft " + detail.softPoints +
    "   pad " + Math.round(Math.abs(detail.xMeters)) + " m (" + detail.padPoints + ")" +
    "   passed pad " + Math.round(detail.overshootM) + " m (-" + detail.penalty + ")" +
    "   ×" + detail.scoreScale
  );
}

function speedLimit() {
  return difficultyId ? DIFFICULTIES[difficultyId].speed : DIFFICULTIES.hard.speed;
}

function moundMetersAt(feature, xMeters) {
  if (!feature.solid) return 0;
  const span = feature.halfM * 2;
  if (span <= 0) return 0;
  const u = (xMeters - (feature.x - feature.halfM)) / span;
  if (u < 0 || u > 1) return 0;
  return moundHeightAt(feature, u) / SCALE;
}

function terrainHeightAt(xMeters, features) {
  const list = features || terrain;
  let height = 0;
  for (let i = 0; i < list.length; i++) {
    const feature = list[i];
    if (feature.kind !== "mound") continue;
    const meters = moundMetersAt(feature, xMeters);
    if (meters > height) height = meters;
  }
  return height;
}

function groundUnderShip() {
  const half = LANDER_WIDTH / 2 / SCALE;
  let height = 0;
  for (let i = -2; i <= 2; i++) {
    height = Math.max(height, terrainHeightAt(landerX + half * (i / 2)));
  }
  return height;
}

function crashReason(detail) {
  if (!detail) return "too fast or off the pad";
  if (detail.hitMountain) return "hit a mountain";
  const limit = speedLimit();
  const tooFast = Math.abs(detail.vy) > limit || Math.abs(detail.vx) > limit;
  const tooFar = Math.abs(detail.xMeters) > SAFE_PAD_M;
  if (tooFast && tooFar) return "too fast, off the pad";
  if (tooFast) return "too fast (limit " + limit + " m/s)";
  if (tooFar) return "off the pad (limit " + SAFE_PAD_M + " m)";
  return "too fast or off the pad";
}

function checkLanding() {
  // Feet reach whatever is under the ship: flat ground, or a solid hill.
  // Distant hills are not in that height, so the ship flies through them.
  const ground = groundUnderShip();
  if (landerY - FOOT_M > ground) return;
  if (!landed && !crashed) {
    flightSeconds = (performance.now() - flightStartMs) / 1000;
    scoreDetail = computeLandingScore(
      velX, velY, fuel, landerX, flightSeconds, maxPastPad, runFuel
    );
    scoreDetail.hitMountain = ground > 0.25;
    score = scoreDetail.score;
    const limit = speedLimit();
    if (!scoreDetail.hitMountain &&
        abs(landerX) <= SAFE_PAD_M && abs(velY) <= limit && abs(velX) <= limit) {
      landed = true;
      madeBoard = rememberScore(scoreDetail);
    } else {
      crashed = true;
    }
    phase = "over";
  }
  velX = 0;
  velY = 0;
  landerY = ground + FOOT_M;
}

// keyIsDown can stay true if a keyup is lost after a long hold. The native
// set is cleared on keyup and when the window blurs, so both must agree.
function updateInput() {
  thrustUp = (heldKeys.has("ArrowUp") && keyIsDown(UP_ARROW)) || touchThrust.up;
  thrustLeft = (heldKeys.has("ArrowLeft") && keyIsDown(LEFT_ARROW)) || touchThrust.left;
  thrustRight = (heldKeys.has("ArrowRight") && keyIsDown(RIGHT_ARROW)) || touchThrust.right;
}

// Phones and tablets are the target. A touchscreen laptop still reports a fine
// pointer when a mouse or trackpad is the main input, so it keeps the arrow keys.
// iPadOS reports itself as a Mac, same check as install.js.
function usesTouchControls() {
  let coarse = false;
  try {
    coarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  } catch (err) {
    coarse = false;
  }
  const points = navigator.maxTouchPoints || 0;
  const iPadOs = navigator.platform === "MacIntel" && points > 1;
  const ua = navigator.userAgent || "";
  const handheld = /iPhone|iPad|iPod|Android/i.test(ua) && points > 0;
  return coarse || iPadOs || handheld;
}

function clearTouchThrust() {
  touchThrust.up = false;
  touchThrust.left = false;
  touchThrust.right = false;
  thrustPointers.up.clear();
  thrustPointers.left.clear();
  thrustPointers.right.clear();
  document.querySelectorAll("#thrust-pad button.held").forEach((btn) => {
    btn.classList.remove("held");
  });
}

function syncTouchThrust(which, btn) {
  const down = thrustPointers[which].size > 0;
  touchThrust[which] = down;
  btn.classList.toggle("held", down);
}

function bindThrustPad() {
  const pad = document.getElementById("thrust-pad");
  if (!pad) return;
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
  pad.querySelectorAll("[data-thrust]").forEach((btn) => {
    const which = btn.dataset.thrust;
    if (!thrustPointers[which]) return;
    const press = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      thrustPointers[which].add(e.pointerId);
      syncTouchThrust(which, btn);
      pokeAudio();
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ }
      e.preventDefault();
    };
    const release = (e) => {
      thrustPointers[which].delete(e.pointerId);
      syncTouchThrust(which, btn);
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
  });
}

function refreshThrustPad() {
  const pad = document.getElementById("thrust-pad");
  if (!pad) return;
  const show = touchControls && phase === "flying";
  pad.hidden = !show;
  if (!show) clearTouchThrust();
}

function bindInput() {
  if (inputBound) return;
  inputBound = true;
  window.addEventListener("keydown", onPhysKeyDown, true);
  window.addEventListener("keyup", onPhysKeyUp, true);
  window.addEventListener("blur", clearHeldKeys);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearHeldKeys();
  });
  const muteBtn = document.getElementById("mute-btn");
  if (muteBtn) muteBtn.addEventListener("click", onMuteButton);
  const againBtn = document.getElementById("again-btn");
  if (againBtn) {
    againBtn.addEventListener("click", () => {
      if (phase === "over") returnToMenu();
    });
  }
  document.querySelectorAll("[data-difficulty]").forEach((btn) => {
    btn.addEventListener("click", () => startRun(btn.dataset.difficulty));
  });
  const game = document.getElementById("game");
  if (game) game.addEventListener("pointerdown", pokeAudio);
  const blockGesture = (e) => {
    if (e.cancelable) e.preventDefault();
  };
  document.addEventListener("touchmove", blockGesture, { passive: false, capture: true });
  document.addEventListener("selectstart", blockGesture, true);
  document.addEventListener("gesturestart", blockGesture, { capture: true });
  if (touchControls) {
    const how = document.getElementById("how-to-play");
    if (how) {
      how.textContent = how.textContent.replace(
        "Arrow keys thrust.",
        "Hold Left, Up, and Right to thrust."
      );
    }
    bindThrustPad();
  }
}

function onPhysKeyDown(e) {
  if (e.code === "ArrowUp" || e.code === "ArrowLeft" || e.code === "ArrowRight") {
    heldKeys.add(e.code);
    e.preventDefault();
  }
  if (e.code === "KeyR" && !e.repeat && phase === "over") {
    returnToMenu();
    e.preventDefault();
  }
  if (e.code === "KeyM" && !e.repeat) {
    onMuteButton();
  }
  pokeAudio();
}

function onPhysKeyUp(e) {
  heldKeys.delete(e.code);
}

function clearHeldKeys() {
  heldKeys.clear();
  clearTouchThrust();
}

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function resumeAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      const pending = ctx.resume();
      if (pending && pending.catch) pending.catch(() => {});
    }
  } catch (err) {
    return;
  }
}

function initThrusterNoise() {
  if (thrusterNoise) return;
  try {
    const ctx = getAudioContext();
    // One long buffer, same noise on both channels. A short loop, or a mono
    // buffer upmixed by the device, comes back as a slap echo.
    const length = ctx.sampleRate * 12;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    for (let i = 0; i < length; i++) {
      left[i] = Math.random() * 2 - 1;
      right[i] = left[i];
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(ctx.destination);
    // A source started while the context is suspended stays silent on phones
    // even after resume. Start it only once the context is running.
    let sounding = false;
    let started = false;
    function ensureStarted() {
      if (started || ctx.state !== "running") return;
      try {
        source.start();
        started = true;
      } catch (err) {
        // Stay unstarted so the next tap can try again.
      }
    }
    thrusterNoise = {
      source,
      ensureStarted,
      amp(value, ramp) {
        ensureStarted();
        const next = value > 0;
        if (ctx.state !== "running" || !started) {
          sounding = false;
          return;
        }
        if (next === sounding) return;
        sounding = next;
        const now = ctx.currentTime;
        const dur = typeof ramp === "number" ? ramp : 0.02;
        try {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(gain.gain.value, now);
          gain.gain.linearRampToValueAtTime(next ? value : 0, now + dur);
        } catch (err) {
          gain.gain.value = next ? value : 0;
        }
      }
    };
    ensureStarted();
  } catch (err) {
    thrusterNoise = null;
  }
}

function ensureMusic() {
  if (musicEl) return musicEl;
  musicEl = new Audio("audio/moon_lander.wav");
  musicEl.loop = true;
  musicEl.preload = "auto";
  musicEl.volume = MUSIC_GAIN;
  return musicEl;
}

function tryStartMusic() {
  if (musicStarted || musicMuted) return;
  const el = ensureMusic();
  el.muted = false;
  el.volume = MUSIC_GAIN;
  const pending = el.play();
  if (pending && pending.then) {
    pending.then(() => {
      musicStarted = true;
      refreshMuteButton();
    }).catch(() => {});
    return;
  }
  musicStarted = true;
  refreshMuteButton();
}

function pokeAudio() {
  resumeAudio();
  initThrusterNoise();
  if (thrusterNoise && thrusterNoise.ensureStarted) thrusterNoise.ensureStarted();
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      const pending = ctx.resume();
      if (pending && pending.then) {
        pending.then(() => {
          if (thrusterNoise && thrusterNoise.ensureStarted) thrusterNoise.ensureStarted();
        }).catch(() => {});
      }
    }
  } catch (err) {
    // The gesture still tried. The next frame retries once the context runs.
  }
  tryStartMusic();
}

function onMuteButton() {
  const wasStarted = musicStarted;
  pokeAudio();
  if (!wasStarted) {
    musicMuted = false;
    if (musicEl) {
      musicEl.muted = false;
      musicEl.volume = MUSIC_GAIN;
    }
    tryStartMusic();
    refreshMuteButton();
    return;
  }
  musicMuted = !musicMuted;
  if (musicEl) {
    musicEl.muted = musicMuted;
    musicEl.volume = musicMuted ? 0 : MUSIC_GAIN;
  }
  refreshMuteButton();
}

function rankScores(rows, entry) {
  const next = rows.concat(entry);
  next.sort((a, b) => b.score - a.score || (b.when || 0) - (a.when || 0));
  return next.slice(0, 10);
}

function loadScores() {
  try {
    const raw = localStorage.getItem(SCORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((row) => row && typeof row.score === "number").slice(0, 10);
  } catch (err) {
    return [];
  }
}

function rememberScore(detail) {
  const entry = {
    score: detail.score,
    difficulty: DIFFICULTIES[difficultyId].label,
    speed: detail.landingSpeed,
    seconds: detail.seconds,
    when: Date.now()
  };
  const kept = rankScores(loadScores(), entry);
  const saved = kept.some((row) => row.when === entry.when);
  try {
    localStorage.setItem(SCORE_KEY, JSON.stringify(kept));
  } catch (err) {
    return false;
  }
  return saved;
}

function drawScoreboard() {
  const rows = loadScores();
  fill(255);
  noStroke();
  textAlign(LEFT);
  textSize(16);
  text("Best landings", 16, 150);
  textSize(14);
  if (!rows.length) {
    text("No successful landings yet.", 16, 172);
    return;
  }
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const speed = Number(row.speed);
    const secs = Number(row.seconds);
    text(
      (i + 1) + ".  " + row.score + "   " + row.difficulty + "   " +
        (Number.isFinite(secs) ? secs.toFixed(0) + " s   " : "") +
        (Number.isFinite(speed) ? speed.toFixed(1) : "?") + " m/s",
      16,
      174 + i * 18
    );
  }
}

function refreshSetupPanel() {
  const panel = document.getElementById("setup-panel");
  if (panel) panel.hidden = phase !== "menu";
  refreshThrustPad();
}

function refreshAgainButton() {
  const btn = document.getElementById("again-btn");
  if (!btn) return;
  btn.disabled = phase !== "over";
}

function refreshMuteButton() {
  const btn = document.getElementById("mute-btn");
  if (!btn) return;
  if (!musicStarted) btn.textContent = "Start music";
  else btn.textContent = musicMuted ? "Music: off" : "Music: on";
}
