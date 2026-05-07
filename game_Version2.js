// Canvas setup - Responsive
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size based on device
function resizeCanvas() {
    const container = canvas.parentElement;
    const maxWidth = Math.min(container.clientWidth - 20, 500);
    const maxHeight = window.innerHeight * 0.5;
    
    canvas.width = maxWidth;
    canvas.height = maxWidth / 2;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => {
    setTimeout(resizeCanvas, 100);
});

// Game objects
const paddleWidth = 10;
const paddleHeight = 60;
const ballSize = 6;
const ballSpeed = 4;

let playerScore = 0;
let computerScore = 0;
let gameRunning = false;

// Player paddle (left side)
const player = {
    x: 15,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 6
};

// Computer paddle (right side)
const computer = {
    x: canvas.width - 25,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    vx: ballSpeed,
    vy: ballSpeed,
    size: ballSize,
    speed: ballSpeed
};

// Touch and button controls
let upPressed = false;
let downPressed = false;
let touchStartY = 0;
let touchEndY = 0;

const upBtn = document.getElementById('upBtn');
const downBtn = document.getElementById('downBtn');
const pauseBtn = document.getElementById('pauseBtn');

// Button events
upBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    upPressed = true;
});

upBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    upPressed = false;
});

downBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    downPressed = true;
});

downBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    downPressed = false;
});

pauseBtn.addEventListener('click', () => {
    gameRunning = !gameRunning;
    pauseBtn.textContent = gameRunning ? '⏸ PAUSE' : '▶ PLAY';
});

// Canvas swipe detection
canvas.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, false);

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    touchEndY = e.touches[0].clientY;
    
    const diff = touchStartY - touchEndY;
    if (Math.abs(diff) > 5) {
        if (diff > 0) {
            upPressed = true;
            downPressed = false;
        } else {
            downPressed = true;
            upPressed = false;
        }
    }
}, false);

canvas.addEventListener('touchend', () => {
    upPressed = false;
    downPressed = false;
}, false);

// Update player paddle position
function updatePlayer() {
    if (upPressed) {
        player.y = Math.max(0, player.y - player.speed);
    }
    if (downPressed) {
        player.y = Math.min(canvas.height - player.height, player.y + player.speed);
    }
}

// Update computer paddle with AI
function updateComputer() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;
    const diff = ballCenter - computerCenter;
    
    if (Math.abs(diff) > 8) {
        if (diff > 0) {
            computer.y = Math.min(canvas.height - computer.height, computer.y + computer.speed);
        } else {
            computer.y = Math.max(0, computer.y - computer.speed);
        }
    }
}

// Update ball position
function updateBall() {
    ball.x += ball.vx;
    ball.y += ball.vy;
    
    // Top and bottom wall collision
    if (ball.y - ball.size < 0 || ball.y + ball.size > canvas.height) {
        ball.vy = -ball.vy;
        ball.y = Math.max(ball.size, Math.min(canvas.height - ball.size, ball.y));
    }
    
    // Paddle collision detection
    checkPaddleCollision(player);
    checkPaddleCollision(computer);
    
    // Out of bounds - scoring
    if (ball.x - ball.size < 0) {
        computerScore++;
        document.getElementById('computerScore').textContent = computerScore;
        resetBall();
    } else if (ball.x + ball.size > canvas.width) {
        playerScore++;
        document.getElementById('playerScore').textContent = playerScore;
        resetBall();
    }
}

// Check collision between ball and paddle
function checkPaddleCollision(paddle) {
    if (
        ball.x - ball.size < paddle.x + paddle.width &&
        ball.x + ball.size > paddle.x &&
        ball.y - ball.size < paddle.y + paddle.height &&
        ball.y + ball.size > paddle.y
    ) {
        ball.vx = -ball.vx;
        
        const hitPos = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
        ball.vy += hitPos * 3;
        
        const currentSpeed = Math.sqrt(ball.vx ** 2 + ball.vy ** 2);
        if (currentSpeed < ball.speed * 1.3) {
            ball.vx = (ball.vx / currentSpeed) * (currentSpeed + 0.3);
            ball.vy = (ball.vy / currentSpeed) * (currentSpeed + 0.3);
        }
        
        ball.x = paddle === player ? 
            Math.max(ball.x, paddle.x + paddle.width + ball.size) :
            Math.min(ball.x, paddle.x - ball.size);
    }
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.vx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.vy = (Math.random() - 0.5) * ball.speed;
}

// Draw functions
function drawPaddle(paddle) {
    ctx.fillStyle = '#00ff00';
    ctx.shadowColor = 'rgba(0, 255, 0, 0.7)';
    ctx.shadowBlur = 10;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.shadowColor = 'transparent';
}

function drawBall() {
    ctx.fillStyle = '#00ff00';
    ctx.shadowColor = 'rgba(0, 255, 0, 0.7)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(0, 255, 0, 0.2)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawPauseText() {
    if (!gameRunning) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold ' + Math.max(16, canvas.width / 15) + 'px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 255, 0, 0.7)';
        ctx.shadowBlur = 10;
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2 - 20);
        
        ctx.font = Math.max(12, canvas.width / 25) + 'px Arial';
        ctx.fillText('Tap PLAY to continue', canvas.width / 2, canvas.height / 2 + 20);
        ctx.shadowColor = 'transparent';
    }
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw game elements
    drawCenterLine();
    drawPaddle(player);
    drawPaddle(computer);
    drawBall();
    
    // Update game state if running
    if (gameRunning) {
        updatePlayer();
        updateComputer();
        updateBall();
    }
    
    // Draw pause overlay if paused
    drawPauseText();
    
    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();