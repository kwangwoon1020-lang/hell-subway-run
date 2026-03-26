function resetRun(lineIndex){
  curLine = lineIndex;
  score = 0;
  lives = 2;
  timeLeft = Math.max(20, 30 - curLine); // 1호=30초, 9호=21초
  frame = 0;
  phase = 'arriving';
  phaseTimer = 0;
  trainOffsetX = W + 40;
  departingOffsetX = 0;
  boardedDoorIndex = 0;
  px = W/2;
  py = PLAYER_START_Y();
  pvx = 0;
  pvy = 0;
  npcs = [];
  particles = [];
  popTexts = [];
  hitCooldown = 0;
  spawnTimer = 0;
  timerAcc = 0;
  endJoystick();
  state = 'game';
}

function nextLine(){
  const next = curLine + 1;
  if(next >= LINES.length){
    state = 'title';
    clearedLines = LINES.length;
    return;
  }
  resetRun(next);
}

function updateGame(dt){
  frame++;
  if(hitCooldown > 0) hitCooldown -= dt;
  phaseTimer += dt;

  if(phase === 'arriving'){
    const t = clamp(phaseTimer / 1.0, 0, 1);
    trainOffsetX = (1 - easeOutCubic(t)) * (W + 40);
    if(t >= 1){
      trainOffsetX = 0;
      phase = 'opening';
      phaseTimer = 0;
    }
  } else if(phase === 'opening'){
    if(phaseTimer >= 0.8){
      phase = 'playing';
      phaseTimer = 0;
      // 첫 웨이브: 우르르 — 2회 연속 스폰
      spawnWave();
      spawnWave();
    }
  } else if(phase === 'playing'){
    timerAcc += dt;
    if(timerAcc >= 1){
      timerAcc -= 1;
      timeLeft--;
      if(timeLeft <= 0) state = 'gameover';
    }
    spawnTimer += dt * 1000;
    const interval = Math.max(160, 620 - curLine * 52); // 9호선=160ms 초고속
    if(spawnTimer >= interval){
      spawnTimer = 0;
      spawnWave();
    }
    updatePlayer(dt);
    updateNPCs(dt);
    // 플레이어가 문 영역에 있으면 자동 탑승 (클릭 없이도 탑승 가능)
    tryBoard();
  } else if(phase === 'boarded'){
    updateParticles(dt);
    if(phaseTimer >= 1.0){
      state = 'clear';
      return;
    }
  }

  updateParticles(dt);
}

let last = 0;
function loop(ts){
  requestAnimationFrame(loop);
  const dt = Math.min((ts - last) / 1000, 0.05);
  last = ts;
  if(state === 'game') updateGame(dt);
  render();
}

loadImages(()=> requestAnimationFrame(loop));
