let ball;
let keeper;
let wall = [];
let level = 1;
let score = 0;
let attemptsLeft = 3;
let wind = 0;

let gameState = "aiming"; // aiming, dragging, flying, result, gameover
let dragStart = null;
let dragCurrent = null;
let trail = [];
let resultMsg = "";
let resultTimer = 0;

const goalLeft = 175;
const goalRight = 425;
const goalTop = 105;
const goalBottom = 210;

function setup() {
  createCanvas(600, 520);
  setupLevel();
}

function draw() {
  drawPitch();
  drawGoal();

  if (gameState === "flying") {
    updateShot();
  } else if (gameState === "result") {
    resultTimer--;
    if (resultTimer <= 0) {
      if (attemptsLeft <= 0) {
        gameState = "gameover";
      } else {
        resetBallAndActors();
      }
    }
  }

  drawWall();
  drawKeeper();
  drawBallTrail();
  drawBall();

  if (gameState === "dragging" && dragStart && dragCurrent) {
    drawSwipeGuide();
  }

  drawHUD();
}

function setupLevel() {
  attemptsLeft = 3;
  wind = level === 1 ? 0 : random(-0.08, 0.08);
  resetBallAndActors();
}

function resetBallAndActors() {
  gameState = "aiming";
  trail = [];
  dragStart = null;
  dragCurrent = null;

  // Move free-kick spot slightly by level
  const spotX = width / 2 + sin(level * 1.4) * 75;

  ball = {
    x: spotX,
    y: 445,
    vx: 0,
    vy: 0,
    vz: 0, // height off ground
    z: 0,
    r: 15,
    spin: 0
  };

  keeper = {
    x: width / 2,
    y: 185,
    w: 36,
    h: 52,
    speed: 1.8 + level * 0.45,
    dir: 1
  };

  // Build defender wall between ball and goal
  wall = [];
  const wallCount = min(2 + level, 5);
  const wallY = 305;
  const centerX = lerp(spotX, width / 2, 0.45);
  const spacing = 28;

  for (let i = 0; i < wallCount; i++) {
    const offset = (i - (wallCount - 1) / 2) * spacing;
    wall.push({
      x: centerX + offset,
      y: wallY,
      z: 0,
      vz: 0,
      w: 22,
      h: 48
    });
  }
}

function mousePressed() {
  if (gameState === "aiming") {
    gameState = "dragging";
    dragStart = createVector(mouseX, mouseY);
    dragCurrent = createVector(mouseX, mouseY);
  } else if (gameState === "gameover") {
    level = 1;
    score = 0;
    setupLevel();
  }
}

function mouseDragged() {
  if (gameState === "dragging") {
    dragCurrent.set(mouseX, mouseY);
  }
}

function mouseReleased() {
  if (gameState === "dragging") {
    const pull = p5.Vector.sub(dragCurrent, dragStart);

    // Require an upward swipe to shoot
    if (pull.y < -25) {
      launchShot(pull);
    } else {
      gameState = "aiming";
    }
  }
}

function launchShot(swipe) {
  gameState = "flying";

  const power = constrain(swipe.mag() * 0.048, 5.5, 11.5);
  const dir = swipe.copy().normalize();

  ball.vx = dir.x * power;
  ball.vy = dir.y * power;
  ball.vz = map(power, 5.5, 11.5, 3.2, 5.8);

  // Horizontal swipe curve based on mouse X offset relative to straight line
  const curveInput = constrain((dragStart.x - dragCurrent.x) * 0.0022, -0.24, 0.24);
  ball.spin = curveInput;

  // Defender wall jumps together
  for (let d of wall) {
    d.vz = random(3.2, 4.4);
  }
}

function updateShot() {
  // Apply Magnus curve + crosswind + gravity
  ball.vx += ball.spin + wind;
  ball.vz -= 0.19;

  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.z = max(0, ball.z + ball.vz);

  // Shrink perspective radius as ball travels downfield
  ball.r = map(ball.y, 445, goalBottom, 15, 8.5, true);

  trail.push({ x: ball.x, y: ball.y - ball.z, r: ball.r });
  if (trail.length > 22) trail.shift();

  // Keeper patrols & lunges toward ball X
  keeper.x += keeper.speed * keeper.dir;
  if (keeper.x < goalLeft + 30 || keeper.x > goalRight - 30) {
    keeper.dir *= -1;
  }
  keeper.x = lerp(keeper.x, constrain(ball.x, goalLeft + 25, goalRight - 25), 0.04);

  // Update jumping defender wall
  for (let d of wall) {
    d.z = max(0, d.z + d.vz);
    if (d.z > 0) d.vz -= 0.24;
    else d.vz = 0;

    // Check wall block when ball passes wall Y plane
    if (abs(ball.y - d.y) < 12 && abs(ball.x - d.x) < d.w * 0.7 + ball.r) {
      if (ball.z < d.h + d.z) {
        ball.vy *= -0.45;
        ball.vx += random(-3, 3);
        endAttempt(false, "BLOCKED BY THE WALL!");
        return;
      }
    }
  }

  // Check goal line arrival
  if (ball.y <= goalBottom) {
    const visualY = ball.y - ball.z;

    const insideWidth = ball.x > goalLeft + ball.r && ball.x < goalRight - ball.r;
    const underCrossbar = visualY > goalTop + ball.r && visualY < goalBottom + 8;

    const caughtByKeeper =
      abs(ball.x - keeper.x) < keeper.w * 0.72 &&
      abs(visualY - (keeper.y - 10)) < keeper.h * 0.65;

    if (insideWidth && underCrossbar && !caughtByKeeper) {
      const topCornerBonus = visualY < goalTop + 38 ? 50 : 0;
      score += 100 + topCornerBonus;
      level++;
      endAttempt(true, topCornerBonus > 0 ? "TOP BINS! +150" : "WHAT A FREE KICK! +100");
    } else if (caughtByKeeper && insideWidth && underCrossbar) {
      endAttempt(false, "SAVED BY KEEPER!");
    } else {
      endAttempt(false, "OFF TARGET!");
    }
  }
}

function endAttempt(scored, msg) {
  gameState = "result";
  resultMsg = msg;
  resultTimer = 75;

  if (scored) {
    setupLevel();
    gameState = "result";
    resultMsg = msg;
    resultTimer = 75;
  } else {
    attemptsLeft--;
  }
}

function drawPitch() {
  background(26, 38, 60);

  // Stadium stands
  noStroke();
  fill(40, 56, 86);
  rect(0, 0, width, 210);

  // Grass stripes
  fill(46, 142, 68);
  rect(0, 210, width, height - 210);
  fill(39, 126, 59);
  rect(0, 285, width, 75);
  rect(0, 435, width, 85);

  // Penalty box perspective lines
  stroke(255, 210);
  strokeWeight(3);
  noFill();
  quad(115, 210, 485, 210, 565, 420, 35, 420);

  // Penalty arc
  arc(width / 2, 420, 150, 55, 0, PI);
}

function drawGoal() {
  // Net mesh
  stroke(255, 85);
  strokeWeight(1);
  for (let x = goalLeft; x <= goalRight; x += 14) {
    line(x, goalTop, x, goalBottom);
  }
  for (let y = goalTop; y <= goalBottom; y += 14) {
    line(goalLeft, y, goalRight, y);
  }

  // Posts & crossbar
  stroke(255);
  strokeWeight(6);
  line(goalLeft, goalBottom, goalLeft, goalTop);
  line(goalLeft, goalTop, goalRight, goalTop);
  line(goalRight, goalTop, goalRight, goalBottom);
}

function drawWall() {
  for (let d of wall) {
    // Ground shadow
    noStroke();
    fill(0, 65);
    ellipse(d.x, d.y + 4, 22, 8);

    // Defender body (shifts up when jumping by d.z)
    const bodyY = d.y - d.z;
    rectMode(CENTER);
    fill(225, 55, 55);
    stroke(255);
    strokeWeight(1.5);
    rect(d.x, bodyY - 22, d.w, 34, 5);

    // Head
    fill(245, 210, 180);
    circle(d.x, bodyY - 45, 14);
    rectMode(CORNER);
  }
}

function drawKeeper() {
  rectMode(CENTER);
  fill(245, 190, 35);
  stroke(20);
  strokeWeight(2);
  rect(keeper.x, keeper.y - 12, 28, 38, 6);

  fill(245, 210, 180);
  circle(keeper.x, keeper.y - 38, 16);

  // Gloves
  fill(255);
  circle(keeper.x - 18, keeper.y - 16, 10);
  circle(keeper.x + 18, keeper.y - 16, 10);
  rectMode(CORNER);
}

function drawBallTrail() {
  noStroke();
  for (let i = 0; i < trail.length; i++) {
    const t = trail[i];
    fill(255, 255, 255, map(i, 0, trail.length, 0, 110));
    circle(t.x, t.y, t.r * 1.4);
  }
}

function drawBall() {
  // Ground shadow
  noStroke();
  fill(0, 75);
  ellipse(ball.x, ball.y + 4, ball.r * 1.9, ball.r * 0.7);

  // Elevated ball
  const visualY = ball.y - ball.z;
  fill(252);
  stroke(25);
  strokeWeight(2);
  circle(ball.x, visualY, ball.r * 2);

  fill(30);
  noStroke();
  circle(ball.x, visualY, ball.r * 0.65);
}

function drawSwipeGuide() {
  stroke(255, 230, 75, 200);
  strokeWeight(3);
  line(dragStart.x, dragStart.y, dragCurrent.x, dragCurrent.y);

  fill(255, 230, 75);
  noStroke();
  circle(dragCurrent.x, dragCurrent.y, 12);
}

function drawHUD() {
  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  textSize(17);
  text(`Stage: ${level}   •   Score: ${score}`, 18, 18);

  // Remaining balls
  text(`Balls: ${"⚽ ".repeat(attemptsLeft)}`, 18, 44);

  // Wind indicator
  textAlign(RIGHT, TOP);
  const windStr =
    abs(wind) < 0.01
      ? "Wind: Calm"
      : `Wind: ${wind > 0 ? "→" : "←"} ${nf(abs(wind) * 100, 1, 1)} mph`;
  text(windStr, width - 18, 18);

  textAlign(CENTER, CENTER);
  if (gameState === "result") {
    textSize(28);
    fill(255, 235, 75);
    text(resultMsg, width / 2, 75);
  } else if (gameState === "gameover") {
    rectMode(CENTER);
    fill(12, 18, 30, 215);
    rect(width / 2, height / 2, 350, 165, 14);
    rectMode(CORNER);

    fill(255);
    textSize(28);
    text("OUT OF BALLS!", width / 2, height / 2 - 32);
    textSize(18);
    text(`Reached Stage ${level}  •  Score: ${score}`, width / 2, height / 2 + 8);
    textSize(14);
    fill(210);
    text("Click anywhere to try again", width / 2, height / 2 + 46);
  } else {
    textSize(13);
    fill(255, 220);
    text("Click & Swipe Upward to Shoot • Swipe Slightly Left/Right to Bend the Ball!", width / 2, height - 18);
  }
}


