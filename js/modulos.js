/* MentoraHub - Renderizador Modular (Vanilla JS, Zero CDN, CSP estrita) */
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

  function renderComunidade(containerId, lista) {
    const root = document.getElementById(containerId);
    if (!root || !Array.isArray(lista)) return;
    root.innerHTML = '';

    const ativos = lista.filter((p) => p.status === 'ativo');
    ativos.forEach((pessoa) => {
      const card = el('article', 'community-card');

      const name = el('h3', 'teacher-name', pessoa.nome);
      const role = el('div', 'teacher-role', pessoa.papel);
      const bio = el('p', 'teacher-bio', `"${pessoa.frase}"`);

      card.appendChild(name);
      card.appendChild(role);
      card.appendChild(bio);

      if (pessoa.linkedin) {
        const link = el('a', 'btn-linkedin', 'Ver Perfil no LinkedIn');
        link.href = pessoa.linkedin;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        card.appendChild(link);
      }

      root.appendChild(card);
    });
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
      renderComunidade('mh-professores', comunidade.professores);
      renderComunidade('mh-alunos', comunidade.alunos);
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
