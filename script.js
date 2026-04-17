// GAME SETTINGS
const TOTAL_GAME_TIME = 30;
const TOTAL_ROUND_TIME = 5;
const MAX_LOCAL_SCORES = 5;
const MAX_SCOREBOARD_SCORES = 10;

// GAME STATE
let score = 0;
let gameTime = TOTAL_GAME_TIME;
let roundTime = TOTAL_ROUND_TIME;
let gameInterval = null;
let roundInterval = null;
let gameRunning = false;
let currentPlayer = "";

// DOM
const playerNameInput = document.getElementById("playerName");
const startBtn = document.getElementById("startBtn");
const submitBtn = document.getElementById("submitBtn");
const scoreDisplay = document.getElementById("score");
const gameTimerDisplay = document.getElementById("gameTimer");
const roundTimerDisplay = document.getElementById("roundTimer");
const gameArea = document.getElementById("gameArea");
const target = document.getElementById("target");
const message = document.getElementById("message");
const scoreList = document.getElementById("scoreList");
const localScoresContainer = document.getElementById("localScores");

// IMAGE PATHS
const backgrounds = [
  "img/bg1.jpg",
  "img/bg2.jpg",
  "img/bg3.jpg"
];

const animalImage = "img/animal.png";

// INITIAL SETUP
target.src = animalImage;
renderScoreboard();
renderLocalScores();

// EVENTS
startBtn.addEventListener("click", startGame);
submitBtn.addEventListener("click", submitScore);
target.addEventListener("click", handleTargetClick);

// FUNCTIONS

function startGame() {
  if (gameRunning) return;

  currentPlayer = playerNameInput.value.trim();

  if (!currentPlayer) {
    message.innerText = "Please enter your name first.";
    return;
  }

  resetGameState();
  gameRunning = true;

  startBtn.disabled = true;
  submitBtn.disabled = true;
  playerNameInput.disabled = true;

  target.style.display = "block";
  target.style.mixBlendMode = "multiply";

  setBackgroundByScore();
  moveTarget();

  message.innerText = `Good luck, ${currentPlayer}! Find the animal.`;

  gameInterval = setInterval(updateGameTimer, 1000);
  roundInterval = setInterval(updateRoundTimer, 1000);
}

function resetGameState() {
  clearInterval(gameInterval);
  clearInterval(roundInterval);

  score = 0;
  gameTime = TOTAL_GAME_TIME;
  roundTime = TOTAL_ROUND_TIME;

  updateDisplays();
}

function updateDisplays() {
  scoreDisplay.innerText = score;
  gameTimerDisplay.innerText = gameTime;
  roundTimerDisplay.innerText = roundTime;
}

function updateGameTimer() {
  gameTime--;
  gameTimerDisplay.innerText = gameTime;

  if (gameTime <= 0) {
    endGame();
  }
}

function updateRoundTimer() {
  roundTime--;
  roundTimerDisplay.innerText = roundTime;

  if (roundTime <= 0) {
    moveTarget();
    roundTime = TOTAL_ROUND_TIME;
    roundTimerDisplay.innerText = roundTime;
    setBackgroundByScore();
  }
}

function handleTargetClick() {
  if (!gameRunning) return;

  score++;
  scoreDisplay.innerText = score;

  moveTarget();
  setBackgroundByScore();
}

function moveTarget() {
  const targetSize = getTargetSize();

  target.style.width = `${targetSize}px`;

  const maxX = gameArea.clientWidth - targetSize;
  const maxY = gameArea.clientHeight - targetSize;

  const randomX = Math.max(0, Math.floor(Math.random() * maxX));
  const randomY = Math.max(0, Math.floor(Math.random() * maxY));

  target.style.left = `${randomX}px`;
  target.style.top = `${randomY}px`;
}

function getTargetSize() {
  if (score < 8) return 90;
  if (score < 16) return 70;
  return 55;
}

function setBackgroundByScore() {
  let bgIndex = 0;

  if (score >= 16) {
    bgIndex = 2;
  } else if (score >= 8) {
    bgIndex = 1;
  }

  gameArea.style.backgroundImage = `url('${backgrounds[bgIndex]}')`;
}

function endGame() {
  gameRunning = false;

  clearInterval(gameInterval);
  clearInterval(roundInterval);

  target.style.display = "none";

  startBtn.disabled = false;
  submitBtn.disabled = false;
  playerNameInput.disabled = false;

  roundTimerDisplay.innerText = 0;
  gameTimerDisplay.innerText = 0;

  message.innerText = `Game over! Score: ${score}`;
}

function submitScore() {
  if (gameRunning) {
    message.innerText = "Finish the game before submitting your score.";
    return;
  }

  if (!currentPlayer) {
    message.innerText = "No player name found.";
    return;
  }

  const entry = {
    name: currentPlayer,
    score: score,
    date: new Date().toLocaleString()
  };

  saveToScoreboard(entry);
  saveToLocalScores(entry);

  renderScoreboard();
  renderLocalScores();

  submitBtn.disabled = true;
  message.innerText = `Score submitted for ${currentPlayer}.`;
}

function saveToScoreboard(entry) {
  const scores = getStoredData("animalGameScoreboard");

  scores.push(entry);
  scores.sort((a, b) => b.score - a.score);

  localStorage.setItem(
    "animalGameScoreboard",
    JSON.stringify(scores.slice(0, MAX_SCOREBOARD_SCORES))
  );
}

function saveToLocalScores(entry) {
  const allLocalScores = getStoredData("animalGameLocalScores");

  allLocalScores.unshift(entry);

  localStorage.setItem(
    "animalGameLocalScores",
    JSON.stringify(allLocalScores.slice(0, MAX_LOCAL_SCORES))
  );
}

function renderScoreboard() {
  const scores = getStoredData("animalGameScoreboard");

  scoreList.innerHTML = "";

  if (scores.length === 0) {
    scoreList.innerHTML = "<li>No scores yet.</li>";
    return;
  }

  scores.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.name} — ${item.score}`;
    scoreList.appendChild(li);
  });
}

function renderLocalScores() {
  const localScores = getStoredData("animalGameLocalScores");

  localScoresContainer.innerHTML = "";

  if (localScores.length === 0) {
    localScoresContainer.innerHTML = "<p>No previous results yet.</p>";
    return;
  }

  localScores.forEach((item) => {
    const div = document.createElement("div");
    div.className = "local-score-item";
    div.textContent = `${item.name} — ${item.score} points — ${item.date}`;
    localScoresContainer.appendChild(div);
  });
}

function getStoredData(key) {
  const raw = localStorage.getItem(key);

  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}
