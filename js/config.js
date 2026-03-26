const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
let W = 430;
let H = 900;

const LINES = [
  { no: 1, name: '1호선', color: '#0052A4', dark: '#003A7A' },
  { no: 2, name: '2호선', color: '#00A84D', dark: '#007A35' },
  { no: 3, name: '3호선', color: '#EF7C1C', dark: '#C75F0E' },
  { no: 4, name: '4호선', color: '#00A5DE', dark: '#007EAE' },
  { no: 5, name: '5호선', color: '#996CAC', dark: '#74498C' },
  { no: 6, name: '6호선', color: '#CD7C2F', dark: '#A65B14' },
  { no: 7, name: '7호선', color: '#747F00', dark: '#535B00' },
  { no: 8, name: '8호선', color: '#E6186C', dark: '#BD0851' },
  { no: 9, name: '9호선', color: '#BBA46A', dark: '#8E7B4A' },
];

const IMG_SRCS = {
  bgPlatform: './assets/bg_platform.png',
  trainClosed: './assets/Subway_door.png',
  trainOpen: './assets/Subway_door_open.png',
  player: './assets/player_walk.png',
  npcNormal: './assets/npc_normal.png',
  npcPhone: './assets/npc_phone.png',
  npcRunner: './assets/npc_runner.png',
  npcWoman: './assets/npc_woman.png',
  logo: './assets/logo_hell_subway.png',
  startBg: './assets/start_map_bg.png',
};

const PSPEED = 225;
const keys = { left:false, right:false, up:false, down:false };
const touch = {
  joyActive:false,
  joyBaseX:0, joyBaseY:0,
  joyKnobX:0, joyKnobY:0,
  joyDX:0, joyDY:0,
  joyId: null,
};

const villainTypes = [
  // Easy (1~2호선) — 기본 사이즈
  { type:'normal',  minLine:0, speed:0.13, size:1.0 }, // 돌진
  { type:'phone',   minLine:0, speed:0.11, size:1.0 }, // 좌우 방향전환
  // Normal (3~5호선) — 빠른 타입 + 첫 큰 캐릭터
  { type:'runner',  minLine:2, speed:0.20, size:1.0 }, // 빠른 직선
  { type:'woman',   minLine:2, speed:0.12, size:1.0 }, // 천천히→가속
  { type:'big',     minLine:0, speed:0.11, size:1.55 }, // 큰 캐릭터
  // Hard (6~7호선) — 지그재그 + 더 큰 캐릭터
  { type:'zigzag',  minLine:5, speed:0.14, size:1.0 }, // S자 지그재그
  { type:'huge',    minLine:5, speed:0.09, size:2.0 }, // 매우 큰 캐릭터
  // Expert (8~9호선) — 분열 + 거대
  { type:'tank',    minLine:7, speed:0.10, size:1.3 }, // 크고 느림
  { type:'split',   minLine:7, speed:0.17, size:1.0 }, // 맞으면 2마리 분열
];

const TRAIN_W = () => W;
const TRAIN_HH = () => H * 0.165;
const TRAIN_Y = () => H * 0.055;
const PLAYER_START_Y = () => H * 0.86;
const PLAYER_H = () => H * 0.135;
