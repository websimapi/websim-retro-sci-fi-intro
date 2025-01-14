class AudioVisualizer {
  constructor() {
    this.audio = document.getElementById('bgMusic');
    this.canvas = document.getElementById('visualizer');
    this.ctx = this.canvas.getContext('2d');
    this.audioCtx = null;
    this.analyser = null;
    this.source = null;
    this.isInitialized = false;
    this.storySequence = [
      { text: "Deep Space - Sector 7", time: 2000 },
      { text: "Scout Ships on Patrol", time: 4000 },
      { text: "Anomalous Energy Readings Detected", time: 6000 },
      { text: "Battle Cruiser Approaching", time: 8000 },
      { text: "Initiating Planetary Scan...", time: 10000 },
      { text: "Stealth Vessel Signature Found", time: 12000 },
      { text: "Interceptors Launching", time: 14000 },
      { text: "WARNING: Unknown Signatures Present", time: 16000 },
      { text: "Frigates Moving into Position", time: 18000 },
      { text: "Carrier Detected - Multiple Hostiles", time: 20000 },
      { text: "Mothership Entering Sector", time: 22000 },
      { text: "Combat Engagement Imminent", time: 24000 },
      { text: "All Ships - Battle Stations", time: 26000 },
      { text: "Multiple Hostile Entities Confirmed", time: 28000 }
    ];
    this.activeTimers = [];
    this.isPaused = false;
    this.animationFrame = null;
    this.ships = new Set();
    this.projectiles = new Set();
    this.lastFrameTime = 0;
    this.deltaTime = 0;
    this.homeBaseHealth = 100;
    this.baseHealthElement = null;
    this.setupControls();
    this.setupClickHandler();
    this.setupHomeBase();
  }

  setupControls() {
    document.getElementById('startButton').addEventListener('click', () => this.startExperience());
    document.getElementById('toggleButton').addEventListener('click', () => this.togglePlayback());
  }

  async startExperience() {
    if (!this.isInitialized) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioCtx.createAnalyser();
      this.setup();
      this.createStarfield();
      this.initializeStoryElements();
      this.isInitialized = true;
    }
    
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('toggleButton').classList.remove('hidden');
    
    this.audio.play();
    this.startStorySequence();
    this.draw();
    this.lastFrameTime = performance.now();
    this.updateGameState(this.lastFrameTime);
  }

  togglePlayback() {
    const toggleButton = document.getElementById('toggleButton');
    this.isPaused = !this.isPaused;
    
    if (this.isPaused) {
      this.audio.pause();
      toggleButton.textContent = 'Play';
      this.audioCtx.suspend();
      document.body.classList.add('paused');
      this.pauseAllAnimations();
    } else {
      this.audio.play();
      toggleButton.textContent = 'Pause';
      this.audioCtx.resume();
      document.body.classList.remove('paused');
      this.resumeAllAnimations();
    }
  }

  setup() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = 150;
    this.analyser.fftSize = 256;
    this.bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(this.bufferLength);
    
    this.source = this.audioCtx.createMediaElementSource(this.audio);
    this.source.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);
  }

  createStarfield() {
    const starfield = document.getElementById('starfield');
    for (let i = 0; i < 200; i++) {
      const star = document.createElement('div');
      star.style.cssText = `
        position: absolute;
        width: ${Math.random() * 3}px;
        height: ${Math.random() * 3}px;
        background: white;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        opacity: ${Math.random()};
        animation: twinkle ${Math.random() * 3 + 1}s infinite;
      `;
      starfield.appendChild(star);
    }
  }

  initializeStoryElements() {
    this.planetaryScan = document.querySelector('.planetary-scan');
    this.warningOverlay = document.querySelector('.warning-overlay');
    this.storyText = document.querySelector('.story-text');
  }

  startStorySequence() {
    // Clear any existing timers
    this.activeTimers.forEach(timer => clearTimeout(timer));
    this.activeTimers = [];
    
    // Store sequence start time
    this.sequenceStartTime = Date.now();
    
    this.storySequence.forEach((sequence, index) => {
      const timer = setTimeout(() => {
        this.showStoryText(sequence.text);
        this.triggerEffect(index);
      }, sequence.time);
      this.activeTimers.push(timer);
    });
  }

  showStoryText(text) {
    if (this.isPaused) return; // Don't show new text while paused
    
    this.storyText.style.animation = 'none';
    this.storyText.offsetHeight; // Trigger reflow
    this.storyText.textContent = text;
    this.storyText.style.animation = 'textFade 4s forwards';
  }

  triggerEffect(index) {
    switch(index) {
      case 0:
        this.createShip('scout', 'left');
        break;
      case 1:
        this.createShip('scout', 'right');
        setTimeout(() => this.createShip('scout', 'left'), 1000);
        break;
      case 2:
        this.createRadarPing(40, 60);
        break;
      case 3:
        this.createShip('battle', 'right');
        break;
      case 4:
        this.planetaryScan.style.opacity = '1';
        this.planetaryScan.style.left = '50%';
        this.planetaryScan.style.top = '50%';
        this.planetaryScan.style.transform = 'translate(-50%, -50%)';
        break;
      case 5:
        this.createShip('stealth', 'left');
        break;
      case 6:
        this.createShip('interceptor', 'right');
        setTimeout(() => this.createShip('interceptor', 'left'), 1000);
        break;
      case 7:
        this.warningOverlay.style.animation = 'warningFlash 1s infinite';
        this.createAnomaly();
        break;
      case 8:
        this.createShip('frigate', 'left');
        setTimeout(() => this.createShip('frigate', 'right'), 1500);
        break;
      case 9:
        this.createShip('carrier', 'right');
        break;
      case 10:
        this.createShip('mothership', 'left');
        break;
      case 11:
        this.intensifyEffects();
        this.createShip('battle', 'right');
        this.createShip('interceptor', 'left');
        break;
      case 12:
        this.createShip('frigate', 'right');
        this.createShip('stealth', 'left');
        break;
      case 13:
        this.createShip('battle', 'left');
        this.createShip('carrier', 'right');
        setTimeout(() => this.createShip('mothership', 'left'), 2000);
        break;
    }
  }

  createShip(type, side = Math.random() < 0.5 ? 'left' : 'right') {
    const shipContainer = document.createElement('div');
    shipContainer.className = `spacecraft ${type}-ship`;
    
    const shipSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    shipSVG.setAttribute('viewBox', '0 0 100 50');
    shipSVG.classList.add('ship');
    
    let pathData = '';
    let speed = 0;
    let health = 0;
    let fireRate = 0;
    let projectileType = 'energy';

    switch(type) {
      case 'scout':
        pathData = `
          <path d="M10,25 L30,10 L80,10 L90,25 L80,40 L30,40 L10,25" fill="#3498db"/>
          <path d="M20,25 L40,15 L70,15 L80,25 L70,35 L40,35 L20,25" fill="#2980b9"/>
          <circle cx="60" cy="25" r="5" fill="#e74c3c"/>
          <path d="M70,20 L75,25 L70,30" fill="none" stroke="#fff" stroke-width="1"/>
          <circle cx="35" cy="25" r="3" fill="#f1c40f"/>
        `;
        speed = 3;
        health = 50;
        fireRate = 1000;
        break;
      case 'battle':
        pathData = `
          <path d="M5,25 L20,5 L90,5 L95,25 L90,45 L20,45 L5,25" fill="#e74c3c"/>
          <path d="M15,25 L30,10 L80,10 L85,25 L80,40 L30,40 L15,25" fill="#c0392b"/>
          <rect x="40" y="20" width="30" height="10" fill="#95a5a6"/>
          <circle cx="75" cy="25" r="5" fill="#f1c40f"/>
          <path d="M25,15 L35,15 M25,35 L35,35" stroke="#fff" stroke-width="2"/>
          <circle cx="50" cy="25" r="8" fill="#7f8c8d"/>
        `;
        speed = 2;
        health = 100;
        fireRate = 1500;
        projectileType = 'plasma';
        break;
      case 'stealth':
        pathData = `
          <path d="M10,25 L40,15 L90,25 L40,35 Z" fill="#2c3e50" fill-opacity="0.7"/>
          <path d="M30,25 L50,20 L80,25 L50,30 Z" fill="#34495e" fill-opacity="0.7"/>
          <polygon points="70,23 75,25 70,27" fill="#3498db"/>
          <circle cx="45" cy="25" r="2" fill="#3498db" fill-opacity="0.5"/>
        `;
        speed = 4;
        health = 30;
        fireRate = 2000;
        break;
      case 'frigate':
        pathData = `
          <path d="M10,25 L30,5 L85,5 L95,25 L85,45 L30,45 L10,25" fill="#27ae60"/>
          <path d="M20,25 L35,10 L75,10 L85,25 L75,40 L35,40 L20,25" fill="#2ecc71"/>
          <rect x="45" y="15" width="25" height="20" fill="#95a5a6"/>
          <circle cx="65" cy="25" r="6" fill="#f39c12"/>
          <path d="M30,20 L40,20 M30,30 L40,30" stroke="#fff" stroke-width="2"/>
        `;
        speed = 2.5;
        health = 150;
        fireRate = 1800;
        projectileType = 'quantum';
        break;
      case 'interceptor':
        pathData = `
          <path d="M20,25 L45,15 L85,25 L45,35 Z" fill="#8e44ad"/>
          <path d="M35,25 L55,20 L75,25 L55,30 Z" fill="#9b59b6"/>
          <circle cx="65" cy="25" r="3" fill="#f1c40f"/>
          <path d="M40,22 L45,25 L40,28" fill="#ecf0f1"/>
        `;
        speed = 5;
        health = 40;
        fireRate = 800;
        break;
      case 'carrier':
        pathData = `
          <path d="M10,25 L25,5 L85,5 L95,25 L85,45 L25,45 L10,25" fill="#d35400"/>
          <rect x="30" y="10" width="40" height="30" fill="#e67e22"/>
          <circle cx="45" cy="25" r="8" fill="#95a5a6"/>
          <circle cx="65" cy="25" r="8" fill="#95a5a6"/>
          <path d="M20,20 L25,20 M20,30 L25,30" stroke="#fff" stroke-width="2"/>
        `;
        speed = 1.5;
        health = 300;
        fireRate = 2500;
        projectileType = 'plasma';
        break;
      case 'mothership':
        pathData = `
          <path d="M20,25 L35,5 L65,5 L80,25 L65,45 L35,45 Z" fill="#9b59b6"/>
          <circle cx="50" cy="25" r="15" fill="#8e44ad"/>
          <circle cx="50" cy="25" r="10" fill="#2c3e50"/>
          <circle cx="50" cy="25" r="5" fill="#f1c40f"/>
          <path d="M30,15 L20,25 L30,35" fill="none" stroke="#ecf0f1" stroke-width="2"/>
          <path d="M70,15 L80,25 L70,35" fill="none" stroke="#ecf0f1" stroke-width="2"/>
          <circle cx="50" cy="25" r="20" fill="none" stroke="#8e44ad" stroke-width="1" stroke-dasharray="4 2"/>
        `;
        speed = 1;
        health = 500;
        fireRate = 3000;
        projectileType = 'quantum';
        break;
    }
    
    shipSVG.innerHTML = pathData;
    shipContainer.appendChild(shipSVG);
    
    // Adjust ship direction based on side
    if (side === 'right') {
      shipContainer.style.transform = 'scaleX(-1)';
    }
    
    document.getElementById('scene').appendChild(shipContainer);

    const shipData = {
      element: shipContainer,
      type,
      speed,
      health,
      fireRate,
      lastFired: 0,
      projectileType,
      startingSide: side,
      bounds: shipContainer.getBoundingClientRect()
    };
    
    this.ships.add(shipData);
    this.startShipBehavior(shipData);
  }

  startShipBehavior(ship) {
    // Determine ship's side and target
    ship.startingSide = ship.element.getBoundingClientRect().left < window.innerWidth / 2 ? 'left' : 'right';
    
    const fireProjectile = () => {
      if (this.isPaused) return;
      
      const now = Date.now();
      if (now - ship.lastFired >= ship.fireRate) {
        ship.lastFired = now;
        this.createProjectile(ship);
      }
    };

    // Start firing behavior
    setInterval(fireProjectile, ship.fireRate);
  }

  createProjectile(ship) {
    const projectile = document.createElement('div');
    projectile.className = `projectile ${ship.projectileType}`;
    const bounds = ship.element.getBoundingClientRect();
    
    projectile.style.left = `${bounds.left + bounds.width}px`;
    projectile.style.top = `${bounds.top + bounds.height / 2}px`;
    
    document.getElementById('scene').appendChild(projectile);
    
    const projectileData = {
      element: projectile,
      speed: 12,
      direction: this.getProjectileDirection(ship.type),
      type: ship.projectileType,
      damage: this.getProjectileDamage(ship.projectileType)
    };
    
    this.projectiles.add(projectileData);
  }

  getProjectileDamage(type) {
    const damages = {
      energy: 10,
      plasma: 20,
      quantum: 30
    };
    return damages[type] || 10;
  }

  getProjectileDirection(shipType) {
    // Get the ship's current position
    const ship = Array.from(this.ships).find(s => s.type === shipType);
    if (!ship) return { x: 1, y: 0 };

    // Determine direction based on starting side
    const baseDirection = ship.startingSide === 'left' ? 1 : -1;
    
    const directions = {
      scout: { x: baseDirection, y: 0 },
      battle: { x: baseDirection, y: 0 },
      stealth: { x: baseDirection, y: 0.2 },
      mothership: { x: baseDirection, y: 0 },
      frigate: { x: baseDirection, y: 0 },
      interceptor: { x: baseDirection, y: 0 },
      carrier: { x: baseDirection, y: 0 }
    };
    return directions[shipType] || { x: baseDirection, y: 0 };
  }

  createShieldEffect(bounds) {
    const shield = document.createElement('div');
    shield.className = 'shield-effect';
    shield.style.cssText = `
      left: ${bounds.left + bounds.width / 2}px;
      top: ${bounds.top + bounds.height / 2}px;
      width: ${bounds.width}px;
      height: ${bounds.height}px;
      border: 2px solid #3498db;
    `;
    document.getElementById('scene').appendChild(shield);
    setTimeout(() => shield.remove(), 1000);
  }

  updateGameState(timestamp) {
    if (this.isPaused) return;
    
    this.deltaTime = timestamp - this.lastFrameTime;
    this.lastFrameTime = timestamp;

    // Update projectiles
    this.projectiles.forEach(projectile => {
      const bounds = projectile.element.getBoundingClientRect();
      const newX = bounds.left + projectile.direction.x * projectile.speed;
      const newY = bounds.top + projectile.direction.y * projectile.speed;
      
      projectile.element.style.transform = `translate(${projectile.direction.x * projectile.speed}px, ${projectile.direction.y * projectile.speed}px)`;

      // Remove off-screen projectiles
      if (newX < 0 || newX > window.innerWidth || newY < 0 || newY > window.innerHeight) {
        projectile.element.remove();
        this.projectiles.delete(projectile);
      }
    });

    // Update ships
    this.ships.forEach(ship => {
      ship.bounds = ship.element.getBoundingClientRect();
      
      // Check if ships have crossed to the opposite side
      if ((ship.startingSide === 'left' && ship.bounds.left > window.innerWidth) ||
          (ship.startingSide === 'right' && ship.bounds.right < 0)) {
        // Different ships cause different damage amounts
        const damageAmount = {
          scout: 5,
          battle: 15,
          stealth: 10,
          frigate: 20,
          interceptor: 8,
          carrier: 25,
          mothership: 40
        }[ship.type] || 10;
        
        this.damageHomeBase(damageAmount);
        ship.element.remove();
        this.ships.delete(ship);
      }
    });

    // Check collisions
    this.checkCollisions();

    requestAnimationFrame(this.updateGameState.bind(this));
  }

  checkCollisions() {
    this.projectiles.forEach(projectile => {
      const projectileBounds = projectile.element.getBoundingClientRect();
      
      this.ships.forEach(ship => {
        if (this.detectCollision(projectileBounds, ship.bounds)) {
          this.handleCollision(projectile, ship);
        }
      });
    });
  }

  detectCollision(bounds1, bounds2) {
    return !(bounds1.right < bounds2.left || 
             bounds1.left > bounds2.right || 
             bounds1.bottom < bounds2.top || 
             bounds1.top > bounds2.bottom);
  }

  handleCollision(projectile, ship) {
    // Create explosion effect
    this.createExplosionEffect(ship.bounds);
    
    // Remove projectile
    projectile.element.remove();
    this.projectiles.delete(projectile);
    
    // Damage ship
    ship.health -= projectile.damage;
    
    if (ship.health <= 0) {
      this.destroyShip(ship);
    } else {
      ship.element.style.filter = 'brightness(2)';
      setTimeout(() => {
        if (ship.element) {
          ship.element.style.filter = '';
        }
      }, 100);
    }
  }

  createExplosionEffect(bounds) {
    const explosion = document.createElement('div');
    explosion.className = 'explosion';
    explosion.style.cssText = `
      position: absolute;
      left: ${bounds.left + bounds.width / 2}px;
      top: ${bounds.top + bounds.height / 2}px;
      transform: translate(-50%, -50%);
      width: 20px;
      height: 20px;
      background: radial-gradient(circle, #fff, #ff0);
      border-radius: 50%;
      animation: explode 0.5s forwards;
      z-index: 5;
    `;
    
    document.getElementById('scene').appendChild(explosion);
    setTimeout(() => explosion.remove(), 500);
  }

  destroyShip(ship) {
    this.createExplosionEffect(ship.bounds);
    ship.element.remove();
    this.ships.delete(ship);
  }

  pauseAllAnimations() {
    // Add paused class to story text
    this.storyText.classList.add('paused');
    
    // Pause all animated elements
    document.body.style.setProperty('animation-play-state', 'paused', 'important');
    
    // Get all elements with animations
    const animatedElements = document.querySelectorAll(
      '.spacecraft, .energy-beam, .planetary-scan, .scan-line, ' +
      '.radar-ping, .anomaly, .warning-overlay, #starfield > div, .story-text'
    );
    
    // Pause each element's animations
    animatedElements.forEach(element => {
      element.style.setProperty('animation-play-state', 'paused', 'important');
    });

    // Stop the visualizer animation
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    // Pause all active timers
    this.activeTimers.forEach(timer => clearTimeout(timer));
  }

  resumeAllAnimations() {
    // Remove paused class from story text
    this.storyText.classList.remove('paused');
    
    // Resume all animated elements
    document.body.style.setProperty('animation-play-state', 'running', 'important');
    
    // Get all elements with animations
    const animatedElements = document.querySelectorAll(
      '.spacecraft, .energy-beam, .planetary-scan, .scan-line, ' +
      '.radar-ping, .anomaly, .warning-overlay, #starfield > div, .story-text'
    );
    
    // Resume each element's animations
    animatedElements.forEach(element => {
      element.style.setProperty('animation-play-state', 'running', 'important');
    });

    // Restart the visualizer animation
    if (!this.animationFrame) {
      this.draw();
    }

    // Restart story sequence from current point
    this.restartStoryFromCurrentPoint();
  }

  restartStoryFromCurrentPoint() {
    // Calculate how much time has passed
    const currentTime = Date.now() - this.sequenceStartTime;
    
    // Filter and adjust remaining sequences
    const remainingSequences = this.storySequence.filter(seq => seq.time > currentTime)
      .map(seq => ({
        ...seq,
        time: seq.time - currentTime
      }));

    // Start remaining sequences
    remainingSequences.forEach((sequence) => {
      const timer = setTimeout(() => {
        this.showStoryText(sequence.text);
        this.triggerEffect(this.storySequence.findIndex(s => s.text === sequence.text));
      }, sequence.time);
      this.activeTimers.push(timer);
    });
  }

  draw() {
    if (this.analyser && !this.isPaused) {
      this.analyser.getByteFrequencyData(this.dataArray);
      
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      const barWidth = this.canvas.width / this.bufferLength * 2.5;
      let x = 0;
      
      for (let i = 0; i < this.bufferLength; i++) {
        const barHeight = this.dataArray[i] / 2;
        
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#3498db');
        gradient.addColorStop(1, '#2980b9');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, this.canvas.height - barHeight, barWidth, barHeight);
        
        x += barWidth + 1;
      }
      
      this.animationFrame = requestAnimationFrame(this.draw.bind(this));
    }
  }

  createRadarPing(x, y) {
    const ping = document.createElement('div');
    ping.className = 'radar-ping';
    ping.style.left = `${x}%`;
    ping.style.top = `${y}%`;
    ping.style.animation = 'radarPing 2s infinite';
    document.getElementById('scene').appendChild(ping);
  }

  createAnomaly() {
    const anomaly = document.createElement('div');
    anomaly.className = 'anomaly';
    anomaly.style.left = `${Math.random() * 80 + 10}%`;
    anomaly.style.top = `${Math.random() * 80 + 10}%`;
    anomaly.style.animation = 'anomalyPulse 2s infinite';
    document.getElementById('scene').appendChild(anomaly);
  }

  intensifyEffects() {
    for(let i = 0; i < 3; i++) {
      setTimeout(() => this.createAnomaly(), i * 1000);
    }
    document.querySelector('.energy-beam').style.animation = 'beamScan 4s infinite';
  }

  setupClickHandler() {
    const scene = document.getElementById('scene');
    scene.addEventListener('click', (e) => {
      if (!this.isPaused) {
        this.createBombExplosion(e.clientX, e.clientY);
      }
    });
    
    // Add touch support
    scene.addEventListener('touchstart', (e) => {
      if (!this.isPaused) {
        e.preventDefault(); // Prevent default touch behavior
        const touch = e.touches[0];
        this.createBombExplosion(touch.clientX, touch.clientY);
      }
    });
  }

  createBombExplosion(x, y) {
    // Create initial bomb drop effect
    const bomb = document.createElement('div');
    bomb.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      width: 8px;
      height: 8px;
      background: #e74c3c;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      z-index: 4;
      pointer-events: none;
      animation: bombDrop 0.5s forwards;
    `;
    document.getElementById('scene').appendChild(bomb);

    // Create explosion after bomb drop
    setTimeout(() => {
      // Remove the bomb
      bomb.remove();

      // Create main explosion
      const explosion = document.createElement('div');
      explosion.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(231,76,60,0.8) 0%, rgba(231,76,60,0) 70%);
        transform: translate(-50%, -50%) scale(0);
        border-radius: 50%;
        z-index: 4;
        pointer-events: none;
        animation: bombExplosion 0.8s forwards;
      `;
      document.getElementById('scene').appendChild(explosion);

      // Create shockwave
      const shockwave = document.createElement('div');
      shockwave.style.cssText = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        width: 40px;
        height: 40px;
        border: 4px solid #e74c3c;
        transform: translate(-50%, -50%) scale(0);
        border-radius: 50%;
        z-index: 4;
        pointer-events: none;
        animation: shockwave 1s forwards;
      `;
      document.getElementById('scene').appendChild(shockwave);

      // Check for ships in explosion radius
      this.ships.forEach(ship => {
        const shipBounds = ship.element.getBoundingClientRect();
        const shipCenterX = shipBounds.left + shipBounds.width / 2;
        const shipCenterY = shipBounds.top + shipBounds.height / 2;
        
        // Calculate distance from explosion to ship center
        const distance = Math.sqrt(
          Math.pow(x - shipCenterX, 2) + 
          Math.pow(y - shipCenterY, 2)
        );

        // If ship is within explosion radius
        if (distance < 100) {
          // Calculate damage based on distance (more damage closer to center)
          const damage = Math.floor(50 * (1 - distance / 100));
          ship.health -= damage;

          // Create hit effect on ship
          ship.element.classList.add('hit');
          setTimeout(() => ship.element.classList.remove('hit'), 100);

          // Check if ship is destroyed
          if (ship.health <= 0) {
            this.destroyShip(ship);
          }
        }
      });

      // Cleanup
      setTimeout(() => {
        explosion.remove();
        shockwave.remove();
      }, 1000);
    }, 500);
  }

  setupHomeBase() {
    const healthContainer = document.createElement('div');
    healthContainer.id = 'homeBaseHealth';
    
    const healthBar = document.createElement('div');
    healthBar.id = 'healthBar';
    healthBar.style.width = '100%';
    healthBar.style.height = '20px';
    healthBar.style.background = '#3498db';
    
    healthContainer.appendChild(healthBar);
    document.body.appendChild(healthContainer);
    
    this.baseHealthElement = healthBar;
    this.updateHealthBar();
  }

  updateHealthBar() {
    if (this.baseHealthElement) {
      this.baseHealthElement.style.width = `${this.homeBaseHealth}%`;
      
      // Update health bar color based on remaining health
      if (this.homeBaseHealth > 60) {
        this.baseHealthElement.style.background = '#3498db';
      } else if (this.homeBaseHealth > 30) {
        this.baseHealthElement.style.background = '#f1c40f';
      } else {
        this.baseHealthElement.style.background = '#e74c3c';
      }
    }
  }

  damageHomeBase(amount) {
    this.homeBaseHealth = Math.max(0, this.homeBaseHealth - amount);
    this.updateHealthBar();
    
    // Flash effect when taking damage
    const container = document.getElementById('homeBaseHealth');
    container.classList.add('damage-flash');
    setTimeout(() => container.classList.remove('damage-flash'), 300);
    
    // Check for game over
    if (this.homeBaseHealth <= 0) {
      this.gameOver();
    }
  }

  gameOver() {
    this.isPaused = true;
    this.audio.pause();
    
    const gameOverScreen = document.createElement('div');
    gameOverScreen.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.9);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 20px;
      z-index: 1000;
    `;
    
    const gameOverText = document.createElement('h1');
    gameOverText.textContent = 'Base Destroyed - Mission Failed';
    gameOverText.style.cssText = `
      color: #e74c3c;
      font-family: 'Orbitron', sans-serif;
      font-size: 36px;
      text-align: center;
    `;
    
    const restartButton = document.createElement('button');
    restartButton.textContent = 'Restart Mission';
    restartButton.className = 'button';
    restartButton.addEventListener('click', () => {
      window.location.reload();
    });
    
    gameOverScreen.appendChild(gameOverText);
    gameOverScreen.appendChild(restartButton);
    document.body.appendChild(gameOverScreen);
  }

}

document.addEventListener('DOMContentLoaded', () => {
  window.visualizer = new AudioVisualizer();
});