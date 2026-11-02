let yellowsquaresize = 100;
let busposition = 200;
let buspositionY = 400;
let velocityX = 0;
let velocityY = 0;
let accelX = 0;
let accelY = 0;
let floorY = 400;
let gravity = 1;


function setup() {
  createCanvas(windowWidth, windowHeight);
}


function draw() {
  background(220);
  translate(-busposition, 0);


  
  accelY = gravity;
  velocityX += accelX;
  velocityY += accelY;
  busposition += velocityX;
  buspositionY += velocityY;

  if (buspositionY >= floorY) {
    buspositionY = floorY;
    velocityY = velocityY;
  }

  if (keyIsDown(UP_ARROW)) {
    velocityY = -20;
  }

  if (keyIsDown(LEFT_ARROW)) {
    busposition = busposition - 15;
  }

  if (keyIsDown(RIGHT_ARROW)) {
    busposition = busposition + 15;
  }

  fill("white");
  rect(200, 75, 475);
  fill("skyblue");
  square(250, 100, 75);
  square(400, 100, 75);
  square(550, 100, 75);
  square(250, 250, 75);
  square(400, 250, 75);
  square(550, 250, 75);
  square(250, 400, 75);
  square(400, 400, 75);
  square(550, 400, 75);

  fill("yellow");
  square(busposition, buspositionY, yellowsquaresize, 20);
  square(busposition + 50, buspositionY, yellowsquaresize);
  square(busposition + 100, buspositionY, yellowsquaresize);
  square(busposition + 150, buspositionY, yellowsquaresize);
  square(busposition + 200, buspositionY, yellowsquaresize);
  square(busposition + 250, buspositionY, yellowsquaresize);
  square(busposition + 300, buspositionY, yellowsquaresize);
  square(busposition + 350, buspositionY, yellowsquaresize);
  square(busposition + 400, buspositionY, yellowsquaresize);
  square(busposition + 450, buspositionY, yellowsquaresize);
  square(busposition + 500, buspositionY, yellowsquaresize, 0, 0, 20, 0);
  fill("black");
  circle(busposition + 150, buspositionY + 100, 110);
  circle(busposition + 150, buspositionY + 100, 100);
  circle(busposition + 450, buspositionY + 100, 110);
  circle(busposition + 450, buspositionY + 100, 100);
  fill("silver");
  square(busposition + 100, buspositionY - 100, 100, 20, 0, 0, 0);
  fill("lightblue");
  square(busposition + 100, buspositionY - 100, 85, 20, 0, 0, 0);
  fill("silver");
  square(busposition + 200, buspositionY - 100, 100);
  fill("lightblue");
  square(busposition + 200, buspositionY - 100, 85);
  fill("silver");
  square(busposition + 300, buspositionY - 100, 100);
  fill("lightblue");
  square(busposition + 300, buspositionY - 100, 85);
  fill("silver");
  square(busposition + 400, buspositionY - 100, 100);
  fill("lightblue");
  square(busposition + 400, buspositionY - 100, 85);
  fill("yellow");
  square(busposition + 500, buspositionY - 100, 100, 0, 20, 0, 0);
 } 