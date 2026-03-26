function hitPlayer(){
  if(hitCooldown > 0 || phase !== 'playing') return;
  hitCooldown = 0.9;
  lives--;
  spark(px, py - 10, '#ff6b6b', 14);
  makePop('앗!', px, py - 20, '#ff6b6b');
  pvx *= 0.3;
  pvy = Math.max(60, pvy * 0.1 + 60);
  if(lives <= 0) state = 'gameover';
}

function updatePlayer(dt){
  if(phase !== 'playing') return;
  const keyX = (keys.left?-1:0) + (keys.right?1:0);
  const keyY = (keys.up?-1:0) + (keys.down?1:0);
  let moveX = keyX !== 0 ? keyX : touch.joyDX;
  let moveY = keyY !== 0 ? keyY : touch.joyDY;
  moveX = clamp(moveX, -1, 1);
  moveY = clamp(moveY, -1, 1);
  const tvx = moveX * PSPEED;
  const tvy = moveY * PSPEED * 0.82;
  pvx += (tvx - pvx) * 0.32;  // 관성 줄임 — 더 즉각 반응
  pvy += (tvy - pvy) * 0.30;
  px = clamp(px + pvx * dt, 18, W - 18);
  py = clamp(py + pvy * dt, TRAIN_Y() + TRAIN_HH() + 22, H * 0.92);
}

function tryBoard(){
  if(phase !== 'playing') return;
  const boardY = TRAIN_Y() + TRAIN_HH() + 80;
  if(py > boardY) return;
  const zones = getDoorZones();
  for(let i=0;i<zones.length;i++){
    const z = zones[i];
    if(px >= z.x && px <= z.x + z.w){
      boardedDoorIndex = i;
      phase = 'boarded';
      phaseTimer = 0;
      score += 300;
      clearedLines = Math.max(clearedLines, curLine + 1);
      spark(px, py, '#7CFF7A', 22);
      spark(px, py - 15, '#ffffff', 8);
      return;
    }
  }
}
