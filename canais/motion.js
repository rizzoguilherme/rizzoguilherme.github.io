(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Relógio BRT ao vivo
  const clockEl = document.getElementById('brtClock');
  if (clockEl) {
    const tick = () => {
      const str = new Date().toLocaleTimeString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        hour12: false
      });
      clockEl.textContent = `${str} BRT`;
    };
    tick();
    setInterval(tick, 1000);
  }

  // 2. Efeito Matrix no site todo (full-page canvas)
  const canvas = document.getElementById('matrixCanvas');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d');
    const glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノRIZZO';
    const fontSize = 14;
    let drops = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const cols = Math.max(1, Math.floor(canvas.width / fontSize));
      drops = Array.from({ length: cols }, () => Math.random() * -30);
    };

    resize();
    window.addEventListener('resize', resize);

    setInterval(() => {
      ctx.fillStyle = 'rgba(0, 2, 0, 0.12)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillStyle = Math.random() > 0.9 ? '#e6ff80' : '#4dff66';
        ctx.fillText(char, x, y);
        if (y > canvas.height && Math.random() > 0.97) {
          drops[i] = 0;
        }
        drops[i] += 0.6;
      }
    }, 55);
  }

  // 2b. Decode Matrix nas letras de OBRAS & CANAIS. com largura travada por caractere
  const titleEl = document.getElementById('matrixTitle');
  if (titleEl && !reduced) {
    const lines = ['OBRAS &', 'CANAIS.'];
    const chars = '0123456789ABCDEFGHIKLMNOPRSTUVWXYZ';
    const charSpans = [];

    const buildLockedSpans = () => {
      titleEl.innerHTML = '';
      charSpans.length = 0;

      lines.forEach((line) => {
        const lineEl = document.createElement('span');
        lineEl.className = 'm-line';
        for (const ch of line) {
          const sp = document.createElement('span');
          sp.className = 'm-char';
          sp.textContent = ch === ' ' ? '\u00A0' : ch;
          sp.dataset.orig = ch;
          lineEl.appendChild(sp);
          charSpans.push(sp);
        }
        titleEl.appendChild(lineEl);
      });

      // Trava a largura real de cada caractere depois que a fonte carregar
      const lockWidths = () => {
        charSpans.forEach((sp) => {
          sp.style.width = '';
          const w = sp.getBoundingClientRect().width;
          if (w > 0) sp.style.width = `${w.toFixed(2)}px`;
        });
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(lockWidths);
      } else {
        lockWidths();
      }
    };

    buildLockedSpans();

    let timer = null;
    let running = false;

    const runScramble = () => {
      if (running) return;
      running = true;
      let step = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        charSpans.forEach((sp, idx) => {
          const orig = sp.dataset.orig;
          if (orig === ' ') return;
          if (idx < step) {
            sp.textContent = orig;
          } else {
            sp.textContent = chars[Math.floor(Math.random() * chars.length)];
          }
        });
        step += 0.55;
        if (step >= charSpans.length) {
          clearInterval(timer);
          charSpans.forEach((sp) => {
            sp.textContent = sp.dataset.orig === ' ' ? '\u00A0' : sp.dataset.orig;
          });
          setTimeout(() => { running = false; }, 450);
        }
      }, 30);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => setTimeout(runScramble, 120));
    } else {
      setTimeout(runScramble, 120);
    }

    titleEl.addEventListener('mouseenter', runScramble);
  }

  // 3. Entrada coreografada
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reduced) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  // 4. Spotlight + Botões magnéticos (desktop)
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    document.querySelectorAll('.contact-btn[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.06;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.08;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  // 5. Copiar link
  const copyBtn = document.getElementById('copyBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        copyBtn.textContent = 'LINK COPIADO ✓';
        setTimeout(() => { copyBtn.textContent = 'COPIAR LINK DA PÁGINA'; }, 1800);
      } catch {
        copyBtn.textContent = 'COPIE PELA BARRA DO NAVEGADOR';
      }
    });
  }
})();
