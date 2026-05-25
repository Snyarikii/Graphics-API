const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const tileSize = 50;

// APPLICATION STAGE (Initialization)
// Defining scene state, grid structures, variables, and player data.
// Maze layout (1 = wall, 0 = path)
const maze = [
 [1,1,1,1,1,1,1,1,1,1],
 [1,0,0,0,1,0,0,0,0,1],
 [1,0,1,0,1,0,1,1,0,1],
 [1,0,1,0,0,0,0,1,0,1],
 [1,0,1,1,1,1,0,1,0,1],
 [1,0,0,0,0,1,0,0,0,1],
 [1,1,1,1,0,1,1,1,0,1],
 [1,0,0,1,0,0,0,1,0,1],
 [1,0,0,0,0,1,0,0,0,1],
 [1,1,1,1,1,1,1,1,1,1]
];

//Player object coordinates
let player = { x: 1, y: 1 };

//Enemy object coordinates
let enemy = { x: 8, y: 8 };

//Enemy speed pacing variables
let lastEnemyMoveTime = 0;
const enemyMoveDelay = 350; 

//Handle keyboard input (Application Input Processing)
document.addEventListener("keydown", (e) => {
    let newX = player.x;
    let newY = player.y;

    if (e.key === "ArrowUp") newY--;
    if (e.key === "ArrowDown") newY++;
    if (e.key === "ArrowLeft") newX--;
    if (e.key === "ArrowRight") newX++;

    //Checking wall collision 
    if (maze[newY][newX] === 0) {
        player.x = newX;
        player.y = newY;
    }
});

//Breadth-First Search for pathfinding from enemy to player
function getNextBfsStep(start, target) {
    let queue = [ [start.x, start.y, []] ];
    let visited = Array.from({ length: maze.length }, () => Array(maze[0].length).fill(false));
    visited[start.y][start.x] = true;

    //moves
    const directions = [
        {x: 0, y: -1}, // Up
        {x: 0, y: 1},  // Down
        {x: -1, y: 0}, // Left
        {x: 1, y: 0}   // Right
    ];

    while (queue.length > 0) {
        let [cx, cy, path] = queue.shift();

        //If player found, return the coordinates of first step in our path
        if (cx === target.x && cy === target.y) {
            return path.length > 0 ? path[0] : start;
        }

        for (let dir of directions) {
            let nx = cx + dir.x;
            let ny = cy + dir.y;

            //Ensure the grid tile is valid, open path, and unvisited
            if (ny >= 0 && ny < maze.length && nx >= 0 && nx < maze[0].length) {
                if (maze[ny][nx] === 0 && !visited[ny][nx]) {
                    visited[ny][nx] = true;
                    //Append this step to the path history for this branch
                    queue.push([nx, ny, [...path, {x: nx, y: ny}]]);
                }
            }
        }
    }
    return start; //Fallback to standing still if no path physically exists
}
//MAIN LOOP
function gameLoop(currentTime) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //Application Stage
    //Time-based pacing: Triggers enemy steps completely independently of player inputs
    if (currentTime - lastEnemyMoveTime > enemyMoveDelay) {
        
        //Call the BFS function to get next step toward player
        let nextStep = getNextBfsStep(enemy, player);
        
        enemy.x = nextStep.x;
        enemy.y = nextStep.y;

        lastEnemyMoveTime = currentTime;
    }

    //Collision Detection ... if enemy has caught player
    if (player.x === enemy.x && player.y === enemy.y) {
        alert("Game Over! You have been caught.");
        player = { x: 1, y: 1 };
        enemy = { x: 8, y: 8 };
    }

    //Geometry Stage (Coordinate Transformation)
    let renderedGridElements = [];
    for (let y = 0; y < maze.length; y++) {
        for (let x = 0; x < maze[y].length; x++) {
            renderedGridElements.push({
                screenX: x * tileSize,
                screenY: y * tileSize,
                isWall: maze[y][x] === 1
            });
        }
    }

    //Transform player grid space position into pixel screen space position
    let playerRenderX = player.x * tileSize + 10;
    let playerRenderY = player.y * tileSize + 10;
    let playerSize = tileSize - 20;

    //Transform enemy grid space position into pixel screen space position
    let enemyRenderX = enemy.x * tileSize + 10;
    let enemyRenderY = enemy.y * tileSize + 10;
    let enemySize = tileSize - 20;

    //Rasterization Stage
    //Dropping concrete visual data directly onto the canvas context pixel display buffer.
    //Maze
    for (let i = 0; i < renderedGridElements.length; i++) {
        let tile = renderedGridElements[i];
        ctx.fillStyle = tile.isWall ? "white" : "#333";
        ctx.fillRect(tile.screenX, tile.screenY, tileSize, tileSize);
    }

    //Player
    ctx.fillStyle = "lime";
    ctx.fillRect(playerRenderX, playerRenderY, playerSize, playerSize);

    //Enemy
    ctx.fillStyle = "red";
    ctx.fillRect(enemyRenderX, enemyRenderY, enemySize, enemySize);

    requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);