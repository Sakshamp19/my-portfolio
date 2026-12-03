/**
 * Linear / Vercel / GetLayers Style Interactions
 * - Dynamic spotlight tracking (flashlight gradient)
 * - Magnetic pull on interactive buttons & nav links
 * - Lightweight data stream canvas in Hero
 * - Clipboard copy interaction
 */
document.addEventListener('DOMContentLoaded', () => {
  initSpotlightTracking();
  initMagneticElements();
  initStreamCanvas();
  initCopyEmail();
  initScrollSpy();
  initMobileDrawer();
  initAiCommandPalette();
});

/* ========================================================
   SPOTLIGHT TRACKING (FLASHLIGHT GRADIENT)
   ======================================================== */
function initSpotlightTracking() {
  const cards = document.querySelectorAll('.spotlight-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ========================================================
   MAGNETIC ELEMENTS (SUBTLE CURSOR ATTRACTION)
   ======================================================== */
function initMagneticElements() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const targets = document.querySelectorAll('.magnetic-target');

  targets.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) * 0.25;
      const deltaY = (e.clientY - centerY) * 0.25;

      el.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
      el.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    });

    el.addEventListener('mouseenter', () => {
      el.style.transition = 'none';
    });
  });
}

/* ========================================================
   ABSTRACT DATA STREAM CANVAS (HERO BACKGROUND)
   ======================================================== */
function initStreamCanvas() {
  const canvas = document.getElementById('streamCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let isVisible = true;

  function resize() {
    width = canvas.parentElement.offsetWidth;
    height = canvas.parentElement.offsetHeight;
    canvas.width = width;
    canvas.height = height;
    initParticles();
  }

  function initParticles() {
    particles = [];
    const count = Math.min(32, Math.floor(width / 40));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speedX: 0.4 + Math.random() * 0.8,
        length: 20 + Math.random() * 40,
        alpha: 0.15 + Math.random() * 0.3,
        color: Math.random() > 0.5 ? '#0070f3' : '#00df8f'
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Subtle horizontal grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    const step = 60;
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw stream packets
    particles.forEach(p => {
      p.x += p.speedX;
      if (p.x > width + p.length) {
        p.x = -p.length;
        p.y = Math.random() * height;
      }

      const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.length, p.y);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(1, p.color);

      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.length, p.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    if (isVisible) {
      requestAnimationFrame(draw);
    }
  }

  window.addEventListener('resize', resize);
  resize();
  draw();

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) draw();
  }, { threshold: 0.1 });

  observer.observe(canvas);
}

/* ========================================================
   COPY EMAIL INTERACTION
   ======================================================== */
function initCopyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  if (!btn) return;

  const email = 'sakshamp428@gmail.com';

  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(email).then(() => {
      const orig = btn.innerText;
      btn.innerText = 'Copied!';
      btn.style.color = '#00df8f';
      btn.style.borderColor = '#00df8f';

      setTimeout(() => {
        btn.innerText = orig;
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 2000);
    }).catch(() => {
      window.location.href = `mailto:${email}`;
    });
  });
}

/* ========================================================
   SCROLLSPY FOR GLASS NAV
   ======================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-30% 0px -60% 0px'
  });

  sections.forEach(s => observer.observe(s));
}

/* ========================================================
   MOBILE NAVIGATION DRAWER
   ======================================================== */
function initMobileDrawer() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    drawer.setAttribute('aria-hidden', String(!isOpen));
  });

  drawer.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    });
  });
}

/* ========================================================
   ⌘K AI COMMAND PALETTE (RAG STREAMING + JD FIT ANALYZER)
   ======================================================== */
function initAiCommandPalette() {
  const modal = document.getElementById('aiCommandModal');
  if (!modal) return;

  const openTriggers = [
    document.getElementById('openAiModalNav'),
    document.getElementById('openAiModalHero'),
    document.getElementById('openAiModalMobile')
  ].filter(Boolean);

  const closeBtn = document.getElementById('closeAiModalBtn');
  const tabButtons = modal.querySelectorAll('.ai-tab-btn');
  const tabRag = document.getElementById('aiTabRag');
  const tabJd = document.getElementById('aiTabJd');

  const askForm = document.getElementById('aiAskForm');
  const questionInput = document.getElementById('aiQuestionInput');
  const askSubmitBtn = document.getElementById('aiAskSubmitBtn');
  const answerBox = document.getElementById('aiAnswerBox');
  const citationsRow = document.getElementById('aiCitationsRow');

  const telGuardrail = document.getElementById('telGuardrail');
  const telCache = document.getElementById('telCache');
  const telLatency = document.getElementById('telLatency');
  const telModel = document.getElementById('telModel');

  const jdForm = document.getElementById('aiJdForm');
  const jdInput = document.getElementById('aiJdInput');
  const jdSubmitBtn = document.getElementById('aiJdSubmitBtn');
  const jdResultBox = document.getElementById('aiJdResultBox');

  let activeContextHint = '';

  function openModal(tabName = 'rag') {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    switchTab(tabName);
    setTimeout(() => {
      if (tabName === 'rag' && questionInput) questionInput.focus();
      if (tabName === 'jd' && jdInput) jdInput.focus();
    }, 30);
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function switchTab(tabName) {
    tabButtons.forEach(btn => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    if (tabRag) tabRag.classList.toggle('active', tabName === 'rag');
    if (tabJd) tabJd.classList.toggle('active', tabName === 'jd');
  }

  openTriggers.forEach(btn => btn.addEventListener('click', () => openModal('rag')));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('open')) {
        closeModal();
      } else {
        openModal('rag');
      }
    } else if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Inline "Ask AI" triggers on Experience / Project cards
  document.querySelectorAll('.ask-ai-inline').forEach(btn => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.aiPrompt || '';
      activeContextHint = btn.dataset.aiContext || '';
      openModal('rag');
      if (questionInput && prompt) {
        questionInput.value = prompt;
        submitRagQuery(prompt, activeContextHint);
      }
    });
  });

  // Preset chips in RAG tab
  modal.querySelectorAll('.ai-preset-chip:not(.jd-preset-btn)').forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.dataset.prompt || '';
      activeContextHint = '';
      if (questionInput) questionInput.value = prompt;
      submitRagQuery(prompt, '');
    });
  });

  // Preset chips in JD tab
  modal.querySelectorAll('.jd-preset-btn').forEach(chip => {
    chip.addEventListener('click', () => {
      if (jdInput) jdInput.value = chip.dataset.jd || '';
    });
  });

  if (askForm) {
    askForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (questionInput?.value || '').trim();
      if (!q) return;
      submitRagQuery(q, activeContextHint);
      activeContextHint = '';
    });
  }

  if (jdForm) {
    jdForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const jd = (jdInput?.value || '').trim();
      if (!jd) return;
      submitJdAnalysis(jd);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSimpleMarkdown(raw) {
    const escaped = escapeHtml(raw);
    const withCode = escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
    const withBold = withCode.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    const lines = withBold.split('\n');
    let html = '';
    let inList = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        html += `<li>${trimmed.slice(2)}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        if (trimmed) {
          html += `<p>${trimmed}</p>`;
        }
      }
    }
    if (inList) html += '</ul>';
    return `<div class="ai-answer-body">${html}</div>`;
  }

  function renderCitations(citations) {
    if (!citationsRow) return;
    if (!Array.isArray(citations) || citations.length === 0) {
      citationsRow.style.display = 'none';
      return;
    }

    citationsRow.innerHTML = `<span class="mono" style="font-size:0.7rem;color:var(--text-dim);">SOURCES:</span>` +
      citations.map(c => `
        <button type="button" class="ai-citation-pill" data-target="${escapeHtml(c.section)}">
          ${escapeHtml(c.sectionLabel)} (${Math.round((c.confidence || 0) * 100)}%)
        </button>
      `).join('');

    citationsRow.style.display = 'flex';
    citationsRow.querySelectorAll('.ai-citation-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const target = pill.dataset.target;
        closeModal();
        const el = target ? document.querySelector(target) : null;
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  async function submitRagQuery(question, contextHint) {
    if (!answerBox) return;

    if (askSubmitBtn) {
      askSubmitBtn.disabled = true;
      askSubmitBtn.innerText = '...';
    }
    if (citationsRow) citationsRow.style.display = 'none';
    if (telGuardrail) {
      telGuardrail.className = 'tel-pill';
      telGuardrail.innerText = 'GUARDRAIL: SCANNING...';
    }
    if (telCache) telCache.innerText = 'CACHE: —';
    if (telLatency) telLatency.innerText = 'RETRIEVAL: —';

    answerBox.innerHTML = '<div class="mono" style="font-size:0.8rem;color:var(--text-sub);">Retrieving verified context &amp; streaming Gemini response...</div>';

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, contextHint })
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || !contentType.includes('text/event-stream')) {
        const errData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        if (errData.guardrail === 'BLOCKED' && telGuardrail) {
          telGuardrail.className = 'tel-pill block';
          telGuardrail.innerText = `GUARDRAIL: BLOCKED (${errData.ruleId || 'RULE'})`;
        }
        const hintHtml = errData.setupHint ? `<div style="margin-top:8px;color:var(--text-sub);">${escapeHtml(errData.setupHint)}</div>` : '';
        answerBox.innerHTML = `<div class="ai-error-banner">${escapeHtml(errData.error || 'Request failed.')}${hintHtml}</div>`;
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let currentEvent = 'message';
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;
            try {
              const payload = JSON.parse(payloadStr);
              if (currentEvent === 'meta') {
                if (telGuardrail) {
                  telGuardrail.className = 'tel-pill pass';
                  telGuardrail.innerText = `GUARDRAIL: ${payload.guardrail || 'PASS'}`;
                }
                if (telCache) telCache.innerText = `CACHE: ${payload.cache || 'MISS'}`;
                if (telLatency) telLatency.innerText = `RETRIEVAL: ${payload.retrievalMs ?? 0}ms`;
                if (telModel && payload.model) telModel.innerText = `MODEL: ${payload.model}`;
                renderCitations(payload.citations);
              } else if (currentEvent === 'delta' && payload.text) {
                accumulatedText += payload.text;
                answerBox.innerHTML = formatSimpleMarkdown(accumulatedText);
              } else if (currentEvent === 'error') {
                answerBox.innerHTML = `<div class="ai-error-banner">${escapeHtml(payload.message || 'Streaming error')}</div>`;
              }
            } catch (_) {
              // Ignore malformed fragment
            }
          }
        }
      }
    } catch (err) {
      answerBox.innerHTML = `<div class="ai-error-banner">${escapeHtml(err.message || 'Network error reaching /api/ask. Deploy on Vercel or run vercel dev.')}</div>`;
    } finally {
      if (askSubmitBtn) {
        askSubmitBtn.disabled = false;
        askSubmitBtn.innerText = 'Ask';
      }
    }
  }

  async function submitJdAnalysis(jobDescription) {
    if (!jdResultBox) return;

    if (jdSubmitBtn) {
      jdSubmitBtn.disabled = true;
      jdSubmitBtn.innerText = 'Analyzing...';
    }
    jdResultBox.innerHTML = '<div class="mono" style="font-size:0.8rem;color:var(--text-sub);">Mapping JD requirements against verified resume &amp; project evidence...</div>';

    try {
      const response = await fetch('/api/match-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription })
      });

      const data = await response.json();
      if (!response.ok) {
        const hintHtml = data.setupHint ? `<div style="margin-top:8px;color:var(--text-sub);">${escapeHtml(data.setupHint)}</div>` : '';
        jdResultBox.innerHTML = `<div class="ai-error-banner">${escapeHtml(data.error || 'Analysis failed.')}${hintHtml}</div>`;
        return;
      }

      const matchesHtml = Array.isArray(data.matchedRequirements)
        ? data.matchedRequirements.map(m => `
            <div class="jd-match-item">
              <div class="jd-match-top">
                <span class="jd-req-title">${escapeHtml(m.requirement)}</span>
                <span class="jd-strength-badge">${escapeHtml(m.strength || 'Match')}</span>
              </div>
              <div style="font-size:0.84rem;color:var(--text-sub);margin-bottom:6px;">${escapeHtml(m.evidence)}</div>
              <button type="button" class="ai-citation-pill jd-jump" data-target="${escapeHtml(m.section || '#experience')}">
                Jump to ${escapeHtml(m.section || '#experience')}
              </button>
            </div>
          `).join('')
        : '';

      const gapsHtml = Array.isArray(data.gaps) && data.gaps.length
        ? `<div style="margin-top:12px;font-size:0.82rem;color:var(--text-sub);"><span class="mono" style="color:var(--text-dim);">GAPS / NOT LISTED:</span> ${data.gaps.map(g => escapeHtml(g)).join(' • ')}</div>`
        : '';

      jdResultBox.innerHTML = `
        <div class="jd-score-header">
          <div class="jd-score-num">${Number(data.matchScore || 0)}%</div>
          <div>
            <div class="mono" style="font-size:0.72rem;color:var(--cyan-accent);">VERIFIED EVIDENCE FIT</div>
            <div style="font-size:0.88rem;color:#fff;">${escapeHtml(data.verdict || '')}</div>
          </div>
        </div>
        ${matchesHtml}
        ${gapsHtml}
      `;

      jdResultBox.querySelectorAll('.jd-jump').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.target;
          closeModal();
          const el = target ? document.querySelector(target) : null;
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        });
      });
    } catch (err) {
      jdResultBox.innerHTML = `<div class="ai-error-banner">${escapeHtml(err.message || 'Network error reaching /api/match-jd.')}</div>`;
    } finally {
      if (jdSubmitBtn) {
        jdSubmitBtn.disabled = false;
        jdSubmitBtn.innerText = 'Analyze Fit';
      }
    }
  }
}
