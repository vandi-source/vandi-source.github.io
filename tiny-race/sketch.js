
let racerXs = [30, 30, 30, 30, 30];
let startY = 50;
let yStep = 60;
let finishX = 560;

function setup() {
    createCanvas(600, startY + yStep * racerXs.length);
}

function draw() {
    background(240);
    line(finishX, 0, finishX, height);
    for (let i = 0; i < racerXs.length; i++) {
        let y = startY + yStep * i;
        if (racerXs[i] < finishX) {
            racerXs[i] += random(1, 3);
            fill("white")
        } else {
            if (i = 0) {
                fill("green")
            } else {
                fill("red")
            }
        }

        circle(racerXs[i], y, 24);



        //A2 Adds a value taken from user input or an interaction
        // Adds 0.03 if the right arrow key is pressed
        if (keyIsDown(RIGHT_ARROW)) {
            racerXs[0] += 0.03
        }
    }
}