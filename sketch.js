let seaweedCount = 130;
let seaweeds = [];
let bubbles = [];
let bubbleCount = 20;
let fishGroup = []; 
let fishCount = 50; 
let fishPalette;

let audioEnabled = false;
let popSound;

function preload() {
  popSound = loadSound('pop.mp3');
}

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  // 這裡不需要設定 canvas.style，因為 HTML/CSS 已經處理了
  
  fishPalette = [
    color(0, 100, 255, 220), color(100, 100, 120, 200),
    color(255, 255, 255, 230), color(34, 139, 34, 200), color(255, 140, 0, 220)
  ];

  initEnvironment();
}

function initEnvironment() {
  seaweeds = []; fishGroup = []; bubbles = [];
  let spacing = width / seaweedCount;
  for (let i = 0; i < seaweedCount; i++) {
    let baseX = i * spacing + random(-spacing * 0.5, spacing * 0.5);
    seaweeds.push({
      x: baseX, h: random(0.2, 0.45), maxWidth: random(18, 35), baseWidth: random(8, 15),
      offset: random(1000), speed: random(0.008, 0.018),
      color: color(random(20, 50), random(100, 150), random(40, 70), 170)
    });
  }
  for (let i = 0; i < bubbleCount; i++) createNewBubble(i);
  for (let i = 0; i < fishCount; i++) fishGroup.push(new IndividualFish());
}

function draw() {
  // --- 關鍵修正：背景透明度 0.3 (255 * 0.3 = 76.5) ---
  clear(); // 清除畫布，讓底層 iframe 露出來
  background(208, 228, 245, 76); 

  noStroke(); 
  for (let sw of seaweeds) drawLeafSeaweed(sw);
  drawAndMoveBubbles();
  for (let f of fishGroup) { f.draw(); f.move(); }
}

// --- 音效開關邏輯 (供 HTML 按鈕呼叫) ---
function toggleAudio() {
  audioEnabled = !audioEnabled;
  let btn = document.getElementById('audio-btn');
  if (audioEnabled) {
    btn.innerText = "音效: ON";
    btn.style.background = "#4CAF50";
    userStartAudio();
  } else {
    btn.innerText = "音效: OFF";
    btn.style.background = "#FF5252";
  }
}

function playPopSound() {
  if (audioEnabled && popSound.isLoaded()) {
    popSound.play();
  }
}

// --- 魚類別、泡泡與水草系統 (與之前相同) ---
class IndividualFish {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = createVector(random(-1, 1), random(-1, 1)).normalize().mult(random(1, 2.5));
    this.size = random(8, 16);
    this.color = random(fishPalette); 
    this.wobble = random(1000);
  }
  draw() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    fill(this.color);
    noStroke();
    ellipse(0, 0, this.size * 1.5, this.size);
    triangle(-this.size, 0, -this.size * 1.5, -this.size / 2, -this.size * 1.5, this.size / 2);
    pop();
  }
  move() {
    let rs = map(noise(this.wobble + frameCount * 0.005), 0, 1, -0.06, 0.06);
    this.vel.rotate(rs);
    this.vel.limit(2.5);
    this.pos.add(this.vel);
    if (this.pos.x < -50) this.pos.x = width + 50;
    if (this.pos.x > width + 50) this.pos.x = -50;
    if (this.pos.y < -50) this.pos.y = height + 50;
    if (this.pos.y > height + 50) this.pos.y = -50;
  }
}

function createNewBubble(i) {
  bubbles[i] = {
    x: random(width), y: height + random(20, 200), size: random(15, 30), 
    speed: random(1, 2.8), wobble: random(1000), popChance: random(0.001, 0.005) 
  };
}

function drawAndMoveBubbles() {
  for (let i = 0; i < bubbles.length; i++) {
    let b = bubbles[i];
    b.y -= b.speed;
    let xO = map(noise(b.wobble + frameCount * 0.01), 0, 1, -15, 15);
    push();
    translate(b.x + xO, b.y);
    fill(255, 80); stroke(255, 220); strokeWeight(1.2);
    ellipse(0, 0, b.size);
    noStroke(); fill(255, 180);
    arc(-b.size * 0.2, -b.size * 0.2, b.size * 0.5, b.size * 0.5, PI + HALF_PI, TWO_PI);
    pop();
    if (b.y < -b.size || random(1) < b.popChance) {
      if (b.y > 0 && b.y < height) playPopSound();
      createNewBubble(i);
    }
  }
}

function drawLeafSeaweed(sw) {
  push();
  translate(sw.x, height);
  fill(sw.color);
  noStroke(); 
  beginShape();
  curveVertex(-sw.baseWidth / 2, 80); 
  curveVertex(-sw.baseWidth / 2, 0);   
  curveVertex(-sw.baseWidth / 2, -15); 
  curveVertex(-sw.baseWidth / 2, -30); 
  let maxHeight = -height * sw.h;
  let t = frameCount * sw.speed + sw.offset;
  for (let y = -30; y >= maxHeight; y -= 8) {
    let inter = map(y, -30, maxHeight, 0, 1);
    let wave = sin(t + y * 0.012);
    let amp = wave * pow(inter, 1.5) * 60; 
    let lW = sin(inter * PI) * (sw.maxWidth - sw.baseWidth) + sw.baseWidth;
    if (inter > 0.9) lW = lerp(lW, 0, (inter - 0.9) * 10);
    curveVertex(amp - lW / 2, y);
  }
  for (let y = maxHeight; y <= -30; y += 8) {
    let inter = map(y, -30, maxHeight, 0, 1);
    let wave = sin(t + y * 0.012);
    let amp = wave * pow(inter, 1.5) * 60; 
    let lW = sin(inter * PI) * (sw.maxWidth - sw.baseWidth) + sw.baseWidth;
    if (inter > 0.9) lW = lerp(lW, 0, (inter - 0.9) * 10);
    curveVertex(amp + lW / 2, y);
  }
  curveVertex(sw.baseWidth / 2, -30); curveVertex(sw.baseWidth / 2, -15); 
  curveVertex(sw.baseWidth / 2, 0); curveVertex(sw.baseWidth / 2, 80); 
  endShape(CLOSE);
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initEnvironment(); 
}