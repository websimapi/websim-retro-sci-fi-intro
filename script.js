class AudioVisualizer {
  constructor() {
    this.audio = document.getElementById('bgMusic');
    this.canvas = document.getElementById('visualizer');
    this.ctx = this.canvas.getContext('2d');
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    this.analyser = this.audioCtx.createAnalyser();
    this.source = null;
    this.setup();
    this.createStarfield();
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
    
    this.audio.play().catch(e => console.log("Audio play failed:", e));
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

  draw() {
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
    
    requestAnimationFrame(this.draw.bind(this));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const visualizer = new AudioVisualizer();
  visualizer.draw();
});

// Add click-to-start functionality for browsers that require user interaction
document.addEventListener('click', () => {
  const audio = document.getElementById('bgMusic');
  if (audio.paused) {
    audio.play();
  }
}, { once: true });