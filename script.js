/* ==========================================================================
   Interactive Engine & Audio Controller — Rahmatillo & Mashhura
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const welcomeScreen = document.getElementById('welcome-screen');
  const unlockBtn = document.getElementById('unlockBtn');
  const musicToggle = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const galleryItems = document.querySelectorAll('.g-item img');

  let audioContext = null;
  let isSynthesizedAudioRunning = false;

  // Web Audio API Synthesizer Fallback for soothing ambient chords
  function startAmbientSynth() {
    if (isSynthesizedAudioRunning) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = new AudioCtx();
      
      const freqs = [146.83, 220.00, 293.66, 349.23, 440.00]; // Islamic Bayati nasheed ambient scale
      const masterGain = audioContext.createGain();
      masterGain.gain.setValueAtTime(0.08, audioContext.currentTime);
      masterGain.connect(audioContext.destination);

      freqs.forEach((freq, idx) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioContext.currentTime);

        // LFO Tremolo
        const lfo = audioContext.createOscillator();
        lfo.frequency.setValueAtTime(0.2 + idx * 0.05, audioContext.currentTime);
        const lfoGain = audioContext.createGain();
        lfoGain.gain.setValueAtTime(0.02, audioContext.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);

        gain.gain.setValueAtTime(0.04, audioContext.currentTime);
        osc.connect(gain);
        gain.connect(masterGain);

        osc.start();
        lfo.start();
      });

      isSynthesizedAudioRunning = true;
    } catch (e) {
      console.log('Audio Context notice:', e);
    }
  }

  function stopAmbientSynth() {
    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }
    isSynthesizedAudioRunning = false;
  }

  // Toggle Audio Playback
  function playAudio() {
    if (bgMusic) {
      bgMusic.play().then(() => {
        musicToggle.classList.add('playing');
        musicToggle.innerHTML = '<i class="fa-solid fa-music"></i>';
      }).catch((err) => {
        console.log('Direct playback catch:', err);
        startAmbientSynth();
        musicToggle.classList.add('playing');
      });
    } else {
      startAmbientSynth();
      musicToggle.classList.add('playing');
    }
  }

  function pauseAudio() {
    if (bgMusic) {
      bgMusic.pause();
    }
    stopAmbientSynth();
    musicToggle.classList.remove('playing');
    musicToggle.innerHTML = '<i class="fa-solid fa-music"></i>';
  }

  function toggleAudio() {
    if (musicToggle.classList.contains('playing')) {
      pauseAudio();
    } else {
      playAudio();
    }
  }

  // Unlock Welcome Screen
  if (unlockBtn && welcomeScreen) {
    unlockBtn.addEventListener('click', () => {
      welcomeScreen.classList.add('unlocked');
      playAudio();
    });
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', toggleAudio);
  }

  // Live Countdown Timer (August 22, 2026 00:00:00)
  const targetDate = new Date('2026-08-22T05:00:00').getTime();
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minutesEl) minutesEl.textContent = '00';
      if (secondsEl) secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);
  updateCountdown();

  // Falling Petals
  function initPetals() {
    const container = document.getElementById('petals-container');
    if (!container) return;
    const petalEmojis = ['🌸', '🌺', '🌼', '🌷'];
    const totalPetals = window.innerWidth < 600 ? 10 : 16;

    for (let i = 0; i < totalPetals; i++) {
      const petal = document.createElement('div');
      petal.className = 'petal-fall';
      petal.textContent = petalEmojis[i % petalEmojis.length];
      petal.style.left = `${Math.random() * 95}%`;
      petal.style.animationDuration = `${7 + Math.random() * 8}s`;
      petal.style.animationDelay = `${Math.random() * 10}s`;
      petal.style.fontSize = `${12 + Math.random() * 10}px`;
      container.appendChild(petal);
    }
  }

  if (window.requestIdleCallback) {
    window.requestIdleCallback(initPetals);
  } else {
    setTimeout(initPetals, 300);
  }

  // Lightbox Modal for Gallery Images
  galleryItems.forEach(img => {
    img.addEventListener('click', () => {
      if (lightboxModal && lightboxImg) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || 'Gallery photo';
        lightboxModal.classList.add('active');
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => {
      lightboxModal.classList.remove('active');
    });
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        lightboxModal.classList.remove('active');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxModal && lightboxModal.classList.contains('active')) {
      lightboxModal.classList.remove('active');
    }
  });

  // Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('vis');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach(el => observer.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('vis'));
  }
});
