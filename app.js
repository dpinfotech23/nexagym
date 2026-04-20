/* ============================
   NEXAGYM — APP.JS
   All Interactions & Animations
   ============================ */

"use strict";

// ============================
// CUSTOM CURSOR
// ============================
// const cursorDot = document.getElementById('cursorDot');
// const cursorRing = document.getElementById('cursorRing');
// let mouseX = 0, mouseY = 0;
// let ringX = 0, ringY = 0;

// document.addEventListener('mousemove', (e) => {
//   mouseX = e.clientX;
//   mouseY = e.clientY;
//   cursorDot.style.left = mouseX + 'px';
//   cursorDot.style.top = mouseY + 'px';
// });

// function animateRing() {
//   ringX += (mouseX - ringX) * 0.12;
//   ringY += (mouseY - ringY) * 0.12;
//   cursorRing.style.left = ringX + 'px';
//   cursorRing.style.top = ringY + 'px';
//   requestAnimationFrame(animateRing);
// }
// animateRing();



// ============================
// NAVBAR SCROLL BEHAVIOR
// ============================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  updateActiveNavLink();
});

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY = window.scrollY + 120;
  sections.forEach(sec => {
    const top = sec.offsetTop;
    const bottom = top + sec.offsetHeight;
    const id = sec.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) link.classList.toggle('active', scrollY >= top && scrollY < bottom);
  });
}

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

// ============================
// HAMBURGER MENU
// ============================
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ============================
// PARTICLE CANVAS (HERO)
// ============================
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', () => { resize(); });
  resize();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.color = "#ffffff"
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  for (let i = 0; i < 120; i++) particles.push(new Particle());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#00e5ff';
          ctx.globalAlpha = (1 - dist / 100) * 0.08;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animId = requestAnimationFrame(animate);
  }
  animate();
})();

// ============================
// COUNTER ANIMATION (HERO STATS)
// ============================
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) { start = target; clearInterval(timer); }
    el.textContent = Math.floor(start).toLocaleString();
  }, 16);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.stat-num[data-target]').forEach(el => {
        animateCounter(el, parseInt(el.dataset.target));
      });
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });
const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// ============================
// KPI LIVE COUNTERS (DASHBOARD)
// ============================
function initKPIs() {
  const kpis = {
    kpiActive: { val: 87, unit: '' },
    kpiChurn: { val: 14, unit: '%' },
    kpiRev: { val: '₹38.2K', unit: '' },
    kpiNps: { val: 72, unit: '' }
  };
  Object.entries(kpis).forEach(([id, { val, unit }]) => {
    const el = document.getElementById(id);
    if (el) {
      if (typeof val === 'number') {
        animateCounter(el, val);
        if (unit) el.parentElement.querySelector('.kpi-key').previousSibling || null;
      } else {
        el.textContent = val;
      }
    }
  });
  // Fluctuate "active now"
  setInterval(() => {
    const el = document.getElementById('kpiActive');
    if (el) el.textContent = Math.floor(80 + Math.random() * 20);
  }, 3000);
}
const dashObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { initKPIs(); dashObserver.disconnect(); }
}, { threshold: 0.3 });
const dashSection = document.getElementById('dashboard');
if (dashSection) dashObserver.observe(dashSection);

// ============================
// HEATMAP GENERATION
// ============================
function buildHeatmap() {
  const grid = document.getElementById('heatmapGrid');
  if (!grid) return;
  const hours = 24, days = 7;
  const peakData = [0,1,2,3,4,5,3,2,1,0,1,2,3,4,5,4,3,2,1,0,1,2,1,0]; // hour pattern
  for (let d = 0; d < days; d++) {
    for (let h = 0; h < hours; h++) {
      const cell = document.createElement('div');
      cell.className = 'hm-cell';
      let intensity = peakData[h] * (0.6 + Math.random() * 0.8);
      intensity = Math.min(intensity / 5, 1);
      // Color: low=cyan tint, high=orange
      if (intensity < 0.3) {
        cell.style.background = `rgba(0,229,255,${0.1 + intensity * 0.3})`;
      } else if (intensity < 0.7) {
        cell.style.background = `rgba(255,200,0,${0.2 + intensity * 0.4})`;
      } else {
        cell.style.background = `rgba(255,107,43,${0.4 + intensity * 0.5})`;
      }
      const hourLabel = `${h}:00`;
      const dayLabels = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      cell.title = `${dayLabels[d]} ${hourLabel} — ${Math.round(intensity * 100)}% full`;
      grid.appendChild(cell);
    }
  }
}

// ============================
// REVENUE BARS
// ============================
function buildRevenueBars() {
  const container = document.getElementById('revenueBars');
  if (!container) return;
  const months = [
    {label:'Aug',val:62},{label:'Sep',val:74},{label:'Oct',val:68},
    {label:'Nov',val:82},{label:'Dec',val:91},{label:'Jan',val:78},
    {label:'Feb',val:85},{label:'Mar',val:94},{label:'Apr',val:100}
  ];
  months.forEach((m, i) => {
    const bar = document.createElement('div');
    bar.className = 'rev-bar';
    bar.dataset.label = m.label;
    bar.style.height = '0px';
    bar.style.maxHeight = '120px';
    const isLast = i === months.length - 1;
    bar.style.background = isLast
      ? 'linear-gradient(to top, var(--cyan), var(--purple))'
      : i >= 6
        ? 'linear-gradient(to top, rgba(0,229,255,0.4), rgba(0,229,255,0.2))'
        : 'rgba(0,229,255,0.15)';
    bar.title = `₹${(m.val * 4200 / 100).toFixed(0)}`;
    container.appendChild(bar);
    setTimeout(() => { bar.style.height = m.val * 1.2 + 'px'; }, 300 + i * 80);
  });
}

const dashInited = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    buildHeatmap();
    buildRevenueBars();
    dashInited.disconnect();
  }
}, { threshold: 0.2 });
if (dashSection) dashInited.observe(dashSection);

// ============================
// LEADERBOARD
// ============================
const leaderboardData = {
  xp: [
    { name: 'Rohit S.', val: '5,200 XP', me: false },
    { name: 'Arjun V.', val: '4,800 XP', me: false },
    { name: 'Dhairya K.', val: '4,200 XP', me: true },
    { name: 'Priya M.', val: '3,950 XP', me: false },
    { name: 'Karan D.', val: '3,700 XP', me: false },
    { name: 'Neha T.', val: '3,100 XP', me: false },
  ],
  calories: [
    { name: 'Arjun V.', val: '18,200 kcal', me: false },
    { name: 'Rohit S.', val: '16,800 kcal', me: false },
    { name: 'Dhairya K.', val: '15,400 kcal', me: true },
    { name: 'Karan D.', val: '14,900 kcal', me: false },
    { name: 'Priya M.', val: '12,700 kcal', me: false },
    { name: 'Neha T.', val: '11,200 kcal', me: false },
  ],
  streak: [
    { name: 'Neha T.', val: '62 days', me: false },
    { name: 'Dhairya K.', val: '50 days', me: true },
    { name: 'Rohit S.', val: '48 days', me: false },
    { name: 'Priya M.', val: '35 days', me: false },
    { name: 'Arjun V.', val: '28 days', me: false },
    { name: 'Karan D.', val: '21 days', me: false },
  ]
};

function renderLeaderboard(type) {
  const list = document.getElementById('leaderboardList');
  if (!list) return;
  const data = leaderboardData[type] || leaderboardData.xp;
  const ranks = ['🥇', '🥈', '🥉', '4', '5', '6'];
  const rankClass = ['gold', 'silver', 'bronze', '', '', ''];
  list.innerHTML = data.map((p, i) => `
    <div class="lb-row ${p.me ? 'me' : ''}">
      <span class="lb-rank ${rankClass[i]}">${ranks[i]}</span>
      <div class="lb-avatar">${p.name.split(' ').map(n => n[0]).join('').slice(0,2)}</div>
      <span class="lb-name">${p.name}${p.me ? ' (You)' : ''}</span>
      <span class="lb-val">${p.val}</span>
    </div>
  `).join('');
}

function switchLb(btn, type) {
  document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderLeaderboard(type);
}

// Init leaderboard
setTimeout(() => renderLeaderboard('xp'), 500);

// ============================
// AI TAB SWITCHING
// ============================
document.querySelectorAll('.ai-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.ai-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.ai-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panelId = 'panel-' + tab.dataset.tab;
    const panel = document.getElementById(panelId);
    if (panel) panel.classList.add('active');
  });
});

// ============================
// PILL SELECTION
// ============================
function selectPill(pill) {
  const group = pill.closest('.option-pills');
  group.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  pill.classList.add('active');
}

// ============================
// SLIDER UPDATE
// ============================
function updateSlider(input, valId, unit) {
  document.getElementById(valId).textContent = input.value + ' ' + unit;
  const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty('--val', pct + '%');
}

// ============================
// AI WORKOUT GENERATOR
// ============================
const workoutPlans = {
  'FAT LOSS': {
    emoji: '🔥',
    days: [
      { label: 'DAY 1 — HIIT CARDIO', exercises: ['Jump Rope 3×3min', 'Burpees 4×15', 'Mountain Climbers 3×30s', 'Sprint Intervals 6×30s'] },
      { label: 'DAY 2 — UPPER BODY', exercises: ['Push-Ups 4×20', 'Dumbbell Rows 4×12', 'Shoulder Press 3×15', 'Tricep Dips 3×12'] },
      { label: 'DAY 3 — REST / WALK', exercises: ['30-min brisk walk', 'Yoga/Stretching 20min'] },
      { label: 'DAY 4 — LOWER BODY', exercises: ['Squats 4×20', 'Lunges 3×16', 'Leg Press 3×15', 'Calf Raises 4×20'] },
      { label: 'DAY 5 — CIRCUIT', exercises: ['Full-body circuit 5 rounds', 'Box Jumps 3×10', 'Kettlebell Swings 3×20'] },
    ]
  },
  'MUSCLE GAIN': {
    emoji: '💪',
    days: [
      { label: 'DAY 1 — CHEST + TRICEPS', exercises: ['Bench Press 4×8', 'Incline DB Press 3×10', 'Cable Flyes 3×12', 'Skull Crushers 3×10'] },
      { label: 'DAY 2 — BACK + BICEPS', exercises: ['Deadlift 4×5', 'Pull-Ups 4×8', 'Barbell Row 3×10', 'Hammer Curls 3×12'] },
      { label: 'DAY 3 — REST + RECOVERY', exercises: ['Protein: 2g/kg bodyweight', 'Sleep 8hrs', 'Light mobility work'] },
      { label: 'DAY 4 — SHOULDERS + TRAPS', exercises: ['OHP 4×8', 'Lateral Raises 4×15', 'Face Pulls 3×15', 'Shrugs 3×12'] },
      { label: 'DAY 5 — LEGS', exercises: ['Squats 5×5', 'Romanian Deadlift 3×10', 'Leg Press 4×12', 'Calf Raises 4×20'] },
    ]
  },
  'ENDURANCE': {
    emoji: '🏃',
    days: [
      { label: 'DAY 1 — LONG RUN', exercises: ['5km steady state run', 'Pace: 60-70% max HR'] },
      { label: 'DAY 2 — SWIM / CYCLE', exercises: ['30min cycling Zone 2', 'Core strengthening 20min'] },
      { label: 'DAY 3 — TEMPO RUN', exercises: ['10min warmup', '3×5min tempo', '10min cooldown'] },
      { label: 'DAY 4 — STRENGTH', exercises: ['Compound lifts 3×12', 'Focus: glutes, core, back'] },
      { label: 'DAY 5 — LONG RIDE', exercises: ['60min cycling Zone 2-3', 'Nutrition: carb-load'] },
    ]
  },
  'FLEXIBILITY': {
    emoji: '🧘',
    days: [
      { label: 'DAY 1 — FULL BODY YOGA', exercises: ['Sun Salutations 3 rounds', 'Hip openers 10min', 'Spinal twists 5min'] },
      { label: 'DAY 2 — DYNAMIC STRETCH', exercises: ['Leg swings 3×20', 'Shoulder circles', 'Cat-cow stretches'] },
      { label: 'DAY 3 — PILATES', exercises: ['Core activation 20min', 'Pilates hundred', 'Roll-ups 3×10'] },
      { label: 'DAY 4 — FOAM ROLLING', exercises: ['IT band release', 'Thoracic mobility', 'Hip flexor release'] },
      { label: 'DAY 5 — RESTORATIVE YOGA', exercises: ['Yin yoga 45min', 'Meditation 10min'] },
    ]
  }
};

function generateWorkout() {
  const btn = document.getElementById('genBtnText');
  const output = document.getElementById('workoutOutput');
  const goal = document.querySelector('#panel-workout .pill.active')?.textContent || 'FAT LOSS';
  const time = document.getElementById('timeSlider')?.value || 60;

  btn.textContent = '⚡ GENERATING...';
  output.innerHTML = '<div class="plan-placeholder"><div class="placeholder-icon" style="font-size:1.5rem;animation:spin-slow 1s linear infinite">⬡</div><p>AI is building your plan...</p></div>';

  setTimeout(() => {
    btn.textContent = '⚡ GENERATE MY PLAN';
    const plan = workoutPlans[goal] || workoutPlans['FAT LOSS'];
    output.innerHTML = `
      <div style="margin-bottom:1rem;display:flex;align-items:center;gap:0.5rem">
        <span style="font-size:1.5rem">${plan.emoji}</span>
        <div>
          <div style="font-family:var(--font-display);font-size:0.75rem;letter-spacing:0.1em;color:var(--cyan)">${goal} PLAN</div>
          <div style="font-size:0.8rem;color:var(--text-muted)">${time} min/session · Progressive Overload</div>
        </div>
      </div>
      ${plan.days.map(day => `
        <div class="workout-day">
          <div class="day-label">${day.label}</div>
          <ul class="exercise-list">
            ${day.exercises.map(ex => `<li>${ex}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
    `;
    showToast('✓ Workout plan generated for ' + goal + '!');
  }, 1800);
}

// ============================
// AI DIET GENERATOR
// ============================
const dietPlans = {
  'VEGETARIAN 🥦': {
    meals: [
      { time: 'BREAKFAST 7AM', food: 'Moong dal chilla (3pcs) + Greek yogurt + 1 banana', macros: '420 kcal | P:28g | C:52g | F:8g' },
      { time: 'MID-MORNING 10AM', food: 'Handful mixed nuts + 1 apple + green tea', macros: '220 kcal | P:6g | C:28g | F:12g' },
      { time: 'LUNCH 1PM', food: 'Paneer bhurji 150g + 2 chapati + dal + salad', macros: '680 kcal | P:38g | C:72g | F:22g' },
      { time: 'PRE-WORKOUT 4PM', food: 'Banana + black coffee + 5g creatine', macros: '120 kcal | P:1g | C:28g | F:0g' },
      { time: 'POST-WORKOUT 6PM', food: 'Whey protein shake + 1 banana', macros: '280 kcal | P:30g | C:32g | F:3g' },
      { time: 'DINNER 8PM', food: 'Tofu stir fry 200g + brown rice 1 cup + vegetables', macros: '520 kcal | P:32g | C:68g | F:10g' },
    ]
  },
  'VEGAN 🌱': {
    meals: [
      { time: 'BREAKFAST 7AM', food: 'Oats with chia seeds + almond milk + berries', macros: '380 kcal | P:12g | C:58g | F:10g' },
      { time: 'MID-MORNING 10AM', food: 'Peanut butter toast + plant protein shake', macros: '340 kcal | P:24g | C:30g | F:14g' },
      { time: 'LUNCH 1PM', food: 'Rajma curry + brown rice + salad with flaxseed', macros: '640 kcal | P:28g | C:88g | F:12g' },
      { time: 'PRE-WORKOUT 4PM', food: 'Dates (4) + black coffee', macros: '120 kcal | P:1g | C:30g | F:0g' },
      { time: 'POST-WORKOUT 6PM', food: 'Pea protein shake + coconut water', macros: '240 kcal | P:28g | C:18g | F:2g' },
      { time: 'DINNER 8PM', food: 'Tofu tikka + quinoa 1 cup + roasted veg', macros: '480 kcal | P:30g | C:58g | F:12g' },
    ]
  },
  'NON-VEG 🍗': {
    meals: [
      { time: 'BREAKFAST 7AM', food: 'Eggs (3 whole + 2 whites) scrambled + whole wheat toast', macros: '440 kcal | P:36g | C:30g | F:18g' },
      { time: 'MID-MORNING 10AM', food: 'Chicken salad 100g + 1 apple', macros: '260 kcal | P:28g | C:22g | F:6g' },
      { time: 'LUNCH 1PM', food: 'Grilled chicken 200g + rice 1 cup + dal + salad', macros: '720 kcal | P:52g | C:70g | F:14g' },
      { time: 'PRE-WORKOUT 4PM', food: 'Banana + black coffee', macros: '110 kcal | P:1g | C:26g | F:0g' },
      { time: 'POST-WORKOUT 6PM', food: 'Whey protein + milk', macros: '280 kcal | P:36g | C:22g | F:4g' },
      { time: 'DINNER 8PM', food: 'Baked fish 200g + sweet potato + broccoli', macros: '490 kcal | P:42g | C:44g | F:10g' },
    ]
  }
};

function generateDiet() {
  const output = document.getElementById('dietOutput');
  const pref = document.querySelector('#panel-diet .pill.active')?.textContent || 'VEGETARIAN 🥦';
  const cals = document.getElementById('calSlider')?.value || 2200;
  const protein = document.getElementById('proteinSlider')?.value || 120;

  output.innerHTML = '<div class="plan-placeholder"><div class="placeholder-icon" style="font-size:1.5rem;animation:spin-slow 1s linear infinite">🥦</div><p>Calculating your macros...</p></div>';

  setTimeout(() => {
    const plan = dietPlans[pref] || dietPlans['VEGETARIAN 🥦'];
    output.innerHTML = `
      <div style="margin-bottom:1rem">
        <div style="font-family:var(--font-display);font-size:0.75rem;letter-spacing:0.1em;color:var(--cyan)">${pref} PLAN</div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-top:0.25rem">Target: ${cals} kcal | ${protein}g protein</div>
      </div>
      ${plan.meals.map(meal => `
        <div style="border-bottom:1px solid var(--border);padding:0.75rem 0">
          <div style="font-family:var(--font-mono);font-size:0.6rem;color:var(--orange);margin-bottom:0.3rem">${meal.time}</div>
          <div style="font-size:0.9rem;color:var(--text);margin-bottom:0.25rem">${meal.food}</div>
          <div style="font-family:var(--font-mono);font-size:0.62rem;color:var(--cyan)">${meal.macros}</div>
        </div>
      `).join('')}
    `;
    showToast('🥗 Diet plan ready! Optimized for ' + pref.split(' ')[0]);
  }, 1600);
}

// ============================
// MOOD-BASED WORKOUT
// ============================
const moodWorkouts = {
  LOW: {
    emoji: '😴',
    title: 'RECOVERY SESSION',
    color: 'var(--cyan)',
    content: 'Light yoga + breathing exercises + 20min walk. Focus on mobility and recovery. Today is about recharging your batteries. Avoid heavy lifting.',
    exercises: ['5-min box breathing', 'Cat-cow stretches 2×10', 'Hip flexor stretch 3×30s', '20-min brisk walk', 'Foam rolling 10min'],
    kcal: '~180 kcal'
  },
  MED: {
    emoji: '😐',
    title: 'STEADY-STATE SESSION',
    color: 'var(--gold)',
    content: 'Moderate cardio + compound movements. Good day for skill work and form practice. 70% effort — sustainable and effective.',
    exercises: ['10-min warmup jog', 'Squats 3×12', 'Push-Ups 3×15', 'Cable rows 3×12', '20-min elliptical Zone 2'],
    kcal: '~420 kcal'
  },
  HIGH: {
    emoji: '🔥',
    title: 'BEAST MODE SESSION',
    color: 'var(--orange)',
    content: 'Maximum effort — heavy lifts + HIIT. This is your day to break records and push beyond limits. Everything goes.',
    exercises: ['Heavy Deadlift 5×5', 'Bench Press 4×6', 'Pull-Ups 4×8', 'Sprint intervals 8×30s', 'Finisher: 100 burpees'],
    kcal: '~780 kcal'
  },
  STRESS: {
    emoji: '😤',
    title: 'CATHARSIS SESSION',
    color: 'var(--purple)',
    content: 'Channel that energy into power. Heavy bag, explosive movements, aggressive cardio. Let it all out — the gym is your therapy.',
    exercises: ['Heavy bag boxing 5×3min', 'Deadlift 3×8 (angry reps)', 'Battle ropes 4×30s', 'Slam balls 4×20', 'Cold shower finish'],
    kcal: '~620 kcal'
  }
};

function selectMood(card, mood) {
  document.querySelectorAll('.mood-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  const plan = moodWorkouts[mood];
  const output = document.getElementById('moodOutput');
  output.innerHTML = `
    <div style="display:flex;gap:1rem;align-items:center;margin-bottom:0.75rem">
      <span style="font-size:2rem">${plan.emoji}</span>
      <div>
        <div style="font-family:var(--font-display);font-size:0.8rem;letter-spacing:0.1em;color:${plan.color}">${plan.title}</div>
        <div style="font-size:0.8rem;color:var(--text-muted)">${plan.kcal} burned</div>
      </div>
    </div>
    <p style="color:var(--text-dim);font-size:0.9rem;margin-bottom:0.75rem">${plan.content}</p>
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem">
      ${plan.exercises.map(ex => `<span style="background:rgba(0,229,255,0.08);border:1px solid var(--border);padding:0.3rem 0.7rem;border-radius:4px;font-size:0.82rem;color:var(--text-dim)">${ex}</span>`).join('')}
    </div>
  `;
  showToast(plan.emoji + ' Adapted to your mood! Workout updated.');
}

// ============================
// POSTURE SIMULATION
// ============================
function simulatePosture() {
  const scoreNum = document.querySelector('.score-num');
  const scoreCir = document.querySelector('.score-circle');
  const alerts = document.querySelectorAll('.alert-item');
  let score = 75;
  const interval = setInterval(() => {
    score = Math.min(95, score + Math.floor(Math.random() * 5));
    if (scoreNum) scoreNum.textContent = score;
    const offset = 283 - (283 * score / 100);
    if (scoreCir) scoreCir.style.strokeDashoffset = offset;
    if (score >= 95) {
      clearInterval(interval);
      if (alerts[0]) { alerts[0].className = 'alert-item alert-ok'; alerts[0].textContent = '✓ Left arm: Corrected!'; }
      showToast('📷 Form improved to ' + score + '/100! Great job!');
    }
  }, 400);
}

// ============================
// SMART PREDICTION
// ============================
function runPrediction() {
  const curr = parseFloat(document.getElementById('currWeight')?.value || 82);
  const targ = parseFloat(document.getElementById('targWeight')?.value || 72);
  const days = parseInt(document.getElementById('workDays')?.value || 5);
  const output = document.getElementById('predResult');

  if (curr <= targ) {
    output.innerHTML = `<div style="color:var(--green);font-family:var(--font-display);font-size:0.8rem">⚡ You've already reached your target! Set a new challenge.</div>`;
    return;
  }

  const diff = curr - targ;
  const weeklyLoss = (days / 7) * 0.5; // 0.5kg per workout day
  const weeksNeeded = Math.ceil(diff / weeklyLoss);
  const daysNeeded = weeksNeeded * 7;
  const plateauWeek = Math.floor(weeksNeeded * 0.6);

  output.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1.5rem">
      <div style="text-align:center">
        <div style="font-family:var(--font-display);font-size:1.8rem;color:var(--cyan)">${daysNeeded}</div>
        <div style="font-family:var(--font-mono);font-size:0.62rem;color:var(--text-muted)">DAYS TO GOAL</div>
      </div>
      <div style="text-align:center">
        <div style="font-family:var(--font-display);font-size:1.8rem;color:var(--orange)">${weeklyLoss.toFixed(1)}kg</div>
        <div style="font-family:var(--font-mono);font-size:0.62rem;color:var(--text-muted)">WEEKLY LOSS</div>
      </div>
      <div style="text-align:center">
        <div style="font-family:var(--font-display);font-size:1.8rem;color:var(--green)">${diff}kg</div>
        <div style="font-family:var(--font-mono);font-size:0.62rem;color:var(--text-muted)">TOTAL TO LOSE</div>
      </div>
    </div>
    <div style="background:rgba(0,229,255,0.06);border:1px solid rgba(0,229,255,0.2);border-radius:8px;padding:1rem;margin-bottom:1rem">
      <div style="font-family:var(--font-display);font-size:0.7rem;color:var(--cyan);margin-bottom:0.4rem">AI PREDICTION</div>
      <p style="color:var(--text-dim);font-size:0.9rem">At your current pace of ${days} workouts/week, you'll reach <strong style="color:var(--text)">${targ}kg</strong> in approximately <strong style="color:var(--cyan)">${daysNeeded} days</strong>. That's around <strong style="color:var(--cyan)">${Math.ceil(daysNeeded/30)} months</strong> away.</p>
    </div>
    <div style="background:rgba(255,107,43,0.06);border:1px solid rgba(255,107,43,0.2);border-radius:8px;padding:1rem">
      <div style="font-family:var(--font-display);font-size:0.7rem;color:var(--orange);margin-bottom:0.4rem">⚠ PLATEAU ALERT</div>
      <p style="color:var(--text-dim);font-size:0.9rem">AI predicts a potential plateau around week <strong style="color:var(--orange)">${plateauWeek}</strong>. We'll auto-suggest workout changes when detected to keep you progressing.</p>
    </div>
  `;
  showToast('📊 Prediction complete! ' + daysNeeded + ' days to your goal.');
}

// ============================
// PRICING TOGGLE
// ============================
function toggleBilling() {
  const isAnnual = document.getElementById('billingToggle').checked;
  document.querySelectorAll('.monthly-price').forEach(el => el.style.display = isAnnual ? 'none' : 'inline');
  document.querySelectorAll('.annual-price').forEach(el => el.style.display = isAnnual ? 'inline' : 'none');
}

// ============================
// MODALS
// ============================
function openModal(id) {
  document.getElementById(id)?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id)?.classList.remove('open');
  document.body.style.overflow = '';
}
function closeModalOutside(e, id) {
  if (e.target.id === id) closeModal(id);
}
function switchModal(closeId, openId) {
  closeModal(closeId);
  setTimeout(() => openModal(openId), 200);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
      document.body.style.overflow = '';
    });
  }
});

// ============================
// SIMULATE LOGIN / SIGNUP
// ============================
function simulateLogin() {
  showToast('🚀 Authenticating with face recognition...');
  setTimeout(() => { closeModal('loginModal'); showToast('✓ Welcome back, Dhairya! LVL 12 BEAST MODE'); }, 2000);
}
function simulateSignup() {
  showToast('⚡ Creating your smart profile...');
  setTimeout(() => { closeModal('signupModal'); showToast('🎉 Welcome to NEXAGYM! Your evolution starts now.'); }, 2000);
}

// ============================
// DASHBOARD INTERACTIONS
// ============================
function sendOffer(name) { showToast('📲 Discount offer sent to ' + name + ' via WhatsApp!'); }
function sendSuggestion(name) { showToast('🧠 AI program change suggested to ' + name + '!'); }
function sendReward(name) { showToast('🏆 Reward unlocked for ' + name + '! Free PT session added.'); }
function addRule() { showToast('+ New automation rule added to offer engine!'); }

// ============================
// CHALLENGE MODAL
// ============================
function sendChallenge() {
  showToast('⚡ Challenge sent! Your friend has 24hrs to accept.');
  closeModal('challengeModal');
}

// ============================
// SOCIAL FEED LIKES
// ============================
function likePost(btn) {
  const countEl = btn.querySelector('span');
  const currentCount = parseInt(countEl.textContent);
  const liked = btn.dataset.liked === 'true';
  if (!liked) {
    countEl.textContent = currentCount + 1;
    btn.dataset.liked = 'true';
    btn.style.color = 'var(--orange)';
    // Mini particle burst
    const rect = btn.getBoundingClientRect();
    createBurst(rect.left + rect.width/2, rect.top + rect.height/2);
  } else {
    countEl.textContent = currentCount - 1;
    btn.dataset.liked = 'false';
    btn.style.color = '';
  }
}

function createBurst(x, y) {
  for (let i = 0; i < 6; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position:fixed;left:${x}px;top:${y}px;width:6px;height:6px;
      background:var(--orange);border-radius:50%;pointer-events:none;z-index:9999;
      transform:translate(-50%,-50%);
    `;
    document.body.appendChild(particle);
    const angle = (i / 6) * Math.PI * 2;
    const dist = 30 + Math.random() * 20;
    particle.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle)*dist}px), calc(-50% + ${Math.sin(angle)*dist}px)) scale(0)`, opacity: 0 }
    ], { duration: 600, easing: 'ease-out' }).onfinish = () => particle.remove();
  }
}

// ============================
// TOAST NOTIFICATIONS
// ============================
let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

// ============================
// SCROLL ANIMATIONS (AOS-like)
// ============================
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.querySelectorAll('[data-aos]').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  const delay = el.dataset.aosDelay || '0';
  el.style.transitionDelay = delay + 'ms';
  scrollObserver.observe(el);
});

// ============================
// CHART LINE ANIMATION TRIGGER
// ============================
const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.chart-line-anim').forEach(line => {
        line.style.animationPlayState = 'running';
      });
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.mini-chart').forEach(chart => chartObserver.observe(chart));

// ============================
// SLOT BOOKING INTERACTION
// ============================
document.querySelectorAll('.slot.available').forEach(slot => {
  slot.addEventListener('click', function() {
    if (this.classList.contains('selected')) {
      this.classList.remove('selected');
      this.style.background = '';
    } else {
      document.querySelectorAll('.slot.selected').forEach(s => { s.classList.remove('selected'); s.style.background = ''; });
      this.classList.add('selected');
      this.style.background = 'rgba(0,229,255,0.3)';
      showToast('✓ Slot ' + this.textContent + ' selected! Confirm to book.');
    }
  });
});

// ============================
// GLITCH EFFECT ON TITLE
// ============================
(function initGlitch() {
  const titleLines = document.querySelectorAll('.title-line');
  setInterval(() => {
    const el = titleLines[Math.floor(Math.random() * titleLines.length)];
    if (!el) return;
    el.style.textShadow = `2px 0 var(--orange), -2px 0 var(--cyan)`;
    el.style.transform = 'skewX(-2deg)';
    setTimeout(() => {
      el.style.textShadow = '';
      el.style.transform = '';
    }, 80);
  }, 4000);
})();

// ============================
// NAV SMOOTH SCROLL
// ============================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ============================
// INIT
// ============================
window.addEventListener('load', () => {
  showToast('⬡ NEXAGYM initialized. Welcome, Champion.');
});

// Make functions globally accessible
window.openModal = openModal;
window.closeModal = closeModal;
window.closeModalOutside = closeModalOutside;
window.switchModal = switchModal;
window.scrollToSection = scrollToSection;
window.selectPill = selectPill;
window.updateSlider = updateSlider;
window.generateWorkout = generateWorkout;
window.generateDiet = generateDiet;
window.selectMood = selectMood;
window.simulatePosture = simulatePosture;
window.runPrediction = runPrediction;
window.toggleBilling = toggleBilling;
window.simulateLogin = simulateLogin;
window.simulateSignup = simulateSignup;
window.sendOffer = sendOffer;
window.sendSuggestion = sendSuggestion;
window.sendReward = sendReward;
window.addRule = addRule;
window.sendChallenge = sendChallenge;
window.likePost = likePost;
window.switchLb = switchLb;
