function calculateTime(now = new Date()) {
  const currentYear = now.getFullYear();
  const isNewYear = now.getMonth() === 0 && now.getDate() === 1;
  const targetYear = currentYear + 1;
  const target = new Date(targetYear, 0, 1, 0, 0, 0);
  const difference = target - now;

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / (1000 * 60)) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    currentYear,
    targetYear,
    isNewYear
  };
}

let renderedState = '';

function renderState(time) {
  const root = document.getElementById('root');
  const state = time.isNewYear ? `celebration-${time.currentYear}` : `countdown-${time.targetYear}`;

  if (renderedState !== state) {
    if (time.isNewYear) {
      document.title = `Bonne année ${time.currentYear} !`;
      root.innerHTML = `
        <main class="container celebration">
          <h1 class="new-year-message">Bonne année <span>${time.currentYear}</span> !</h1>
        </main>
      `;
    } else {
      document.title = `Décompte vers ${time.targetYear}`;
      root.innerHTML = `
        <main class="container">
          <h1 class="label">Cap sur <span id="target-year">${time.targetYear}</span></h1>
          <section class="countdown" aria-label="Compte à rebours avant le nouvel an">
            <div class="countdown-clock" id="countdown-display" aria-hidden="true"></div>
            <div class="countdown-items">
              <div class="countdown-item">
                <span class="countdown-number" id="days-display">00</span>
                <span class="countdown-label">Jours</span>
              </div>
              <div class="countdown-item">
                <span class="countdown-number" id="hours-display">00</span>
                <span class="countdown-label">Heures</span>
              </div>
              <div class="countdown-item">
                <span class="countdown-number" id="minutes-display">00</span>
                <span class="countdown-label">Minutes</span>
              </div>
              <div class="countdown-item">
                <span class="countdown-number" id="seconds-display">00</span>
                <span class="countdown-label">Secondes</span>
              </div>
            </div>
          </section>
        </main>
      `;
    }

    renderedState = state;
  }

  if (time.isNewYear) {
    return;
  }

  const values = [
    String(time.days).padStart(2, '0'),
    String(time.hours).padStart(2, '0'),
    String(time.minutes).padStart(2, '0'),
    String(time.seconds).padStart(2, '0')
  ];
  const display = values.join(':');
  const clock = document.getElementById('countdown-display');

  if (clock.textContent !== display) {
    clock.textContent = display;
  }

  document.getElementById('days-display').textContent = values[0];
  document.getElementById('hours-display').textContent = values[1];
  document.getElementById('minutes-display').textContent = values[2];
  document.getElementById('seconds-display').textContent = values[3];
}

function startConfetti() {
  const canvas = document.getElementById('fireworks');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#324fe1', '#ff765e', '#ffd166', '#54c5b2', '#e84a5f', '#ffffff'];
  const confetti = [];
  const iconPaths = ['/cqlj.ico', '/moyenneexpress.ico'];
  const iconImages = iconPaths.map((path) => {
    const image = new Image();
    image.src = path;
    return image;
  });

  class Confetti {
    constructor(index = 0, initial = false) {
      this.x = Math.random() * canvas.width;
      this.y = initial ? -Math.random() * canvas.height : -20;
      this.vx = (Math.random() - 0.5) * 3;
      this.vy = Math.random() * 2 + 2;
      this.gravity = 0.02 + Math.random() * 0.03;
      this.width = Math.random() * 8 + 5;
      this.height = Math.random() * 5 + 3;
      this.iconSize = 18 + Math.random() * 10;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.18;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      if (index === 0) {
        this.icon = iconImages[0];
      } else if (index === 1) {
        this.icon = iconImages[1];
      } else if (Math.random() < 0.16) {
        this.icon = iconImages[Math.floor(Math.random() * iconImages.length)];
      } else {
        this.icon = null;
      }
      this.opacity = 1;
      this.life = 0;
      this.maxLife = 360 + Math.random() * 180;
    }

    update() {
      this.life += 1;
      this.x += this.vx;
      this.y += this.vy;
      this.vy += this.gravity;
      this.vx *= 0.995;
      this.rotation += this.rotationSpeed;
      if (this.life > this.maxLife - 60) {
        this.opacity = Math.max(0, (this.maxLife - this.life) / 60);
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.opacity;
      if (this.icon && this.icon.complete && this.icon.naturalWidth > 0) {
        ctx.drawImage(this.icon, -this.iconSize / 2, -this.iconSize / 2, this.iconSize, this.iconSize);
      } else {
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      }
      ctx.restore();
    }
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initialConfettiCount = reduceMotion ? 20 : 60;
  const spawnInterval = reduceMotion ? 10 : 4;
  const spawnCount = reduceMotion ? 1 : 2;
  let frameCount = 0;

  for (let i = 0; i < initialConfettiCount; i++) {
    confetti.push(new Confetti(i, true));
  }

  const animate = () => {
    const now = new Date();
    if (now.getMonth() !== 0 || now.getDate() !== 1) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    frameCount += 1;
    if (frameCount % spawnInterval === 0) {
      for (let i = 0; i < spawnCount; i++) {
        confetti.push(new Confetti());
      }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = confetti.length - 1; i >= 0; i--) {
      confetti[i].update();
      confetti[i].draw();
      if (confetti[i].life >= confetti[i].maxLife || confetti[i].y > canvas.height + 30) {
        confetti.splice(i, 1);
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  };

  animate();
}

let previousCelebrationYear = null;

function updateCountdown() {
  const time = calculateTime();
  renderState(time);

  if (time.isNewYear && previousCelebrationYear !== time.currentYear) {
    startConfetti();
  }
  previousCelebrationYear = time.isNewYear ? time.currentYear : null;
}

updateCountdown();
setInterval(updateCountdown, 1000);

fetch('/api/visitors')
  .then(response => {
    if (!response.ok) {
      throw new Error(`Visitor count request failed: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    const visitorCount = document.getElementById('visitor-count');
    if (visitorCount) {
      visitorCount.textContent = data.count;
    }
  })
  .catch(error => console.error('Error fetching visitor count:', error));
