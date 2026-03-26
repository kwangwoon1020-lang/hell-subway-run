function makePop(text, x, y, color='#ffeb3b'){
  popTexts.push({ text, x, y, vy:-28, life:1, color });
}
function spark(x, y, color='#ffd54a', amount=10){
  for(let i=0;i<amount;i++){
    particles.push({ x, y, vx:rand(-80,80), vy:rand(-120,-30), life:rand(0.5,1), size:rand(2,5), color });
  }
}

function updateParticles(dt){
  for(let i=particles.length-1;i>=0;i--){
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    p.life -= dt * 1.2;
    if(p.life <= 0) particles.splice(i,1);
  }
  for(let i=popTexts.length-1;i>=0;i--){
    const t = popTexts[i];
    t.y += t.vy * dt;
    t.life -= dt * 1.3;
    if(t.life <= 0) popTexts.splice(i,1);
  }
}
