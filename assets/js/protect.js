/* ============================================
   PROTEÇÃO DE DEVTOOLS - protect.js (v2)
   ============================================ */
(function () {
  'use strict';

  var _toastOn = false;

  /* --------------------------------------------------
     BLOQUEAR CLIQUE DIREITO
  -------------------------------------------------- */
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    _showToast();
    return false;
  }, true);

  /* --------------------------------------------------
     BLOQUEAR TECLAS DE DEVTOOLS E ATALHOS
     NÃO usa debugger nem reload automático
  -------------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    var k    = e.key;
    var ctrl = e.ctrlKey || e.metaKey;
    var sh   = e.shiftKey;

    var blocked = (
      k === 'F12'                                                              ||
      (ctrl && sh  && ['i','I','j','J','c','C','k','K','e','E'].includes(k))  ||
      (ctrl && !sh && ['u','U','s','S','a','A','p','P'].includes(k))
    );

    if (blocked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      _showToast();
      return false;
    }
  }, true);

  /* --------------------------------------------------
     BLOQUEAR PRINT SCREEN
  -------------------------------------------------- */
  document.addEventListener('keyup', function (e) {
    if (e.key === 'PrintScreen') {
      try { navigator.clipboard.writeText(''); } catch (_) {}
      _showToast();
    }
  }, true);

  /* --------------------------------------------------
     BLOQUEAR SELEÇÃO / DRAG / COPY
  -------------------------------------------------- */
  document.addEventListener('selectstart', function (e) {
    var tag = (document.activeElement || {}).tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault(); return false;
    }
  }, true);

  document.addEventListener('dragstart', function (e) {
    e.preventDefault(); return false;
  }, true);

  document.addEventListener('copy', function (e) {
    var tag = (document.activeElement || {}).tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault(); return false;
    }
  }, true);

  /* CSS — bloqueia seleção de texto */
  var _css = document.createElement('style');
  _css.textContent = [
    '* { -webkit-user-select:none!important; user-select:none!important; }',
    'input, textarea { user-select:text!important; -webkit-user-select:text!important; }'
  ].join('');
  document.head.appendChild(_css);

  /* --------------------------------------------------
     LIMPAR CONSOLE A CADA 3s (sem reload)
  -------------------------------------------------- */
  setInterval(function () {
    try { console.clear(); } catch (_) {}
  }, 3000);

  /* --------------------------------------------------
     TOAST DE AVISO VISUAL
  -------------------------------------------------- */
  function _showToast(msg) {
    if (_toastOn) return;
    _toastOn = true;

    var t = document.createElement('div');
    t.textContent = msg || '🚫 ação bloqueada';
    t.style.cssText = [
      'position:fixed',
      'top:20px',
      'left:50%',
      'transform:translateX(-50%) translateY(-70px)',
      'background:rgba(8,8,16,0.96)',
      'border:1px solid rgba(191,95,255,0.45)',
      'color:#f0e6ff',
      'font-family:Space Grotesk,sans-serif',
      'font-size:0.83rem',
      'font-weight:600',
      'padding:10px 24px',
      'border-radius:40px',
      'z-index:2147483647',
      'backdrop-filter:blur(14px)',
      'box-shadow:0 4px 24px rgba(191,95,255,0.3),0 8px 40px rgba(0,0,0,0.6)',
      'letter-spacing:0.04em',
      'transition:transform 0.32s cubic-bezier(0.34,1.56,0.64,1)',
      'pointer-events:none',
      'white-space:nowrap'
    ].join(';');

    document.body.appendChild(t);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        t.style.transform = 'translateX(-50%) translateY(0)';
      });
    });

    setTimeout(function () {
      t.style.transform = 'translateX(-50%) translateY(-70px)';
      setTimeout(function () {
        if (t.parentNode) t.remove();
        _toastOn = false;
      }, 340);
    }, 1800);
  }

})();
