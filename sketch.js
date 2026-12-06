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
let craters = [];
let score = null;
let scoreDetail = null;

let musicBuffer = null;
let musicSource = null;
let musicGain = null;
let musicStarted = false;
let musicMuted = false;
let jazzLoading = false;
let inputBound = false;

const heldKeys = new Set();

const GRAVITY = 1.62;
const THRUST_ACCEL = 5;
const SCALE = 2;
const LANDER_WIDTH = 20;
const LANDER_HEIGHT = 30;
const INITIAL_FUEL = 3500;
const MUSIC_GAIN = 0.06;

function setup() {
  const canvas = createCanvas(800, 600);
  canvas.parent("game");
  angleMode(RADIANS);

  landerX = -1000;
  landerY = 100;
  velX = 0;
  velY = 0;
  fuel = INITIAL_FUEL;

  for (let i = 0; i < 100; i++) {
    stars.push({
      x: random(width),
      y: random(height)
    });
  }

  for (let i = 0; i < 20; i++) {
    const angle = random(TWO_PI);
    const r = random(0, 46);
    clouds.push({
      x: r * cos(angle),
      y: r * sin(angle) * 0.72,
      size: random(10, 22)
    });
  }

  const surfaceWidth = (width * 10) / SCALE;
  for (let i = 0; i < 50; i++) {
    const craterWidth = random(20, 150);
    craters.push({
      x: random(-surfaceWidth / 2, surfaceWidth / 2),
      y: random(5, 15),
      w: craterWidth,
      h: craterWidth * 0.2
    });
  }

  initThrusterNoise();
  bindInput();
  loadJazz();
}

function draw() {
  background(0);
  drawStars();
  drawEarth();
  updateInput();

  if (!landed && !crashed) {
    updatePhysics();
  }

  if (thrusterNoise) {
    if ((thrustUp || thrustLeft || thrustRight) && fuel > 0) {
      thrusterNoise.amp(0.1, 0.1);
    } else {
      thrusterNoise.amp(0, 0.1);
    }
  }

  push();
  translate(width / 2 - landerX * SCALE, height - 50);
  drawMoonSurface();
  drawLander();
  pop();

  drawCockpit();
  checkLanding();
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
}

function drawMoonSurface() {
  fill(150);
  noStroke();
  const surfaceWidth = (width * 10) / SCALE;
  rect(landerX - surfaceWidth / 2, 0, surfaceWidth, 50);

  for (let crater of craters) {
    drawCraterBowl(crater.x * SCALE, crater.w, crater.h);
  }

  drawCraterBowl(0, 100, 20);
  fill(186);
  rect(-10, 0, 20, 5);
}

// Side-view bowl: p5 arc angles run clockwise, so 0..PI is the lower half.
// The center sits on the surface (y = 0) and the cavity hangs into the ground.
function drawCraterBowl(cx, w, depth) {
  if (w < 4 || depth < 2) return;
  noStroke();
  fill(102);
  arc(cx, 0, w, depth * 2, 0, PI, CHORD);
  fill(64);
  arc(cx, 0, w * 0.68, depth * 1.3, 0, PI, CHORD);
  fill(42);
  arc(cx, depth * 0.42, w * 0.24, depth * 0.7, 0, PI, CHORD);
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
  line(-LANDER_WIDTH / 2 + 2, 0, -LANDER_WIDTH / 2 - 5, 5);
  line(LANDER_WIDTH / 2 - 2, 0, LANDER_WIDTH / 2 + 5, 5);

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
  fill(0, 100);
  noStroke();
  rect(0, 0, width, 100);

  fill(255);
  textSize(16);
  text(`Altitude: ${max(0, round(landerY))} m`, 10, 20);
  text(`Fuel: ${max(0, round(fuel))} units`, 10, 40);
  text(`Vert Speed: ${round(velY * 10) / 10} m/s`, 10, 60);
  text(`Horiz Speed: ${round(velX * 10) / 10} m/s`, 10, 80);
  text(`Dist to Pad: ${round(abs(landerX))} m`, 200, 20);

  if (landed) {
    text("LANDED SUCCESSFULLY!", 430, 24);
  } else if (crashed) {
    text("CRASHED!", 430, 24);
  }

  if ((landed || crashed) && scoreDetail) {
    text("Score: " + score, 430, 48);
    textSize(13);
    text(
      scoreDetail.landingSpeed.toFixed(1) + " m/s   fuel x" +
        scoreDetail.fuelMultiplier.toFixed(1) + "   overshoot -" +
        Math.round(scoreDetail.penalty),
      430,
      74
    );
  }
}

function computeLandingScore(vx, vy, fuelLeft, xMeters) {
  const landingSpeed = Math.hypot(vx, vy);
  const base = landingSpeed * 500;
  const fuelMultiplier = 1 + 4 * (Math.max(0, fuelLeft) / INITIAL_FUEL);
  const overshootM = Math.abs(xMeters);
  const penalty = overshootM * 25;
  const total = Math.max(0, Math.round(base * fuelMultiplier - penalty));
  return { score: total, landingSpeed, base, fuelMultiplier, overshootM, penalty };
}

function checkLanding() {
  if (landerY > 0) return;
  if (!landed && !crashed) {
    scoreDetail = computeLandingScore(velX, velY, fuel, landerX);
    score = scoreDetail.score;
    if (abs(landerX) < 10 && abs(velY) < 2 && abs(velX) < 2) {
      landed = true;
    } else {
      crashed = true;
    }
  }
  velX = 0;
  velY = 0;
  landerY = 0;
}

// keyIsDown can stay true if a keyup is lost after a long hold. The native
// set is cleared on keyup and when the window blurs, so both must agree.
function updateInput() {
  thrustUp = heldKeys.has("ArrowUp") && keyIsDown(UP_ARROW);
  thrustLeft = heldKeys.has("ArrowLeft") && keyIsDown(LEFT_ARROW);
  thrustRight = heldKeys.has("ArrowRight") && keyIsDown(RIGHT_ARROW);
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
  const game = document.getElementById("game");
  if (game) game.addEventListener("pointerdown", pokeAudio);
}

function onPhysKeyDown(e) {
  if (e.code === "ArrowUp" || e.code === "ArrowLeft" || e.code === "ArrowRight") {
    heldKeys.add(e.code);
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
}

function initThrusterNoise() {
  if (thrusterNoise) return;
  try {
    thrusterNoise = new p5.Noise();
    thrusterNoise.setType("white");
    thrusterNoise.amp(0);
    thrusterNoise.start();
  } catch (err) {
    thrusterNoise = null;
  }
}

function loadJazz() {
  const b64 = window.MOONLANDER_JAZZ_WAV_B64;
  if (!b64 || musicBuffer || jazzLoading) return;
  jazzLoading = true;
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const ctx = getAudioContext();
    ctx.decodeAudioData(bytes.buffer.slice(0), (buf) => {
      musicBuffer = buf;
      tryStartMusic();
    }, () => {
      jazzLoading = false;
      const btn = document.getElementById("mute-btn");
      if (btn) btn.textContent = "Music unavailable";
    });
  } catch (err) {
    jazzLoading = false;
  }
}

function tryStartMusic() {
  if (musicStarted || musicMuted || !musicBuffer) return;
  const ctx = getAudioContext();
  const start = () => {
    if (musicStarted || musicMuted || !musicBuffer) return;
    if (ctx.state === "suspended") return;
    musicGain = ctx.createGain();
    musicGain.gain.value = MUSIC_GAIN;
    musicGain.connect(ctx.destination);
    musicSource = ctx.createBufferSource();
    musicSource.buffer = musicBuffer;
    musicSource.loop = true;
    musicSource.connect(musicGain);
    musicSource.start();
    musicStarted = true;
    refreshMuteButton();
  };
  if (ctx.state === "suspended") {
    const pending = ctx.resume();
    if (pending && pending.then) pending.then(start).catch(() => {});
    return;
  }
  start();
}

function pokeAudio() {
  initThrusterNoise();
  loadJazz();
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") ctx.resume();
  } catch (err) {
    return;
  }
  tryStartMusic();
}

function onMuteButton() {
  const wasStarted = musicStarted;
  pokeAudio();
  if (!wasStarted) {
    musicMuted = false;
    if (musicGain) musicGain.gain.value = MUSIC_GAIN;
    tryStartMusic();
    refreshMuteButton();
    return;
  }
  musicMuted = !musicMuted;
  if (musicGain) musicGain.gain.value = musicMuted ? 0 : MUSIC_GAIN;
  refreshMuteButton();
}

function refreshMuteButton() {
  const btn = document.getElementById("mute-btn");
  if (!btn) return;
  if (!musicStarted) btn.textContent = "Start music";
  else btn.textContent = musicMuted ? "Music: off" : "Music: on";
}
