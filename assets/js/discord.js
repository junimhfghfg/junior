/* ============================================
   DISCORD ACTIVITY (Lanyard API) - discord.js
   
   Como funcionar:
   1. Entre no servidor do Lanyard: discord.gg/lanyard
   2. Pegue seu Discord User ID (ative Modo Desenvolvedor
      em Configurações > Avançado, depois clique com direito
      no seu perfil > Copiar ID)
   3. Substitua SEU_DISCORD_ID abaixo pelo seu ID real
   ============================================ */

const DISCORD_ID = 'SEU_DISCORD_ID'; // ← TROQUE AQUI pelo seu ID do Discord

/* --------------------------------------------------
   CONSTANTES DE STATUS
-------------------------------------------------- */
const STATUS_COLOR = {
  online:    { hex: '#22c55e', label: 'online',     emoji: '🟢' },
  idle:      { hex: '#f59e0b', label: 'ausente',    emoji: '🟡' },
  dnd:       { hex: '#ef4444', label: 'não perturbe',emoji: '🔴' },
  offline:   { hex: '#6b7280', label: 'offline',    emoji: '⚫' },
};

/* --------------------------------------------------
   INJETAR CSS DO CARD
-------------------------------------------------- */
const discordStyles = document.createElement('style');
discordStyles.textContent = `
  /* ---- SEÇÃO DO DISCORD ---- */
  .discord-section {
    padding: 0 24px 4px;
    animation: fadeUp 0.7s 0.65s cubic-bezier(0.4,0,0.2,1) both;
  }

  .discord-section-title {
    font-size: 0.68rem;
    font-weight: 600;
    color: #6b5a8a;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 8px;
  }

  /* ---- STATUS BADGE (ONLINE / IDLE / DND / OFFLINE) ---- */
  .discord-status-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(192,132,252,0.1);
    border-radius: 10px;
    margin-bottom: 8px;
    transition: border-color 0.3s;
  }
  .discord-status-bar:hover { border-color: rgba(192,132,252,0.3); }

  .ds-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: 0 0 6px currentColor;
    transition: background 0.4s;
  }
  .ds-name  { font-size: 0.82rem; font-weight: 600; color: #f0e6ff; flex:1; }
  .ds-label { font-size: 0.72rem; color: #6b5a8a; margin-left: auto; }

  /* ---- ACTIVITY CARD ---- */
  .activity-card {
    display: none; /* oculto por padrão, JS mostra quando tiver atividade */
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(192,132,252,0.12);
    border-radius: 10px;
    transition: border-color 0.3s, opacity 0.4s;
    overflow: hidden;
  }
  .activity-card.visible { display: flex; }
  .activity-card:hover   { border-color: rgba(192,132,252,0.35); }

  /* Ícone / imagem do jogo */
  .activity-img-wrap {
    position: relative;
    flex-shrink: 0;
    width: 52px;
    height: 52px;
  }
  .activity-img-main {
    width: 52px;
    height: 52px;
    border-radius: 10px;
    object-fit: cover;
    background: rgba(192,132,252,0.1);
  }
  .activity-img-small {
    position: absolute;
    bottom: -4px;
    right: -4px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid #0d0d18;
    object-fit: cover;
    display: none;
  }
  .activity-img-small.visible { display: block; }

  /* Texto */
  .activity-info { flex: 1; min-width: 0; }
  .activity-name {
    font-size: 0.82rem;
    font-weight: 700;
    color: #f0e6ff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 3px;
  }
  .activity-detail {
    font-size: 0.72rem;
    color: #a78bca;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 2px;
    line-height: 1.4;
  }
  .activity-detail.muted { color: #6b5a8a; }

  /* Tempo decorrido */
  .activity-elapsed {
    font-size: 0.68rem;
    color: #6b5a8a;
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }

  /* Tag "Jogando" */
  .activity-tag {
    font-size: 0.65rem;
    font-weight: 700;
    color: #22c55e;
    background: rgba(34,197,94,0.1);
    border: 1px solid rgba(34,197,94,0.25);
    border-radius: 4px;
    padding: 2px 7px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    flex-shrink: 0;
    align-self: flex-start;
  }
  .activity-tag.listening {
    color: #1ed760;
    background: rgba(30,215,96,0.1);
    border-color: rgba(30,215,96,0.25);
  }
  .activity-tag.watching {
    color: #38bdf8;
    background: rgba(56,189,248,0.1);
    border-color: rgba(56,189,248,0.25);
  }
  .activity-tag.custom {
    color: #c084fc;
    background: rgba(192,132,252,0.1);
    border-color: rgba(192,132,252,0.25);
  }

  /* Placeholder quando offline */
  .activity-offline {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    color: #6b5a8a;
    font-size: 0.78rem;
    font-style: italic;
  }

  /* Spotify bar */
  .spotify-bar {
    height: 3px;
    background: rgba(255,255,255,0.07);
    border-radius: 10px;
    margin-top: 6px;
    overflow: hidden;
  }
  .spotify-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #1ed760, #17a84a);
    border-radius: 10px;
    transition: width 1s linear;
  }

  /* Loading skeleton */
  .discord-loading {
    height: 52px;
    background: linear-gradient(90deg,
      rgba(255,255,255,0.03) 25%,
      rgba(255,255,255,0.07) 50%,
      rgba(255,255,255,0.03) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 10px;
  }
  @keyframes shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
`;
document.head.appendChild(discordStyles);

/* --------------------------------------------------
   INJETAR HTML NA PÁGINA
   (antes do music-player)
-------------------------------------------------- */
function injectDiscordHTML() {
  const musicPlayer = document.getElementById('music-player');
  if (!musicPlayer) return;

  const section = document.createElement('div');
  section.className = 'discord-section';
  section.id = 'discord-section';
  section.innerHTML = `
    <!-- Status bar -->
    <div class="discord-status-bar" id="ds-status-bar">
      <div class="ds-dot" id="ds-dot" style="background:#6b7280; color:#6b7280;"></div>
      <span class="ds-name" id="ds-username">carregando...</span>
      <span class="ds-label" id="ds-label">⚫ offline</span>
    </div>

    <!-- Activity card (jogo / spotify / app) -->
    <div class="activity-card" id="activity-card">
      <div class="activity-img-wrap">
        <img class="activity-img-main" id="act-img-main" src="" alt="" />
        <img class="activity-img-small" id="act-img-small" src="" alt="" />
      </div>
      <div class="activity-info">
        <div class="activity-name"  id="act-name"></div>
        <div class="activity-detail" id="act-detail1"></div>
        <div class="activity-detail muted" id="act-detail2"></div>
        <div class="spotify-bar" id="spotify-bar" style="display:none">
          <div class="spotify-bar-fill" id="spotify-fill" style="width:0%"></div>
        </div>
        <div class="activity-elapsed" id="act-elapsed"></div>
      </div>
      <div class="activity-tag" id="act-tag">Jogando</div>
    </div>
  `;

  // Insere um divider antes e injeta o bloco
  const divBefore = document.createElement('div');
  divBefore.className = 'divider';
  musicPlayer.parentNode.insertBefore(divBefore, musicPlayer);
  musicPlayer.parentNode.insertBefore(section, musicPlayer);
}

/* --------------------------------------------------
   FORMATAR TEMPO DECORRIDO
-------------------------------------------------- */
function formatElapsed(ms) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} decorrido`;
  return `${m}:${String(s).padStart(2,'0')} decorrido`;
}

/* --------------------------------------------------
   PROCESSAR ATIVIDADE DO DISCORD
-------------------------------------------------- */
let elapsedInterval = null;
let spotifyInterval = null;

function updateActivity(data) {
  const card        = document.getElementById('activity-card');
  const dot         = document.getElementById('ds-dot');
  const statusLabel = document.getElementById('ds-label');
  const dsUsername  = document.getElementById('ds-username');

  if (!card) return;

  // --- Status geral ---
  const status = data.discord_status || 'offline';
  const sc     = STATUS_COLOR[status] || STATUS_COLOR.offline;
  if (dot)         { dot.style.background = sc.hex; dot.style.color = sc.hex; }
  if (statusLabel) statusLabel.textContent = `${sc.emoji} ${sc.label}`;
  if (dsUsername)  dsUsername.textContent  = data.discord_user?.username || 'usuário';

  // Atualiza status-dot principal do avatar
  const avatarDot = document.querySelector('.status-dot');
  if (avatarDot) {
    avatarDot.style.background = sc.hex;
    avatarDot.style.boxShadow  = `0 0 8px ${sc.hex}`;
  }

  // --- Limpa timers anteriores ---
  clearInterval(elapsedInterval);
  clearInterval(spotifyInterval);

  // --- Atividades ---
  const activities = data.activities || [];

  // Spotify tem prioridade para mostrar
  const spotify   = data.listening_to_spotify ? data.spotify : null;
  // Jogo / app = primeiro que não seja "Custom Status" (type 4)
  const gameAct   = activities.find(a => a.type !== 4);

  if (spotify) {
    showSpotify(spotify, card);
  } else if (gameAct) {
    showGame(gameAct, card);
  } else {
    card.classList.remove('visible');
  }
}

/* ---- SPOTIFY ---- */
function showSpotify(sp, card) {
  const imgMain  = document.getElementById('act-img-main');
  const imgSmall = document.getElementById('act-img-small');
  const name     = document.getElementById('act-name');
  const det1     = document.getElementById('act-detail1');
  const det2     = document.getElementById('act-detail2');
  const elapsed  = document.getElementById('act-elapsed');
  const tag      = document.getElementById('act-tag');
  const sBar     = document.getElementById('spotify-bar');
  const sFill    = document.getElementById('spotify-fill');

  if (imgMain) { imgMain.src = sp.album_art_url || ''; imgMain.style.borderRadius = '8px'; }
  if (imgSmall) imgSmall.classList.remove('visible');
  if (name) name.textContent = sp.song || 'Música desconhecida';
  if (det1) det1.textContent = sp.artist || '';
  if (det2) det2.textContent = `💿 ${sp.album || ''}`;
  if (tag)  { tag.textContent = '♫ Spotify'; tag.className = 'activity-tag listening'; }
  if (sBar) sBar.style.display = 'block';

  function updateBar() {
    if (!sp.timestamps) return;
    const now  = Date.now();
    const pct  = Math.min(100, ((now - sp.timestamps.start) / (sp.timestamps.end - sp.timestamps.start)) * 100);
    if (sFill)   sFill.style.width = pct + '%';
    if (elapsed) {
      const remaining = Math.max(0, Math.floor((sp.timestamps.end - now) / 1000));
      const m = Math.floor(remaining / 60);
      const s = remaining % 60;
      elapsed.textContent = `-${m}:${String(s).padStart(2,'0')}`;
    }
  }
  updateBar();
  spotifyInterval = setInterval(updateBar, 1000);
  card.classList.add('visible');
}

/* ---- JOGO / APP ---- */
function showGame(act, card) {
  const imgMain  = document.getElementById('act-img-main');
  const imgSmall = document.getElementById('act-img-small');
  const name     = document.getElementById('act-name');
  const det1     = document.getElementById('act-detail1');
  const det2     = document.getElementById('act-detail2');
  const elapsed  = document.getElementById('act-elapsed');
  const tag      = document.getElementById('act-tag');
  const sBar     = document.getElementById('spotify-bar');

  if (sBar) sBar.style.display = 'none';

  // Imagem principal (large image)
  const largeKey = act.assets?.large_image;
  const appId    = act.application_id;

  if (largeKey && appId) {
    if (largeKey.startsWith('mp:external/')) {
      // URL externa
      const url = 'https://media.discordapp.net/' + largeKey.replace('mp:', '');
      if (imgMain) imgMain.src = url;
    } else {
      if (imgMain) imgMain.src = `https://cdn.discordapp.com/app-assets/${appId}/${largeKey}.png`;
    }
    if (imgMain) imgMain.style.borderRadius = '10px';
  } else if (appId) {
    if (imgMain) imgMain.src = `https://dcdn.dstn.to/app-icons/${appId}`;
  } else {
    if (imgMain) imgMain.src = '';
  }

  // Imagem pequena (small image / ícone do jogo)
  const smallKey = act.assets?.small_image;
  if (smallKey && appId && imgSmall) {
    if (smallKey.startsWith('mp:external/')) {
      imgSmall.src = 'https://media.discordapp.net/' + smallKey.replace('mp:', '');
    } else {
      imgSmall.src = `https://cdn.discordapp.com/app-assets/${appId}/${smallKey}.png`;
    }
    imgSmall.classList.add('visible');
  } else if (imgSmall) {
    imgSmall.classList.remove('visible');
  }

  if (name) name.textContent = act.name || 'Atividade';

  if (det1) det1.textContent = act.details || '';
  if (det2) det2.textContent = act.state   || '';

  // Tag
  if (tag) {
    if (act.type === 2)      { tag.textContent = '♫ Ouvindo';  tag.className = 'activity-tag listening'; }
    else if (act.type === 3) { tag.textContent = '📺 Assistindo'; tag.className = 'activity-tag watching'; }
    else                     { tag.textContent = '🎮 Jogando'; tag.className = 'activity-tag'; }
  }

  // Tempo decorrido
  if (act.timestamps?.start) {
    function tick() {
      const ms = Date.now() - act.timestamps.start;
      if (elapsed) elapsed.textContent = formatElapsed(ms);
    }
    tick();
    elapsedInterval = setInterval(tick, 1000);
  } else {
    if (elapsed) elapsed.textContent = '';
  }

  card.classList.add('visible');
}

/* --------------------------------------------------
   BUSCAR DADOS DA API LANYARD
-------------------------------------------------- */
async function fetchLanyard() {
  if (DISCORD_ID === 'SEU_DISCORD_ID') {
    // ID não configurado — mostra aviso no card de status
    const ds = document.getElementById('ds-username');
    const dl = document.getElementById('ds-label');
    if (ds) ds.textContent = 'configure o ID';
    if (dl) dl.textContent = '⚠️ veja discord.js';
    return;
  }

  try {
    const res  = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`);
    const json = await res.json();
    if (json.success) {
      updateActivity(json.data);
    }
  } catch (err) {
    // Silencioso — tenta de novo no próximo intervalo
  }
}

/* --------------------------------------------------
   WEBSOCKET (tempo real) — mais rápido que polling
-------------------------------------------------- */
function connectLanyardWS() {
  if (DISCORD_ID === 'SEU_DISCORD_ID') return;

  let ws;
  let heartbeatInterval;

  function connect() {
    ws = new WebSocket('wss://api.lanyard.rest/socket');

    ws.onopen = () => {
      // Subscribe ao usuário
      ws.send(JSON.stringify({
        op: 2,
        d: { subscribe_to_id: DISCORD_ID }
      }));
    };

    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);

      // op 1 = hello (heartbeat interval)
      if (msg.op === 1) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ op: 3 }));
          }
        }, msg.d.heartbeat_interval);
      }

      // op 0 = event (INIT_STATE ou PRESENCE_UPDATE)
      if (msg.op === 0 && msg.d) {
        updateActivity(msg.d);
      }
    };

    ws.onclose = () => {
      clearInterval(heartbeatInterval);
      // Reconecta após 5s
      setTimeout(connect, 5000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }

  connect();
}

/* --------------------------------------------------
   INIT
-------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  injectDiscordHTML();

  // Busca inicial via REST
  fetchLanyard();

  // Conecta WebSocket para atualizações em tempo real
  connectLanyardWS();
});
