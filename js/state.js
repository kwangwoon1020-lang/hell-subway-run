let state = 'title';
let curLine = 0;
let clearedLines = 0;
let score = 0;
let lives = 3;
let timeLeft = 30;
let frame = 0;
let phase = 'arriving';
let phaseTimer = 0;
let trainOffsetX = 0;
let departingOffsetX = 0;
let boardedDoorIndex = 0;
let px = W/2;
let py = PLAYER_START_Y();
let pvx = 0;
let pvy = 0;
let hitCooldown = 0;
let spawnTimer = 0;
let timerAcc = 0;
let npcs = [];
let particles = [];
let popTexts = [];
let btnRects = {};

function getTrainX(){ return trainOffsetX - departingOffsetX; }
