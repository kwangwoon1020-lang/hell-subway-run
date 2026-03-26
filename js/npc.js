function getDoorZones(){
  const tx = getTrainX();
  const ty = TRAIN_Y();
  const tw = TRAIN_W();
  const th = TRAIN_HH();
  return [
    { x: tx + tw * 0.074, y: ty + th * 0.054, w: tw * 0.190, h: th * 0.907 },
    { x: tx + tw * 0.345, y: ty + th * 0.054, w: tw * 0.320, h: th * 0.907 },
    { x: tx + tw * 0.735, y: ty + th * 0.054, w: tw * 0.198, h: th * 0.907 },
  ];
}

function getNPCImageKey(type){
  if(type==='phone') return 'npcPhone';
  if(type==='runner'||type==='zigzag') return 'npcRunner';
  if(type==='woman'||type==='split') return 'npcWoman';
  return 'npcNormal'; // normal, tank, big, huge
}

function makeNPC(spec, x, y){
  const bSpd = H * (spec.speed + rand(0,0.02)) * (1 + curLine * 0.07);
  return {
    type: spec.type,
    x, y,
    speed: bSpd, baseSpeed: bSpd,
    size: spec.size,
    driftDir: Math.random() > 0.5 ? 1 : -1,
    seed: Math.random() * 999,
    zigT: 0, hit: false,
    phoneTurnTimer: rand(0.3, 0.9),
    womanAccT: 0,
    chargeTimer: rand(0.6, 1.8), charging: false,
    splitDone: false, zigzagDir: 1,
  };
}

function spawnWave(){
  const available = villainTypes.filter(v => v.minLine <= curLine);
  const bigTypes   = available.filter(v => v.size >= 1.5);
  const smallTypes = available.filter(v => v.size < 1.5);

  // 호선별 큰 캐릭터 비율: 3호선부터 등장, 호선 오를수록 증가
  // 1~2: 0%, 3~4: 15%, 5~6: 30%, 7~8: 45%, 9: 60%
  // 처음부터 웨이브당 3~5개 큰 캐릭터 — 호선 오를수록 더 많아짐
  const bigRatio = bigTypes.length > 0 ? Math.min(0.9, 0.42 + curLine * 0.055) : 0;

  const base = 2 + Math.floor(curLine * 0.6);
  const count = Math.min(9, base + Math.floor(Math.random()*2));
  const zones = getDoorZones();

  // X 분산: 문 중앙이 아닌 플랫폼 전체 너비에 걸쳐 배치
  // 각 NPC마다 독립적인 X 위치 (문 구분 없이 전체 폭 랜덤)
  const usedX = []; // X 겹침 방지

  for(let i=0;i<count;i++){
    // 큰/작은 캐릭터 선택
    const isBig = bigTypes.length > 0 && Math.random() < bigRatio;
    const pool = isBig ? bigTypes : (smallTypes.length > 0 ? smallTypes : available);
    const spec = pool[Math.floor(Math.random()*pool.length)];

    // X: 전체 화면 폭에 걸쳐 분산, 단 겹치지 않도록 최소 40px 간격
    let x, tries = 0;
    do {
      x = rand(30, W - 30);
      tries++;
    } while(tries < 12 && usedX.some(ox => Math.abs(ox - x) < 38 * spec.size));
    usedX.push(x);

    // Y: 열차 바로 아래에서 시작하되 약간 분산 (우르르 효과)
    const y = TRAIN_Y() + TRAIN_HH() + rand(4, 28);

    npcs.push(makeNPC(spec, x, y));
  }
}

function collideNPC(n){
  const bw = 20 * n.size;
  const bh = 24 * n.size;
  const pw = 20;
  const ph = 24;
  const pLeft = px - pw/2;
  const pRight = px + pw/2;
  const pTop = py - ph;
  const pBottom = py;
  const nLeft = n.x - bw/2;
  const nRight = n.x + bw/2;
  const nTop = n.y - bh;
  const nBottom = n.y;
  return !(pRight < nLeft || pLeft > nRight || pBottom < nTop || pTop > nBottom);
}

function updateNPCs(dt){
  const newNpcs = [];
  for(let i=npcs.length-1;i>=0;i--){
    const n = npcs[i];
    n.hit = false;
    n.zigT += dt;

    if(n.type === 'phone'){
      // 좌우 방향전환 — 타이머마다 방향 바꿈
      n.phoneTurnTimer -= dt;
      if(n.phoneTurnTimer <= 0){
        n.driftDir *= -1;
        n.phoneTurnTimer = rand(0.4, 1.1);
      }
      const drift = 50 + Math.min(n.zigT * 10, 65);
      n.y += n.speed * dt;
      n.x += n.driftDir * drift * dt;
      n.x = clamp(n.x, 26, W-26);
      if(n.x<=26||n.x>=W-26) n.driftDir*=-1;

    } else if(n.type === 'runner'){
      // 빠른 직선
      n.y += n.speed * dt;

    } else if(n.type === 'normal'){
      // chargeTimer마다 2.5배 돌진
      n.chargeTimer -= dt;
      if(!n.charging && n.chargeTimer<=0){
        n.charging=true; n.speed=n.baseSpeed*2.5; n.chargeTimer=0.45;
      } else if(n.charging && n.chargeTimer<=0){
        n.charging=false; n.speed=n.baseSpeed; n.chargeTimer=rand(1.0,2.2);
      }
      n.y += n.speed * dt;

    } else if(n.type === 'woman'){
      // 천천히 시작 → 서서히 1.8배 가속
      n.womanAccT += dt;
      n.speed = n.baseSpeed*(0.4+Math.min(n.womanAccT/3.5,1)*1.4);
      n.y += n.speed*dt;
      n.x += n.driftDir*12*dt;
      if(n.x<26||n.x>W-26) n.driftDir*=-1;

    } else if(n.type === 'zigzag'){
      // S자 지그재그 — 좌우 폭이 넓고 예측불가
      n.zigzagDir = Math.sign(Math.sin(n.zigT * 3.5 + n.seed));
      n.y += n.speed * dt;
      n.x += n.zigzagDir * 110 * dt;
      n.x = clamp(n.x, 26, W-26);

    } else if(n.type === 'big' || n.type === 'huge'){
      // 크고 느린 캐릭터 — 직선으로 밀고 내려옴
      n.y += n.speed * dt;

    } else if(n.type === 'tank'){
      // 크고 느리지만 넓어서 피하기 어려움
      n.y += n.speed * dt;

    } else if(n.type === 'split'){
      // 맞으면 두 마리로 분열
      n.y += n.speed * dt;
      n.x += n.driftDir * 8 * dt;
    }

    if(phase==='playing' && collideNPC(n)){
      n.hit=true;
      // split: 맞으면 분열 (1회만)
      if(n.type==='split' && !n.splitDone){
        n.splitDone=true;
        for(let s=-1;s<=1;s+=2){
          const bSpd=n.baseSpeed*1.3;
          newNpcs.push({
            type:'normal', x:n.x+s*22, y:n.y,
            speed:bSpd, baseSpeed:bSpd, size:0.9,
            driftDir:s, seed:Math.random()*999, zigT:0, hit:false,
            phoneTurnTimer:1, womanAccT:0,
            chargeTimer:rand(0.5,1.2), charging:false, splitDone:true, zigzagDir:1
          });
        }
      }
      hitPlayer();
    }
    if(n.y > H+40) npcs.splice(i,1);
  }
  npcs.push(...newNpcs);
}
