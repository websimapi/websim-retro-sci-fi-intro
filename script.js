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
      { text: "Anomalous Energy Readings Detected", time: 6000 },
      { text: "Initiating Planetary Scan...", time: 10000 },
      { text: "WARNING: Unknown Signatures Present", time: 14000 },
      { text: "Multiple Hostile Entities Confirmed", time: 18000 }
    ];
    this.activeTimers = [];
    this.isPaused = false;
    this.animationFrame = null;
    this.setupControls();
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
      case 1:
        this.createRadarPing(40, 60);
        break;
      case 2:
        this.planetaryScan.style.opacity = '1';
        this.planetaryScan.style.left = '50%';
        this.planetaryScan.style.top = '50%';
        this.planetaryScan.style.transform = 'translate(-50%, -50%)';
        break;
      case 3:
        this.warningOverlay.style.animation = 'warningFlash 1s infinite';
        this.createAnomaly();
        break;
      case 4:
        this.intensifyEffects();
        break;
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
}

document.addEventListener('DOMContentLoaded', () => {
  window.visualizer = new AudioVisualizer();
});