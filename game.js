
// =====================================
// 1. HTML ELEMENTS
// =====================================

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const finishScreen = document.getElementById("finish-screen");
const cardScreen = document.getElementById("card-screen");

const startButton = document.getElementById("start-button");
const leftButton = document.getElementById("left-button");
const rightButton = document.getElementById("right-button");

const replayButton = document.getElementById("replay-button");
const cardButton = document.getElementById("card-button");
const backButton = document.getElementById("back-button");

const scoreDisplay = document.getElementById("score");
const distanceDisplay = document.getElementById("distance");
const progressBar = document.getElementById("progress-bar");
const finalScore = document.getElementById("final-score");

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

canvas.width = 360;
canvas.height = 600;


// =====================================
// 2. GAME SETTINGS
// =====================================

const totalDistance = 346;

const speedMultiplier = 1.3;
const journeyDuration = 60 / speedMultiplier;

const roadWidth = 230;
const roadLeft = (canvas.width - roadWidth) / 2;

const numberOfLanes = 3;
const laneWidth = roadWidth / numberOfLanes;

const roadSpeed = 240 * speedMultiplier;

// Artwork sizes
const gummySize = 50;
const decorationHeight = 110;

// Tree sizes
const treeHeight = 100;
const treeWidth = 50;

// Spawn settings
const gummySpawnInterval = 0.85;
const decorationSpawnInterval = 1.1;
const snowflakeCount = 65;


// =====================================
// 3. GAME VARIABLES
// =====================================

let currentLane = 1;
let roadOffset = 0;

let gameRunning = false;
let lastTime = 0;
let elapsedTime = 0;

let score = 0;

let gummies = [];
let decorations = [];
let snowflakes = [];

let gummyTimer = 0;
let decorationTimer = 0;

const car = {

    width: 42,
    height: 80,

    x: canvas.width / 2,
    y: canvas.height - 110

};


// =====================================
// 4. LOAD YOUR DRAWINGS
// =====================================

function loadImage(filename) {

    const image = new Image();

    image.src = "assets/" + filename;

    return image;

}


// Four gummy bear colours

const gummyImages = [

    loadImage("gummy-red.png"),
    loadImage("gummy-green.png"),
    loadImage("gummy-yellow.png"),
    loadImage("gummy-purple.png")

];


// Christmas blow molds

const decorationImages = [

    loadImage("santa.png"),
    loadImage("snowman.png")

];


// =====================================
// 5. START AND RESTART GAME
// =====================================

function startGame() {

    if (gameRunning) return;

    startScreen.hidden = true;
    finishScreen.hidden = true;
    cardScreen.hidden = true;
    gameScreen.hidden = false;

    currentLane = 1;
    car.x = canvas.width / 2;

    roadOffset = 0;
    elapsedTime = 0;
    lastTime = 0;

    score = 0;

    gummies = [];
    decorations = [];
    snowflakes = [];

    gummyTimer = 0;
    decorationTimer = 0;

    scoreDisplay.textContent = 0;
    distanceDisplay.textContent = totalDistance;
    progressBar.style.width = "0%";

    createSnowflakes();


    // Fill the roadside at the start

    for (

        let y = -decorationHeight;

        y < canvas.height;

        y += roadSpeed * decorationSpawnInterval

    ) {

        spawnDecoration(y);

    }


    gameRunning = true;

    requestAnimationFrame(gameLoop);

}

startButton.addEventListener("click", startGame);
replayButton.addEventListener("click", startGame);


// =====================================
// 6. STEERING
// =====================================

function moveLeft() {

    if (gameRunning && currentLane > 0) {

        currentLane--;

    }

}


function moveRight() {

    if (gameRunning && currentLane < numberOfLanes - 1) {

        currentLane++;

    }

}


// Phone controls

leftButton.addEventListener("click", moveLeft);
rightButton.addEventListener("click", moveRight);


// Computer controls

document.addEventListener("keydown", function(event) {

    if (!gameRunning) return;


    if (event.key === "ArrowLeft") {

        event.preventDefault();

        moveLeft();

    }


    if (event.key === "ArrowRight") {

        event.preventDefault();

        moveRight();

    }

});


// =====================================
// 7. DRAW THE ROAD
// =====================================

function drawRoad() {

    // Snow-covered ground

    ctx.fillStyle = "#dce6e2";

    ctx.fillRect(
        0, 0,
        canvas.width,
        canvas.height
    );


    // Asphalt

    ctx.fillStyle = "#35383b";

    ctx.fillRect(
        roadLeft, 0,
        roadWidth,
        canvas.height
    );


    // Solid road edges

    ctx.fillStyle = "#fff5df";

    ctx.fillRect(
        roadLeft + 3,
        0, 3,
        canvas.height
    );

    ctx.fillRect(
        roadLeft + roadWidth - 6,
        0, 3,
        canvas.height
    );


    // Dashed lane markings

    ctx.fillStyle = "#bfc1bc";

    for (let lane = 1; lane < numberOfLanes; lane++) {

        const x = roadLeft + lane * laneWidth;

        for (let y = -80; y < canvas.height; y += 80) {

            ctx.fillRect(

                x - 1.5,
                y + roadOffset,

                3, 40

            );

        }

    }

}


// =====================================
// 8. UPDATE CAR POSITION
// =====================================

function updateCar(dt) {

    const targetX =

        roadLeft +
        currentLane * laneWidth +
        laneWidth / 2;


    // Smooth movement between lanes

    car.x += (targetX - car.x) *
        (1 - Math.exp(-10 * dt));

}


// =====================================
// 9. DRAW BLACK HONDA CRX
// =====================================

function drawCar() {

    const x = car.x - car.width / 2;
    const y = car.y;


    // Tires

    ctx.fillStyle = "#080808";

    ctx.fillRect(x - 4, y + 10, 8, 16);
    ctx.fillRect(x + 38, y + 10, 8, 16);

    ctx.fillRect(x - 4, y + 54, 8, 16);
    ctx.fillRect(x + 38, y + 54, 8, 16);


    // Black car body

    ctx.fillStyle = "#171719";

    ctx.fillRect(x, y, car.width, car.height);


    // Hood

    ctx.fillStyle = "#292c30";

    ctx.fillRect(x + 3, y + 3, 36, 17);


    // Front windshield

    ctx.fillStyle = "#849ca4";

    ctx.fillRect(x + 4, y + 23, 34, 16);


    // Roof

    ctx.fillStyle = "#22262b";

    ctx.fillRect(x + 4, y + 41, 34, 12);


    // Rear windshield

    ctx.fillStyle = "#667b86";

    ctx.fillRect(x + 4, y + 55, 34, 15);


    // Headlights

    ctx.fillStyle = "#fff5df";

    ctx.fillRect(x + 2, y + 2, 11, 5);
    ctx.fillRect(x + 29, y + 2, 11, 5);


    // Tail lights

    ctx.fillStyle = "#c94040";

    ctx.fillRect(x + 2, y + 73, 11, 5);
    ctx.fillRect(x + 29, y + 73, 11, 5);

}


// =====================================
// 10. GUMMY BEARS
// =====================================

function spawnGummy() {

    // Choose a random lane

    const lane = Math.floor(
        Math.random() * numberOfLanes
    );


    // Choose a random gummy bear colour

    const image = gummyImages[
        Math.floor(Math.random() * gummyImages.length)
    ];


    gummies.push({

        x: roadLeft + lane * laneWidth + laneWidth / 2,

        y: -40,

        image: image

    });

}


// Update gummy bear positions

function updateGummies(dt) {

    gummyTimer += dt;


    if (gummyTimer >= gummySpawnInterval) {

        spawnGummy();

        gummyTimer -= gummySpawnInterval;

    }


    // Move gummy bears down the road

    for (let gummy of gummies) {

        gummy.y += roadSpeed * dt;

    }


    // Check for collisions with the car

    gummies = gummies.filter(function(gummy) {

        const collision =

            Math.abs(gummy.x - car.x) <
                car.width / 2 + gummySize / 2

            && gummy.y + gummySize / 2 > car.y

            && gummy.y - gummySize / 2 <
                car.y + car.height;


        if (collision) {

            score++;

            scoreDisplay.textContent = score;

            return false;

        }


        // Remove gummies that leave the screen

        return gummy.y < canvas.height + 40;

    });

}


// Draw your gummy bear PNGs

function drawGummies() {

    for (let gummy of gummies) {

        const image = gummy.image;


        if (image.complete && image.naturalWidth > 0) {

            // Preserve original image proportions

            const scale = gummySize / Math.max(

                image.naturalWidth,
                image.naturalHeight

            );

            const width = image.naturalWidth * scale;
            const height = image.naturalHeight * scale;


            ctx.drawImage(

                image,

                gummy.x - width / 2,
                gummy.y - height / 2,

                width,
                height

            );

        } else {

            // Temporary fallback if image cannot load

            ctx.fillStyle = "#e74451";

            ctx.beginPath();

            ctx.arc(

                gummy.x,
                gummy.y,

                12,
                0,
                Math.PI * 2

            );

            ctx.fill();

        }

    }

}


// =====================================
// 11. CHRISTMAS BLOW MOLDS AND TREES
// =====================================

function spawnDecoration(y = -decorationHeight) {

    // Randomly choose a side of the road

    const leftSide = Math.random() < 0.5;


    // Randomly choose Santa or snowman

    const image = decorationImages[

        Math.floor(
            Math.random() * decorationImages.length
        )

    ];


    const leftX = roadLeft / 2;

    const rightX = canvas.width - roadLeft / 2;


    // Position of the blow mold

    const decorationX = leftSide
        ? leftX
        : rightX;


    // Position of the opposite tree

    const treeX = leftSide
        ? rightX
        : leftX;


    // Distance between roadside decorations

    const spacing =
        roadSpeed * decorationSpawnInterval;


    // Spawn the blow mold

    decorations.push({

        x: decorationX,
        y: y,

        image: image,

        type: "blowmold"

    });


    // Spawn a tree opposite the blow mold

    decorations.push({

        x: treeX,
        y: y,

        type: "tree"

    });


    // Spawn a tree between decorations on the left

    decorations.push({

        x: leftX,
        y: y - spacing / 2,

        type: "tree"

    });


    // Spawn a tree between decorations on the right

    decorations.push({

        x: rightX,
        y: y - spacing / 2,

        type: "tree"

    });

}


// Move all roadside objects

function updateDecorations(dt) {

    decorationTimer += dt;


    // Move existing decorations

    for (let decoration of decorations) {

        decoration.y += roadSpeed * dt;

    }


    // Spawn new decorations

    if (decorationTimer >= decorationSpawnInterval) {

        decorationTimer -= decorationSpawnInterval;

        spawnDecoration(

            -decorationHeight +
            decorationTimer * roadSpeed

        );

    }


    // Remove objects that leave the screen

    decorations = decorations.filter(function(decoration) {

        return decoration.y <
            canvas.height + decorationHeight;

    });

}


// =====================================
// 12. DRAW SNOW-COVERED TREES
// =====================================

function drawTree(tree) {

    ctx.save();

    ctx.translate(tree.x, tree.y);

    ctx.scale(

        treeWidth / 50,
        treeHeight / 100

    );


    // Tree trunk

    ctx.fillStyle = "#69503c";

    ctx.fillRect(-5, 78, 10, 22);


    // Bottom branches

    ctx.fillStyle = "#133d19";

    ctx.beginPath();

    ctx.moveTo(0, 25);
    ctx.lineTo(-25, 85);
    ctx.lineTo(25, 85);

    ctx.closePath();
    ctx.fill();


    // Middle branches

    ctx.fillStyle = "#20572e";

    ctx.beginPath();

    ctx.moveTo(0, 12);
    ctx.lineTo(-20, 63);
    ctx.lineTo(20, 63);

    ctx.closePath();
    ctx.fill();


    // Top branches

    ctx.fillStyle = "#327344";

    ctx.beginPath();

    ctx.moveTo(0, 0);
    ctx.lineTo(-15, 39);
    ctx.lineTo(15, 39);

    ctx.closePath();
    ctx.fill();


    // Snow on the top branches

    ctx.fillStyle = "#edf5f2";

    ctx.beginPath();

    ctx.moveTo(0, 0);
    ctx.lineTo(-10, 26);
    ctx.lineTo(-3, 22);
    ctx.lineTo(3, 27);
    ctx.lineTo(10, 26);

    ctx.closePath();
    ctx.fill();


    // Snow on the middle branches

    ctx.beginPath();

    ctx.moveTo(-16, 53);
    ctx.lineTo(-20, 63);
    ctx.lineTo(-8, 59);
    ctx.lineTo(0, 63);
    ctx.lineTo(8, 59);
    ctx.lineTo(20, 63);
    ctx.lineTo(16, 53);

    ctx.closePath();
    ctx.fill();


    // Snow on the bottom branches

    ctx.beginPath();

    ctx.moveTo(-21, 75);
    ctx.lineTo(-25, 85);
    ctx.lineTo(-12, 81);
    ctx.lineTo(0, 85);
    ctx.lineTo(12, 81);
    ctx.lineTo(25, 85);
    ctx.lineTo(21, 75);

    ctx.closePath();
    ctx.fill();


    ctx.restore();

}


// =====================================
// 13. DRAW ROADSIDE DECORATIONS
// =====================================

function drawDecorations() {

    for (let decoration of decorations) {


        // Draw programmed evergreen trees

        if (decoration.type === "tree") {

            drawTree(decoration);

            continue;

        }


        // Draw your Santa and snowman PNGs

        const image = decoration.image;


        if (!image.complete || image.naturalWidth === 0) {

            continue;

        }


        // Resize without stretching the artwork

        const scale = Math.min(

            decorationHeight / image.naturalHeight,

            (roadLeft - 8) / image.naturalWidth

        );


        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;


        ctx.save();


        // Warm illuminated blow mold effect

        ctx.shadowColor = "#fff1a6";

        ctx.shadowBlur = 15;


        ctx.drawImage(

            image,

            decoration.x - width / 2,
            decoration.y,

            width,
            height

        );


        ctx.restore();

    }

}


// =====================================
// 14. SNOWFALL
// =====================================

function createSnowflakes() {

    for (let i = 0; i < snowflakeCount; i++) {

        snowflakes.push({

            x: Math.random() * canvas.width,

            y: Math.random() * canvas.height,

            radius: 0.7 + Math.random() * 1.8,

            speed: 40 + Math.random() * 90,

            drift: Math.random() * 20 - 10,

            opacity: 0.3 + Math.random() * 0.7

        });

    }

}


// Move the snowflakes

function updateSnow(dt) {

    for (let snow of snowflakes) {

        snow.y += snow.speed * dt;

        snow.x += snow.drift * dt;


        if (snow.y > canvas.height) {

            snow.y = -5;

            snow.x = Math.random() * canvas.width;

        }


        if (snow.x < 0) {

            snow.x = canvas.width;

        }


        if (snow.x > canvas.width) {

            snow.x = 0;

        }

    }

}


// Draw the snowflakes

function drawSnow() {

    for (let snow of snowflakes) {

        ctx.fillStyle =
            `rgba(255, 255, 255, ${snow.opacity})`;


        ctx.beginPath();

        ctx.arc(

            snow.x,
            snow.y,

            snow.radius,

            0,
            Math.PI * 2

        );

        ctx.fill();

    }

}


// =====================================
// 15. DISTANCE AND PROGRESS
// =====================================

function updateProgress(dt) {

    elapsedTime += dt;


    const progress = Math.min(

        elapsedTime / journeyDuration,

        1

    );


    // Calculate remaining distance

    const remainingDistance = Math.ceil(

        totalDistance * (1 - progress)

    );


    distanceDisplay.textContent = remainingDistance;


    // Update progress bar

    progressBar.style.width =
        (progress * 100) + "%";


    // Finish the journey at 0 km

    if (progress >= 1) {

        finishGame();

    }

}


// =====================================
// 16. FINISH GAME
// =====================================

function finishGame() {

    gameRunning = false;

    finalScore.textContent = score;

    gameScreen.hidden = true;

    finishScreen.hidden = false;

}


// Open birthday card

cardButton.addEventListener("click", function() {

    finishScreen.hidden = true;

    cardScreen.hidden = false;

});


// Return to finish screen

backButton.addEventListener("click", function() {

    cardScreen.hidden = true;

    finishScreen.hidden = false;

});


// =====================================
// 17. MAIN GAME LOOP
// =====================================

function gameLoop(timestamp) {

    if (!gameRunning) return;


    if (lastTime === 0) {

        lastTime = timestamp;

    }


    // Calculate time between frames

    const dt = Math.min(

        (timestamp - lastTime) / 1000,

        0.05

    );


    lastTime = timestamp;


    // Move the road

    roadOffset += roadSpeed * dt;

    roadOffset %= 80;


    // Update game objects

    updateCar(dt);

    updateGummies(dt);

    updateDecorations(dt);

    updateSnow(dt);


    // Update distance remaining

    updateProgress(dt);


    if (!gameRunning) return;


    // Draw everything in layers

    drawRoad();

    drawDecorations();

    drawGummies();

    drawCar();

    drawSnow();


    // Continue animation

    requestAnimationFrame(gameLoop);

}
