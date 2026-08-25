/* ============================================
   EFEITOS - effects.js
   ============================================ */

/* --------------------------------------------------
   1. MÚSICA AUTOMÁTICA — começa em 02:36 e reinicia do mesmo ponto
   -------------------------------------------------- */
let _musicPlaying = false;
let _progressInterval = null;

function _syncPlayerUI(playing) {
  const playIcon  = document.getElementById('play-icon');
  const soundIcon = document.getElementById('sound-icon');
  const iconWrap  = document.getElementById('music-icon-wrap');
  if (playIcon)  playIcon.className  = playing ? 'fas fa-pause' : 'fas fa-play';
  if (soundIcon) soundIcon.className = playing ? 'fas fa-volume-up' : 'fas fa-volume-mute';
  if (iconWrap)  iconWrap.classList.toggle('playing', playing);
}

function _startProgress(audio) {
  clearInterval(_progressInterval);
  const bar = document.getElementById('music-progress');
  if (!bar) return;
  _progressInterval = setInterval(() => {
    if (audio.duration) bar.style.width = (audio.currentTime / audio.duration * 100) + '%';
  }, 500);
}

// Função global chamada pelos botões do player
function toggleMusic() {
  const audio = document.getElementById('bg-music');
  if (!audio) return;
  if (_musicPlaying) {
    audio.pause();
    _musicPlaying = false;
    clearInterval(_progressInterval);
    _syncPlayerUI(false);
  } else {
    audio.play().then(() => {
      _musicPlaying = true;
      _syncPlayerUI(true);
      _startProgress(audio);
    }).catch(() => {});
  }
}

(function () {
  const audio = document.getElementById('bg-music');
  if (!audio) return;

  // Define o ponto de início: 2:36 = 156 segundos
  const START_TIME = 156;

  // Listener permanente de fim de música — reinicia sempre do 2:36
  audio.addEventListener('ended', function restartFromPoint() {
    const bar = document.getElementById('music-progress');
    if (bar) bar.style.width = '0%';
    clearInterval(_progressInterval);
    audio.currentTime = START_TIME;
    audio.play().then(() => {
      _musicPlaying = true;
      _syncPlayerUI(true);
      _startProgress(audio);
    }).catch(() => {
      _musicPlaying = false;
      _syncPlayerUI(false);
    });
  });

  function tryPlay() {
    audio.volume = 0.6;

    // Assim que os metadados carregarem, pula para 2:36
    function setStartTime() {
      if (audio.duration && audio.duration > START_TIME) {
        audio.currentTime = START_TIME;
      }
    }

    if (audio.readyState >= 1) {
      setStartTime();
    } else {
      audio.addEventListener('loadedmetadata', setStartTime, { once: true });
    }

    const p = audio.play();
    if (p !== undefined) {
      p.then(() => {
        _musicPlaying = true;
        _syncPlayerUI(true);
        _startProgress(audio);
      }).catch(() => {
        // Browser bloqueou autoplay — aguarda clique do usuário
        _syncPlayerUI(false);

        const unlock = () => {
          // Garante que o tempo está correto antes de tocar
          if (audio.duration && audio.duration > START_TIME) {
            audio.currentTime = START_TIME;
          }
          audio.play().then(() => {
            _musicPlaying = true;
            _syncPlayerUI(true);
            _startProgress(audio);
          }).catch(() => {});
        };
        document.addEventListener('click',      unlock, { once: true });
        document.addEventListener('touchstart', unlock, { once: true });
        document.addEventListener('keydown',    unlock, { once: true });
      });
    }
  }

  if (document.readyState === 'complete') {
    tryPlay();
  } else {
    window.addEventListener('load', tryPlay);
  }
})();


/* --------------------------------------------------
   2. CONTADOR DE VISITAS REAL (API online)
   Cada pessoa que abrir o site incrementa +1
   Os dados ficam salvos nos servidores da API.
   -------------------------------------------------- */
(function () {
  const el = document.getElementById('view-count');
  if (!el) return;

  // ⚠️ MUDE "junior-perfil-site" para um nome único seu
  // Exemplo: "bergzin-xs-perfil" ou "meusite-2026"
  // Não use o mesmo nome que outra pessoa, senão divide o contador.
  const NAMESPACE = 'junior-perfil-site';
  const KEY       = 'views';
  const HIT_URL   = `https://api.countapi.xyz/hit/${NAMESPACE}/${KEY}`;
  const GET_URL   = `https://api.countapi.xyz/get/${NAMESPACE}/${KEY}`;

  function animateCount(target) {
    let cur = 0;
    const duration = 1000;
    const step = Math.max(1, Math.floor(target / 60));
    function tick() {
      cur = Math.min(cur + step, target);
      el.textContent = cur.toLocaleString('pt-BR');
      if (cur < target) requestAnimationFrame(tick);
    }
    tick();
  }

  // Só incrementa 1x por sessão de browser
  // (evita inflar ao dar F5 infinitamente)
  if (!sessionStorage.getItem('_visited')) {
    sessionStorage.setItem('_visited', '1');
    // Bate na API — incrementa e retorna o novo total
    fetch(HIT_URL)
      .then(r => r.json())
      .then(data => {
        if (data && data.value != null) animateCount(data.value);
      })
      .catch(() => {
        // Fallback: só lê sem incrementar
        fetch(GET_URL)
          .then(r => r.json())
          .then(data => { if (data && data.value != null) animateCount(data.value); })
          .catch(() => { el.textContent = '—'; });
      });
  } else {
    // Já visitou nessa sessão — só mostra o valor atual
    fetch(GET_URL)
      .then(r => r.json())
      .then(data => { if (data && data.value != null) animateCount(data.value); })
      .catch(() => { el.textContent = '—'; });
  }
})();


/* --------------------------------------------------
   3. ONLINE COUNT FLUTUANTE
   -------------------------------------------------- */
(function () {
  const el = document.getElementById('online-count');
  if (!el) return;
  let base = 1;
  function randomize() {
    const delta = Math.floor(Math.random() * 2);
    base = Math.max(1, Math.min(3, base + (Math.random() > 0.5 ? delta : -delta)));
    el.textContent = base;
    setTimeout(randomize, Math.random() * 7000 + 4000);
  }
  setTimeout(randomize, 3000);
})();


/* --------------------------------------------------
   4. RIPPLE NOS BOTÕES
   -------------------------------------------------- */
(function () {
  const style = document.createElement('style');
  style.textContent = `@keyframes rippleAnim { to { transform: scale(2.5); opacity: 0; } }`;
  document.head.appendChild(style);

  document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const r = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      r.style.cssText = `
        position:absolute; width:${size}px; height:${size}px;
        left:${e.clientX - rect.left - size / 2}px;
        top:${e.clientY - rect.top - size / 2}px;
        background:rgba(255,255,255,0.07); border-radius:50%;
        transform:scale(0); animation:rippleAnim 0.5s linear;
        pointer-events:none; z-index:5;
      `;
      this.appendChild(r);
      setTimeout(() => r.remove(), 500);
    });
  });
})();


/* --------------------------------------------------
   5. SPARKLE AO CLICAR
   -------------------------------------------------- */
(function () {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes sparkleAnim {
      to { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  document.addEventListener('click', (e) => {
    const colors = ['#ffffff', '#aaaaaa', '#666666', '#444444'];
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('div');
      const angle = (i / 5) * 360;
      const dist = Math.random() * 35 + 15;
      const size = Math.random() * 4 + 2;
      const color = colors[Math.floor(Math.random() * colors.length)];
      s.style.cssText = `
        position:fixed; left:${e.clientX}px; top:${e.clientY}px;
        width:${size}px; height:${size}px;
        background:${color}; border-radius:50%;
        pointer-events:none; z-index:9999;
        box-shadow: 0 0 ${size * 2}px ${color};
        animation:sparkleAnim 0.55s ease-out forwards;
        --dx:${Math.cos((angle * Math.PI) / 180) * dist}px;
        --dy:${Math.sin((angle * Math.PI) / 180) * dist}px;
      `;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 550);
    }
  });
})();


/* --------------------------------------------------
   6. TÍTULO DA ABA ANIMADO
   -------------------------------------------------- */
(function () {
  const frames = ['🖤 junior', '· junior', '🖤 junior', '· · junior'];
  let i = 0;
  setInterval(() => { document.title = frames[i++ % frames.length]; }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) document.title = '👋 volta logo...';
  });
})();


/* --------------------------------------------------
   7. FADE NAS IMAGENS
   -------------------------------------------------- */
(function () {
  document.querySelectorAll('img').forEach(img => {
    img.style.cssText += 'opacity:0; transition:opacity 0.5s ease;';
    if (img.complete) img.style.opacity = '1';
    else img.addEventListener('load', () => { img.style.opacity = '1'; });
  });
})();
