let ball;
let keeper;
let score = 0;
let attempts = 0;
let gameState = "AIMING"; // Gamestates that control what is happening in the game: aiming, shooting, and result
let resultMessage = "";
let resultTimer = 0;

function setup() {
  createCanvas(500, 600);
  resetBall();
  
  // Make the goalkeeper
  keeper = {
    x: width / 2,
    y: 95,
    w: 70,
    h: 18,
    speed: 3.5,
    dir: 1
  };
}

function draw() {
  background(46, 139, 87); // Makes the field with a green background
  drawField();

  // Draws the goalkeeper
  updateKeeper();
  fill(255, 215, 0); // Makes the goalkeeper yellow
  rectMode(CENTER);
  rect(keeper.x, keeper.y, keeper.w, keeper.h, 5);

  // if the gamestate is aiming, then it makes the shooting line
  if (gameState === "AIMING") {
    drawAimLine();
  } else if (gameState === "SHOOTING") {//if the gamestate is shooting, then the balls position changes and it checks for collisions
    updateBall();
    checkCollisions();
  } else if (gameState === "RESULT") {//if the gamestate is result, then it shows the result
    displayResult();
  }

  // Makes the soccer ball
  fill(255);
  stroke(0);
  strokeWeight(2);
  circle(ball.x, ball.y, ball.r * 2);
  noStroke();

  // Makes the scoreboard
  fill(255);
  textSize(20);
  textAlign(LEFT, TOP);
  text(`Goals: ${score} / ${attempts}`, 20, 20);
}

function drawField() {
  noFill();
  stroke(255, 180);
  strokeWeight(3);

  // Makes the penalty box
  rectMode(CORNER);
  rect(75, 50, 350, 180);
  
  // Makes the goal net
  fill(255, 50);
  rect(150, 20, 200, 30);
  
  // Makes the penalty spot
  fill(255);
  noStroke();
  circle(width / 2, 480, 8);
}
//If the mouse is pressed then it makes the shooting line
function drawAimLine() {
  if (mouseIsPressed) {
    // Makes a line for aim and power
    stroke(255, 255, 0);
    strokeWeight(3);
    let dx = ball.x - mouseX;
    let dy = ball.y - mouseY;
    line(ball.x, ball.y, ball.x + dx * 0.5, ball.y + dy * 0.5);
    noStroke();
  } else {
    fill(255, 220);
    textSize(16);
    textAlign(CENTER);
    text("Click, drag back, and release to shoot!", width / 2, 540);//Makes the instruction text show on the screen
  }
}

function mouseReleased() {
  if (gameState === "AIMING") {//If the game state is aiming, then it calculates the power and direction of the ball
    // ccalculate velocity based on line drag
    let vx = (ball.x - mouseX) * 0.08;
    let vy = (ball.y - mouseY) * 0.08;
    
    // This stops backwards and too weak shots from happening
    if (vy < -3) {
      ball.vx = constrain(vx, -12, 12);
      ball.vy = constrain(vy, -18, -5);
      gameState = "SHOOTING";
      attempts++;
    }
  }
}
//This changes the ball's position so it can move
function updateBall() {
  ball.x += ball.vx;
  ball.y += ball.vy;
  
  
  ball.vx *= 0.99;
  ball.vy *= 0.99;
}
//This updates the keeper's position and makes it move back and forth 
function updateKeeper() {
  keeper.x += keeper.speed * keeper.dir;
  // Moves keeper back and forth between goalposts
  if (keeper.x + keeper.w / 2 > 350 || keeper.x - keeper.w / 2 < 150) {
    keeper.dir *= -1;
  }
}
//This checks for any collisions and shows different results for the outcomees
function checkCollisions() {
  //  if the keeper blocks the ball, then the result is saved
  if (
    ball.x + ball.r > keeper.x - keeper.w / 2 &&
    ball.x - ball.r < keeper.x + keeper.w / 2 &&
    ball.y - ball.r < keeper.y + keeper.h / 2 &&
    ball.y + ball.r > keeper.y - keeper.h / 2
  ) {
    triggerResult("SAVED!");
    return;
  }

  // if the ball crosses the goal line, then the result is goal and the keeper's speeds up
  if (ball.y - ball.r <= 50) {
    if (ball.x > 150 && ball.x < 350) {
      score++;
      // Speed up keeper slightly after every goal
      keeper.speed += 0.4;
      triggerResult("GOAL!");
    } else {
      triggerResult("MISSED!");
    }
    return;
  }

  //  If the ball goes out of bounds on the sides or stops moving the result is missed
  if (ball.x < 0 || ball.x > width || abs(ball.vy) < 0.5) {
    triggerResult("MISSED!");
  }
}
//This shows a message for a certain amount of time
function triggerResult(msg) {
  resultMessage = msg;
  gameState = "RESULT";
  resultTimer = 60; // Shows the message for roiughly one second 
}
//This shows the result on the screen
function displayResult() {
  fill(255);
  stroke(0);
  strokeWeight(4);
  textSize(48);
  textAlign(CENTER, CENTER);
  text(resultMessage, width / 2, height / 2);
  noStroke();
//If the result timer runs out, then the gamestate is aiming again 
  resultTimer--;
  if (resultTimer <= 0) {
    resetBall();
    gameState = "AIMING";
  }
}
//This resets the ball back to the penalty spot
function resetBall() {
  ball = {
    x: width / 2,
    y: 480,
    r: 12,
    vx: 0,
    vy: 0
  };
}
