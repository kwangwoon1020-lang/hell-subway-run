function inRect(x,y,r){ return x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h; }
function getPos(e, targetId){
  const rect = canvas.getBoundingClientRect();
  let t;
  if(e.touches && targetId != null){
    t = [...e.touches].find(tt=>tt.identifier===targetId) || e.touches[0];
  } else {
    t = e.touches ? e.touches[0] : e.changedTouches ? e.changedTouches[0] : e;
  }
  return { x:(t.clientX - rect.left)*(W/rect.width), y:(t.clientY - rect.top)*(H/rect.height) };
}
function getPosChanged(e, targetId){
  const rect = canvas.getBoundingClientRect();
  let t = [...e.changedTouches].find(tt=>tt.identifier===targetId);
  if(!t) t = e.changedTouches[0];
  return { x:(t.clientX - rect.left)*(W/rect.width), y:(t.clientY - rect.top)*(H/rect.height) };
}

function startJoystick(x, y, id){
  if(state !== 'game' || phase !== 'playing') return;
  // UI 버튼 영역(뒤로 버튼 등)은 제외
  if(btnRects.backGame && inRect(x,y,btnRects.backGame)) return;
  touch.joyActive = true;
  touch.joyId = id;
  touch.joyBaseX = x;
  touch.joyBaseY = y;
  touch.joyKnobX = x;
  touch.joyKnobY = y;
  touch.joyDX = 0;
  touch.joyDY = 0;
}
function moveJoystick(x, y, id){
  if(!touch.joyActive || touch.joyId !== id) return;
  const maxR = 60; // 반경 크게 — 더 넓게 드래그 가능
  let dx = x - touch.joyBaseX;
  let dy = y - touch.joyBaseY;
  const dist = Math.hypot(dx, dy);
  // 반경 넘어도 비율만 클램프, 놉은 시각적으로만 제한
  const ratio = Math.min(dist / maxR, 1);
  const angle = Math.atan2(dy, dx);
  touch.joyKnobX = touch.joyBaseX + Math.cos(angle) * ratio * 44;
  touch.joyKnobY = touch.joyBaseY + Math.sin(angle) * ratio * 44;
  touch.joyDX = Math.cos(angle) * ratio;
  touch.joyDY = Math.sin(angle) * ratio;
}
function endJoystick(id){
  if(id != null && touch.joyId !== id) return;
  touch.joyActive = false;
  touch.joyId = null;
  touch.joyDX = 0; touch.joyDY = 0;
  touch.joyKnobX = touch.joyBaseX;
  touch.joyKnobY = touch.joyBaseY;
}

function handleTap(x,y){
  if(state === 'title' && btnRects.start && inRect(x,y,btnRects.start)) { state = 'lineSelect'; return; }
  if(state === 'lineSelect' && btnRects.back && inRect(x,y,btnRects.back)) { state = 'title'; return; }
  if(state === 'game' && btnRects.backGame && inRect(x,y,btnRects.backGame)) {
    endJoystick(); npcs=[]; particles=[]; popTexts=[]; state='lineSelect'; return;
  }
  if(state === 'lineSelect'){
    for(const key in btnRects){
      const b = btnRects[key];
      if(b && b.unlocked && inRect(x,y,b)){ resetRun(b.index); return; }
    }
  }
  if(state === 'clear' && btnRects.next && inRect(x,y,btnRects.next)) { curLine === LINES.length - 1 ? state='title' : nextLine(); return; }
  if(state === 'gameover' && btnRects.retry && inRect(x,y,btnRects.retry)) { resetRun(curLine); return; }
  if(state === 'game') tryBoard();
}

canvas.addEventListener('mousedown', e=>{
  const p=getPos(e); handleTap(p.x,p.y); startJoystick(p.x,p.y,'mouse');
});
canvas.addEventListener('mousemove', e=>{
  if(e.buttons!==1) return; const p=getPos(e); moveJoystick(p.x,p.y,'mouse');
});
window.addEventListener('mouseup', ()=> endJoystick('mouse'));

canvas.addEventListener('touchstart', e=>{
  e.preventDefault();
  for(const t of e.changedTouches){
    const rect=canvas.getBoundingClientRect();
    const x=(t.clientX-rect.left)*(W/rect.width);
    const y=(t.clientY-rect.top)*(H/rect.height);
    // 첫 탭은 UI/탑승 처리, 조이스틱은 별도 손가락으로
    if(!touch.joyActive){
      handleTap(x,y);
      startJoystick(x,y,t.identifier);
    } else {
      handleTap(x,y);
    }
  }
}, {passive:false});

canvas.addEventListener('touchmove', e=>{
  e.preventDefault();
  for(const t of e.changedTouches){
    const rect=canvas.getBoundingClientRect();
    const x=(t.clientX-rect.left)*(W/rect.width);
    const y=(t.clientY-rect.top)*(H/rect.height);
    moveJoystick(x,y,t.identifier);
  }
}, {passive:false});

canvas.addEventListener('touchend', e=>{
  for(const t of e.changedTouches){
    endJoystick(t.identifier);
  }
});
canvas.addEventListener('touchcancel', e=>{
  for(const t of e.changedTouches) endJoystick(t.identifier);
});
window.addEventListener('keydown', e=>{
  if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A') keys.left=true;
  if(e.key==='ArrowRight'||e.key==='d'||e.key==='D') keys.right=true;
  if(e.key==='ArrowUp'||e.key==='w'||e.key==='W') keys.up=true;
  if(e.key==='ArrowDown'||e.key==='s'||e.key==='S') keys.down=true;
  if(e.key===' '||e.key==='Enter'){
    if(state === 'game') tryBoard();
    else if(state === 'title') state = 'lineSelect';
  }
});
window.addEventListener('keyup', e=>{
  if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A') keys.left=false;
  if(e.key==='ArrowRight'||e.key==='d'||e.key==='D') keys.right=false;
  if(e.key==='ArrowUp'||e.key==='w'||e.key==='W') keys.up=false;
  if(e.key==='ArrowDown'||e.key==='s'||e.key==='S') keys.down=false;
});
