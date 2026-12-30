/* MentoraHub — Renderizador Modular Palco Cockpit (Zero CDN, CSP estrita) */
(function () {
  'use strict';

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderTransparencia(containerId, data) {
    const root = document.getElementById(containerId);
    if (!root || !data) return;
    root.innerHTML = '';

    const grid = el('div', 'metrics-grid');
    data.indicadores.forEach((item) => {
      const card = el('article', 'metric-card');
      const num = el('div', 'metric-number', Number(item.valor).toLocaleString('pt-BR'));
      const unit = el('span', 'metric-unit', ' ' + item.unidade);
      const label = el('div', 'metric-label', item.label);
      card.appendChild(num);
      card.appendChild(unit);
      card.appendChild(label);
      grid.appendChild(card);
    });
    root.appendChild(grid);

    const notice = el(
      'p',
      'audit-notice',
      `${data.periodicidade}. Última atualização: ${data.ultima_atualizacao}.`
    );
    root.appendChild(notice);
  }

  function renderCarrossel(containerId, lista, labelGrupo) {
    const root = document.getElementById(containerId);
    if (!root || !Array.isArray(lista)) return;
    root.innerHTML = '';

    const ativos = lista.filter((p) => p.status === 'ativo');
    if (ativos.length === 0) return;

    const stage = el('div', 'mh-stage');
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', labelGrupo);
    stage.tabIndex = 0;

    const viewport = el('div', 'mh-carousel-viewport');
    const progressBar = el('div', 'mh-progress-bar');
    const progressFill = el('div', 'mh-progress-fill');
    progressBar.appendChild(progressFill);
    viewport.appendChild(progressBar);

    const track = el('div', 'mh-carousel-track');

    ativos.forEach((pessoa) => {
      const slide = el('article', 'mh-carousel-card');

      const ring = el('div', 'mh-avatar-ring');
      const driveUrl = pessoa.foto_fallback_drive_id
        ? `https://drive.google.com/thumbnail?id=${pessoa.foto_fallback_drive_id}&sz=w400`
        : '';

      if (pessoa.foto || driveUrl) {
        const img = el('img', 'mh-teacher-img');
        img.alt = 'Foto de ' + pessoa.nome;
        img.loading = 'lazy';
        img.src = pessoa.foto || driveUrl;
        img.addEventListener('error', function () {
          if (driveUrl && img.src !== driveUrl) {
            img.src = driveUrl;
          } else {
            ring.innerHTML = '';
            const iniciais = pessoa.nome.replace(/,/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
            ring.appendChild(el('div', 'mh-teacher-avatar', iniciais));
          }
        });
        ring.appendChild(img);
      } else {
        const iniciais = pessoa.nome.replace(/,/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
        ring.appendChild(el('div', 'mh-teacher-avatar', iniciais));
      }

      slide.appendChild(ring);
      slide.appendChild(el('h4', 'mh-teacher-name', pessoa.nome));
      slide.appendChild(el('div', 'mh-teacher-role', pessoa.papel));
      slide.appendChild(el('div', 'mh-quote-mark', '“'));
      slide.appendChild(el('p', 'mh-teacher-bio', pessoa.frase));

      if (pessoa.linkedin) {
        const link = el('a', 'mh-btn-linkedin', 'Ver Perfil no LinkedIn ↗');
        link.href = pessoa.linkedin;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        slide.appendChild(link);
      }

      track.appendChild(slide);
    });

    viewport.appendChild(track);
    stage.appendChild(viewport);

    let index = 0;
    const controls = el('div', 'mh-controls');
    const prevBtn = el('button', 'mh-nav-btn', '‹');
    prevBtn.type = 'button';
    prevBtn.setAttribute('aria-label', 'Anterior');

    const counter = el('span', 'mh-carousel-counter');

    const nextBtn = el('button', 'mh-nav-btn', '›');
    nextBtn.type = 'button';
    nextBtn.setAttribute('aria-label', 'Próximo');

    function update() {
      track.style.transform = `translateX(-${index * 100}%)`;
      counter.textContent = `${index + 1} / ${ativos.length}`;
      const pct = ((index + 1) / ativos.length) * 100;
      progressFill.style.width = `${pct}%`;
    }

    function prev() { index = index > 0 ? index - 1 : ativos.length - 1; update(); }
    function next() { index = index < ativos.length - 1 ? index + 1 : 0; update(); }

    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    // Teclado (setas esquerda/direita)
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    });

    // Swipe no celular
    let startX = 0;
    viewport.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    viewport.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) prev();
        else next();
      }
    }, { passive: true });

    controls.appendChild(prevBtn);
    controls.appendChild(counter);
    controls.appendChild(nextBtn);
    stage.appendChild(controls);
    stage.appendChild(el('p', 'mh-hint', 'Deslize no celular ou use as setas do teclado'));

    root.appendChild(stage);
    update();
  }

  async function loadJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error('Falha ao carregar ' + path);
    return res.json();
  }

  async function initMentoraHubModulos() {
    try {
      const [transparencia, comunidade] = await Promise.all([
        loadJSON('./data/transparencia.json'),
        loadJSON('./data/comunidade.json')
      ]);
      renderTransparencia('mh-transparencia', transparencia);
      renderCarrossel('mh-professores', comunidade.professores, 'Carrossel de professores e apoiadores');
      renderCarrossel('mh-alunos', comunidade.alunos, 'Carrossel de testemunhos de alunos');
    } catch (err) {
      console.error('[MentoraHub Modulos]', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMentoraHubModulos);
  } else {
    initMentoraHubModulos();
  }
})();
