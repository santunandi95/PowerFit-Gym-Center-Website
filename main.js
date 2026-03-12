/* ============================================
   PowerFit Gym Center - JavaScript
   main.js — Global: Navbar, Counters, Smooth
   Scroll, BMI, Testimonials, Workout Generator,
   Supplement Recommender, Toast System
   ============================================ */

/* ---- DOM Ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initRevealOnScroll();
  initCounters();
  initTestimonialSlider();
  initBMICalculator();
  initWorkoutGenerator();
  initSupplementRecommender();
  initNewsletterForm();
  initCursorGlow();
  updateCartBadge();
});

/* ============================================
   PAGE LOADER
   ============================================ */
function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 700);
  });
}

/* ============================================
   NAVBAR
   ============================================ */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');

  /* Sticky scroll class */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  /* Hamburger toggle */
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('open');
    });
  }

  /* Close mobile nav on link click */
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('active');
      navMenu?.classList.remove('open');
    });
  });

  /* Active nav link based on current page */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href')?.split('/').pop();
    if (href === currentPage) link.classList.add('active');
  });
}

/* ============================================
   CART BADGE
   ============================================ */
function updateCartBadge() {
  const cart  = JSON.parse(localStorage.getItem('pf_cart') || '[]');
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}

/* ============================================
   TOAST NOTIFICATIONS
   ============================================ */
function showToast(message, type = 'success', duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', cart: '🛒' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="dismissToast(this.parentElement)">✕</button>
  `;
  container.appendChild(toast);

  setTimeout(() => dismissToast(toast), duration);
}

function dismissToast(toast) {
  if (!toast) return;
  toast.classList.add('hide');
  setTimeout(() => toast.remove(), 350);
}

window.showToast   = showToast;
window.dismissToast = dismissToast;

/* ============================================
   REVEAL ON SCROLL (Intersection Observer)
   ============================================ */
function initRevealOnScroll() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ============================================
   ANIMATED COUNTERS
   ============================================ */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = +el.dataset.count;
      const duration = 2000;
      const stepTime = 16;
      const steps    = duration / stepTime;
      let current    = 0;

      const timer = setInterval(() => {
        current += target / steps;
        if (current >= target) { current = target; clearInterval(timer); }
        el.textContent = Math.floor(current).toLocaleString();
      }, stepTime);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ============================================
   TESTIMONIAL SLIDER
   ============================================ */
function initTestimonialSlider() {
  const track    = document.querySelector('.testimonials-track');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  const dotsWrap = document.querySelector('.slider-dots');
  if (!track) return;

  const cards    = Array.from(track.children);
  let current    = 0;
  let autoPlay;

  /* Build dots */
  if (dotsWrap) {
    cards.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
  }

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    const perView = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
    const gap     = 24;
    const cardW   = (track.parentElement.offsetWidth - gap * (perView - 1)) / perView;
    track.style.transform = `translateX(-${current * (cardW + gap)}px)`;
    document.querySelectorAll('.slider-dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn?.addEventListener('click', () => { clearInterval(autoPlay); goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { clearInterval(autoPlay); goTo(current + 1); startAuto(); });

  function startAuto() { autoPlay = setInterval(() => goTo(current + 1), 5000); }
  startAuto();
  window.addEventListener('resize', () => goTo(current));
}

/* ============================================
   BMI CALCULATOR
   ============================================ */
function initBMICalculator() {
  const form    = document.getElementById('bmiForm');
  const result  = document.getElementById('bmiResult');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const height = parseFloat(document.getElementById('bmiHeight').value) / 100;
    const weight = parseFloat(document.getElementById('bmiWeight').value);
    const unit   = document.getElementById('bmiUnit')?.value || 'metric';

    if (!height || !weight || height <= 0 || weight <= 0) {
      showToast('Please enter valid height and weight values.', 'error');
      return;
    }

    let bmi;
    if (unit === 'imperial') {
      // height in inches, weight in lbs
      bmi = (703 * weight) / (height * height * 10000);
    } else {
      bmi = weight / (height * height);
    }

    bmi = parseFloat(bmi.toFixed(1));

    let category = '', color = '', advice = '';
    if      (bmi < 18.5) { category = 'Underweight'; color = '#3B82F6'; advice = 'Consider a mass-gain program and high-calorie diet.'; }
    else if (bmi < 25)   { category = 'Normal Weight';color = '#39FF14'; advice = 'Great shape! Maintain with balanced training.'; }
    else if (bmi < 30)   { category = 'Overweight';   color = '#FF6B00'; advice = 'A fat-loss program with cardio is recommended.'; }
    else                 { category = 'Obese';         color = '#FF3333'; advice = 'Consult a trainer — focus on cardio and diet.'; }

    document.getElementById('bmiValue').textContent    = bmi;
    document.getElementById('bmiCategory').textContent  = category;
    document.getElementById('bmiAdvice').textContent    = advice;
    document.getElementById('bmiValue').style.color     = color;
    document.getElementById('bmiCategory').style.color  = color;

    result.classList.add('show');
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/* ============================================
   WORKOUT PLAN GENERATOR
   ============================================ */
const workoutPlans = {
  beginner: {
    strength: [
      { day: 'Monday',    title: 'Upper Body',     exercises: ['Push-ups 3×12', 'Dumbbell Row 3×12', 'Shoulder Press 3×10', 'Bicep Curls 3×12'] },
      { day: 'Wednesday', title: 'Lower Body',     exercises: ['Squats 3×15', 'Lunges 3×12', 'Leg Press 3×15', 'Calf Raises 3×20'] },
      { day: 'Friday',    title: 'Full Body',      exercises: ['Deadlifts 3×10', 'Bench Press 3×10', 'Lat Pulldown 3×12', 'Plank 3×30s'] },
    ],
    cardio: [
      { day: 'Monday',    title: 'Light Cardio',   exercises: ['Treadmill 20min', 'Jump Rope 5min', 'Cycling 15min', 'Cool Down 5min'] },
      { day: 'Wednesday', title: 'Circuit',        exercises: ['Burpees 3×10', 'Mountain Climbers 3×20', 'Box Jumps 3×10', "Rest 60s"] },
      { day: 'Friday',    title: 'HIIT',           exercises: ['Sprint 30s / Walk 30s ×8', 'Ab Circuit 3×', 'Stretching 10min', ''] },
    ],
    weight_loss: [
      { day: 'Monday',    title: 'Cardio + Core',  exercises: ['Treadmill 30min', 'Crunches 3×20', 'Leg Raises 3×15', 'Plank 3×30s'] },
      { day: 'Wednesday', title: 'Full Body',      exercises: ['Squats 4×15', 'Push-ups 4×12', 'Rows 4×12', 'Jump Squat 3×12'] },
      { day: 'Friday',    title: 'HIIT Blast',     exercises: ['Burpees 4×10', 'High Knees 3×30s', 'Jumping Jacks 3×30s', 'Ab Finisher'] },
    ],
  },
  intermediate: {
    strength: [
      { day: 'Monday',    title: 'Chest & Triceps', exercises: ['Bench Press 4×8', 'Incline DB Press 4×10', 'Dips 3×12', 'Tricep Pushdown 3×15'] },
      { day: 'Tuesday',   title: 'Back & Biceps',   exercises: ['Deadlift 4×5', 'Pull-ups 4×8', 'Barbell Row 4×8', 'Hammer Curls 3×12'] },
      { day: 'Thursday',  title: 'Legs',            exercises: ['Back Squat 4×8', 'Romanian DL 4×10', 'Leg Press 3×15', 'Calf Raises 4×20'] },
      { day: 'Saturday',  title: 'Shoulders & Abs', exercises: ['OHP 4×8', 'Lateral Rises 4×12', 'Cable Crunch 3×20', 'Hanging Knee Raise 3×15'] },
    ],
  },
  advanced: {
    strength: [
      { day: 'Monday',    title: 'Chest (Volume)',  exercises: ['Bench 5×5', 'DB Incline 4×10', 'Cable Fly 4×12', 'Push-ups Burnout'] },
      { day: 'Tuesday',   title: 'Back (Power)',    exercises: ['Deadlift 5×3', 'Weighted Pull-ups 4×6', 'T-Bar Row 4×8', 'Face Pulls 3×15'] },
      { day: 'Wednesday', title: 'Rest / Active',   exercises: ['Foam Roll 15min', 'Yoga / Stretch 30min', 'Light Walk', ''] },
      { day: 'Thursday',  title: 'Legs (Heavy)',    exercises: ['Squat 5×5', 'Front Squat 3×8', 'Walking Lunges 4×12', 'Leg Curl 4×12'] },
      { day: 'Friday',    title: 'Shoulders',       exercises: ['OHP 5×5', 'Arnold Press 4×10', 'Shrugs 4×12', 'Rear Delt Fly 3×15'] },
      { day: 'Saturday',  title: 'Arms + Core',     exercises: ['EZ Curl 4×10', 'Close-grip Bench 4×10', 'Cable Crunch 4×20', 'Dragon Flag 3×8'] },
    ],
  },
};

function initWorkoutGenerator() {
  const form   = document.getElementById('workoutForm');
  const output = document.getElementById('workoutOutput');
  if (!form || !output) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const level = document.getElementById('wLevel').value;
    const goal  = document.getElementById('wGoal').value;

    const plan = workoutPlans[level]?.[goal] || workoutPlans[level]?.strength;
    if (!plan) { showToast('Plan unavailable for this combination. Try another!', 'info'); return; }

    output.innerHTML = `
      <p class="section-label">Your Personalized Plan</p>
      <div class="workout-plan-grid">
        ${plan.map(day => `
          <div class="workout-day-card">
            <div class="workout-day">${day.day}</div>
            <div class="workout-title">${day.title}</div>
            <ul class="workout-exercises">
              ${day.exercises.filter(Boolean).map(ex => `<li>${ex}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    `;
    output.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ============================================
   SUPPLEMENT RECOMMENDER
   ============================================ */
const supplementRecs = {
  weight_loss:  [
    { icon: '🔥', name: 'Pre Workout', reason: 'Boosts energy for cardio sessions' },
    { icon: '💊', name: 'BCAA',        reason: 'Preserves muscle during calorie deficit' },
    { icon: '🥛', name: 'Whey Protein',reason: 'Meets protein needs on low calories' },
  ],
  muscle_gain: [
    { icon: '🥛', name: 'Whey Protein', reason: 'Fast post-workout muscle repair' },
    { icon: '⚡', name: 'Creatine',      reason: 'Increases strength and muscle volume' },
    { icon: '💪', name: 'Mass Gainer',   reason: 'Extra calories for muscle growth' },
  ],
  endurance: [
    { icon: '💊', name: 'BCAA',          reason: 'Reduces fatigue during long sessions' },
    { icon: '🔥', name: 'Pre Workout',   reason: 'Sustains energy and focus' },
    { icon: '🥛', name: 'Whey Protein',  reason: 'Recovery after endurance training' },
  ],
  strength: [
    { icon: '⚡', name: 'Creatine',      reason: 'Proven to increase strength output' },
    { icon: '🥛', name: 'Whey Protein',  reason: 'Supports strength-training recovery' },
    { icon: '🔥', name: 'Pre Workout',   reason: 'Improves power and performance' },
  ],
};

function initSupplementRecommender() {
  const form   = document.getElementById('recForm');
  const output = document.getElementById('recOutput');
  if (!form || !output) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const goal = document.getElementById('recGoal').value;
    const recs  = supplementRecs[goal];
    if (!recs) return;

    output.innerHTML = recs.map(r => `
      <div class="rec-card">
        <div class="rec-card-icon">${r.icon}</div>
        <div>
          <div class="rec-card-name">${r.name}</div>
          <div class="rec-card-reason">${r.reason}</div>
        </div>
      </div>
    `).join('');
  });
}

/* ============================================
   NEWSLETTER FORM
   ============================================ */
function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type="email"]').value;
    if (!email) return;
    showToast(`🎉 You're subscribed with ${email}!`, 'success');
    form.reset();
  });
}

/* ============================================
   CURSOR GLOW EFFECT
   ============================================ */
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;
  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
}
