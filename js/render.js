function drawCharImg(key, x, y, h, alpha=1, scale=1){
  if(!imgOk(key)) return;
  const img = IMG[key];
  const drawH = h * scale;
  const drawW = drawH * (img.naturalWidth / img.naturalHeight);
  const footOffset = 4;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x - drawW/2, y - drawH + footOffset, drawW, drawH);
  ctx.restore();
}

function drawBg(){
  if(imgOk('bgPlatform')) ctx.drawImage(IMG.bgPlatform, 0, 0, W, H);
  else {
    ctx.fillStyle = '#ddd';
    ctx.fillRect(0,0,W,H);
  }
  const line = L();
  ctx.fillStyle = hexToRgba(line.color, 0.14);
  ctx.fillRect(0, 0, W, H * 0.095);
  ctx.fillStyle = hexToRgba(line.color, 0.07);
  ctx.fillRect(0, H * 0.095, W, H * 0.04);
}

function drawStationBack(){
  const line = L();
  ctx.fillStyle = hexToRgba(line.color, 0.88);
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.floor(W * 0.042)}px Arial`;
  ctx.textAlign = 'center';
  ctx.fillText(`${line.name} 승강장`, W/2, 29);
  ctx.textAlign = 'right';
  if(phase === 'playing') ctx.fillText(`남은시간 ${timeLeft}s`, W - 12, 29);
  ctx.textAlign = 'left';
}

function drawTrain(){
  const x = getTrainX();
  const y = TRAIN_Y();
  const w = TRAIN_W();
  const h = TRAIN_HH();
  let key = 'trainClosed';
  if(phase === 'opening' || phase === 'playing' || phase === 'boarded') key = 'trainOpen';
  if(imgOk(key)) ctx.drawImage(IMG[key], x, y, w, h);

  if(phase === 'playing' || phase === 'boarded'){
    const zones = getDoorZones();
    zones.forEach((z, idx)=>{
      const boardY2 = TRAIN_Y() + TRAIN_HH() + 80;
      const active = px >= z.x && px <= z.x + z.w && py <= boardY2;
      const boarded = phase === 'boarded' && boardedDoorIndex === idx;
      ctx.strokeStyle = boarded ? 'rgba(124,255,122,0.98)' : active ? 'rgba(124,255,122,0.82)' : 'rgba(255,255,255,0.04)';
      ctx.lineWidth = boarded ? 4 : active ? 3 : 1;
      ctx.strokeRect(z.x, z.y, z.w, z.h);
    });
  }
}

function drawHUD(){
  // 점수 — 좌상단
  ctx.textAlign = 'left';
  ctx.fillStyle = '#111';
  ctx.font = `bold ${Math.floor(W * 0.05)}px Arial`;
  ctx.fillText(`점수 ${score}`, 14, H * 0.33);
  // 하트 — 좌하단
  const heartSize = Math.floor(W * 0.055);
  ctx.font = `${heartSize}px Arial`;
  ctx.textAlign = 'left';
  const heartY = H - 18;
  for(let i=0;i<lives;i++){
    ctx.fillText('❤️', 14 + i * (heartSize + 4), heartY);
  }
}

function drawPlayer(){
  const h = PLAYER_H();
  let drawPy = py, alpha = 1;
  if(phase === 'boarded'){
    const t = Math.min(phaseTimer / 0.85, 1);
    const ease = t * t;
    drawPy = py + (TRAIN_Y() + TRAIN_HH() * 0.4 - py) * ease;
    alpha = 1 - ease * 0.9;
  }
  if(imgOk('player')) drawCharImg('player', px, drawPy, h, alpha, 1);
  else {
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = '#4FC3F7'; ctx.fillRect(px-10, drawPy-34, 20, 24);
    ctx.fillStyle = '#F5C39B'; ctx.beginPath(); ctx.arc(px, drawPy-40, 10, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
}

function drawNPCSprite(n){
  const h = H * 0.125;
  const alpha = n.hit ? 0.55 : 1;
  const key = getNPCImageKey(n.type);
  // 크기: size 값을 그대로 스케일로 사용 (big=1.55, huge=2.0, tank=1.3 등)
  const sc = n.size;
  if(imgOk(key)) drawCharImg(key, n.x, n.y, h, alpha, sc);
}

function drawParticles(){
  for(const p of particles){
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.size), Math.round(p.size));
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for(const t of popTexts){
    ctx.globalAlpha = Math.max(0, t.life);
    ctx.fillStyle = '#000';
    ctx.font = `bold ${Math.floor(W * 0.05)}px Arial`;
    ctx.fillText(t.text, t.x + 2, t.y + 2);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

function drawBoardedOverlay(){
  if(phase !== 'boarded') return;
  const t = Math.min(phaseTimer / 0.4, 1);
  const a = t < 0.5 ? t * 0.35 : (1-t) * 0.35;
  ctx.fillStyle = `rgba(124,255,122,${a})`; ctx.fillRect(0,0,W,H);
}

function drawGameBackButton(){
  const x=14,y=8,w=88,h=36;
  btnRects.backGame = { x,y,w,h };
  ctx.fillStyle = 'rgba(7,20,35,0.85)';
  rr(x,y,w,h,12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.floor(W * 0.038)}px Arial`;
  ctx.fillText('← 뒤로', x+w/2, y+h/2+1);
  ctx.textBaseline = 'alphabetic';
}

function drawControls(){
  if(phase !== 'playing') return;
  const margin = 24;
  const baseR = 46, knobR = 20;
  // 우하단 기본 위치
  const defX = W - margin - baseR;
  const defY = H - margin - baseR - 80; // 하트 위 공간 확보
  btnRects.joy = { x: defX-baseR-20, y: defY-baseR-20, w:(baseR+20)*2, h:(baseR+20)*2 };

  // 터치 중이면 실제 터치 위치, 아니면 기본 위치
  const bx = touch.joyActive ? touch.joyBaseX : defX;
  const by = touch.joyActive ? touch.joyBaseY : defY;
  const kx = touch.joyActive ? touch.joyKnobX : defX;
  const ky = touch.joyActive ? touch.joyKnobY : defY;

  ctx.save();
  // 기준 원 (항상 표시)
  ctx.globalAlpha = touch.joyActive ? 0.32 : 0.18;
  ctx.fillStyle = '#1a2d45';
  ctx.beginPath(); ctx.arc(bx, by, baseR, 0, Math.PI*2); ctx.fill();
  ctx.globalAlpha = touch.joyActive ? 0.45 : 0.22;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx, by, baseR, 0, Math.PI*2); ctx.stroke();
  // 놉 (항상 표시)
  ctx.globalAlpha = touch.joyActive ? 0.80 : 0.35;
  ctx.fillStyle = '#d8f4ff';
  ctx.beginPath(); ctx.arc(kx, ky, knobR, 0, Math.PI*2); ctx.fill();
  ctx.globalAlpha = touch.joyActive ? 0.50 : 0.20;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(kx, ky, knobR, 0, Math.PI*2); ctx.stroke();
  ctx.restore();
}

function drawGame(){
  ctx.clearRect(0,0,W,H);
  drawBg();
  drawTrain();
  drawStationBack();
  drawGameBackButton();
  for(const n of npcs) drawNPCSprite(n);
  drawPlayer();
  drawParticles();
  drawHUD();
  drawControls();
  drawBoardedOverlay();
}

function drawTitle(){
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0, '#0B2D63');
  g.addColorStop(1, '#08111F');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);
  if(imgOk('startBg')){
    const img = IMG.startBg;
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    ctx.globalAlpha = 0.20;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#EAF6FF';
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.floor(W * 0.11)}px Arial`;
  ctx.fillText('지하철 런', W/2, H * 0.45);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.floor(W * 0.046)}px Arial`;
  ctx.fillText('출근길 인파를 뚫고 탑승하라!', W/2, H * 0.5);
  const bx = W * 0.15, by = H * 0.82, bw = W * 0.70, bh = 62;
  btnRects = { start: { x: bx, y: by, w: bw, h: bh } };
  ctx.fillStyle = '#0052A4';
  rr(bx,by,bw,bh,18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.floor(W * 0.075)}px Arial`;
  ctx.textBaseline = 'middle';
  ctx.fillText('START', W/2, by + bh/2);
  ctx.textBaseline = 'alphabetic';
}

function drawBackButton(){
  const x=14,y=14,w=88,h=36;
  btnRects.back = { x,y,w,h };
  ctx.fillStyle = 'rgba(10,22,35,0.82)';
  rr(x,y,w,h,12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.floor(W * 0.038)}px Arial`;
  ctx.fillText('← 뒤로', x+w/2, y+h/2+1);
  ctx.textBaseline = 'alphabetic';
}

function drawLineSelect(){
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#101721'); g.addColorStop(1,'#1B2430');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  if(imgOk('startBg')){
    const img=IMG.startBg, sc=Math.max(W/img.naturalWidth,H/img.naturalHeight);
    ctx.globalAlpha=0.12;
    ctx.drawImage(img,(W-img.naturalWidth*sc)/2,(H-img.naturalHeight*sc)/2,img.naturalWidth*sc,img.naturalHeight*sc);
    ctx.globalAlpha=1;
  }
  ctx.fillStyle='#fff'; ctx.textAlign='center';
  ctx.font=`bold ${Math.floor(W*0.08)}px Arial`; ctx.fillText('노선 선택',W/2,72);
  ctx.fillStyle='#B8C7D9'; ctx.font=`bold ${Math.floor(W*0.038)}px Arial`;
  ctx.fillText('1호선부터 차례대로 도전!',W/2,106);
  btnRects={}; drawBackButton();
  const padX=18,top=130,itemH=54,gap=10;
  const diffLabel=['Easy','Easy','Normal','Normal','Normal','Hard','Hard','Expert','Expert'];
  const diffCol  =['#4CAF50','#4CAF50','#FF9800','#FF9800','#FF9800','#F44336','#F44336','#9C27B0','#9C27B0'];
  for(let i=0;i<LINES.length;i++){
    const item=LINES[i];
    const x=padX, y=top+i*(itemH+gap), w=W-padX*2;
    const unlocked=i<=clearedLines, isCurrent=i===clearedLines;
    btnRects['line_'+i]={x,y,w,h:itemH,unlocked,index:i};
    if(isCurrent){
      ctx.fillStyle=item.color; rr(x,y,w,itemH,14); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.65)'; ctx.lineWidth=2.5;
      rr(x,y,w,itemH,14); ctx.stroke();
    } else if(unlocked){
      ctx.fillStyle=hexToRgba(item.color,0.48); rr(x,y,w,itemH,14); ctx.fill();
    } else {
      ctx.fillStyle='#252F3A'; rr(x,y,w,itemH,14); ctx.fill();
    }
    ctx.fillStyle=unlocked?item.dark:'#3a424d';
    ctx.beginPath(); ctx.arc(x+34,y+itemH/2,15,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font=`bold ${Math.floor(W*0.036)}px Arial`;
    ctx.textAlign='center'; ctx.fillText(String(item.no),x+34,y+itemH/2+5);
    ctx.textAlign='left'; ctx.fillStyle=unlocked?'#fff':'#5A6672';
    ctx.font=`bold ${Math.floor(W*0.04)}px Arial`;
    ctx.fillText(item.name,x+58,y+itemH/2+5);
    const tw=56,th2=20,tx2=x+w*0.44;
    ctx.fillStyle=diffCol[i]; ctx.globalAlpha=unlocked?0.9:0.3;
    rr(tx2,y+itemH/2-10,tw,th2,5); ctx.fill(); ctx.globalAlpha=1;
    ctx.fillStyle='#fff'; ctx.font=`bold ${Math.floor(W*0.028)}px Arial`;
    ctx.textAlign='center'; ctx.fillText(diffLabel[i],tx2+tw/2,y+itemH/2+4);
    ctx.textAlign='right'; ctx.font=`bold ${Math.floor(W*0.038)}px Arial`;
    if(isCurrent){
      ctx.fillStyle='#fff'; ctx.fillText('도전하기',x+w-14,y+itemH/2+5);
    } else if(unlocked){
      ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.fillText('✓ 클리어',x+w-14,y+itemH/2+5);
    } else {
      ctx.fillStyle='#5A6672'; ctx.fillText('잠김',x+w-14,y+itemH/2+5);
    }
  }
}

function drawClear(){
  drawGame();
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0,0,W,H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7CFF7A'; ctx.font = `bold ${Math.floor(W*0.13)}px Arial`;
  ctx.fillText('CLEAR!', W/2, H*0.40);
  ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.floor(W*0.052)}px Arial`;
  ctx.fillText(`${L().name} 탑승 성공!`, W/2, H*0.49);
  const bx=W*0.18, by=H*0.64, bw=W*0.64, bh=58;
  btnRects = { next:{x:bx,y:by,w:bw,h:bh} };
  ctx.fillStyle = L().color; rr(bx,by,bw,bh,16); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.floor(W*0.06)}px Arial`;
  ctx.textBaseline = 'middle';
  ctx.fillText(curLine===LINES.length-1?'처음으로':'다음 호선', W/2, by+bh/2);
  ctx.textBaseline = 'alphabetic';
}

function drawGameOver(){
  drawGame();
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#FF6B6B';
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.floor(W * 0.10)}px Arial`;
  ctx.fillText('GAME OVER', W/2, H * 0.34);
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.floor(W * 0.045)}px Arial`;
  ctx.fillText('출근길 탑승 실패...', W/2, H * 0.41);
  const bx=W*0.18, by=H*0.62, bw=W*0.64, bh=58;
  btnRects = { retry: { x:bx, y:by, w:bw, h:bh } };
  ctx.fillStyle = '#263238'; rr(bx,by,bw,bh,16); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.floor(W * 0.06)}px Arial`;
  ctx.textBaseline = 'middle';
  ctx.fillText('다시 하기', W/2, by + bh/2);
  ctx.textBaseline = 'alphabetic';
}

function render(){
  ctx.clearRect(0,0,W,H);
  if(state === 'title') drawTitle();
  else if(state === 'lineSelect') drawLineSelect();
  else if(state === 'game') drawGame();
  else if(state === 'clear') drawClear();
  else if(state === 'gameover') drawGameOver();
}
