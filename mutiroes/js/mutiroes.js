(() => {
  "use strict";

  const STATUS_MAP = Object.freeze({
    em_arrecadacao: {
      label: "Em arrecadação",
      badgeClass: "status-badge--arrecadacao",
      ctaDisabled: false
    },
    financiado: {
      label: "Financiado",
      badgeClass: "status-badge--financiado",
      ctaDisabled: true
    },
    concluido: {
      label: "Concluído",
      badgeClass: "status-badge--concluido",
      ctaDisabled: true
    },
    encerrado: {
      label: "Encerrado",
      badgeClass: "status-badge--encerrado",
      ctaDisabled: true
    }
  });

  const formatBRL = (valor) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(Number(valor) || 0);

  const calcPercent = (atual, meta) => {
    const total = Number(meta) || 0;
    if (total <= 0) return 0;
    return Math.min(100, Math.round(((Number(atual) || 0) / total) * 100));
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createProgressBar(labelText, valueText, percent, fillClass) {
    const wrapper = el("div", "meta-block");
    const header = el("div", "meta-header");
    header.appendChild(el("span", "meta-label", labelText));

    const val = el("span", "meta-value tabular-nums", `${valueText} (${percent}%)`);
    header.appendChild(val);

    const track = el("div", "progress-track");
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", labelText);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(percent));

    const fill = el("div", `progress-fill ${fillClass}`);
    fill.style.width = `${percent}%`;
    track.appendChild(fill);

    wrapper.appendChild(header);
    wrapper.appendChild(track);
    return wrapper;
  }

  function createOrcamentoSection(orcamento, metaFinanceira) {
    const section = el("section", "orcamento-section");
    section.appendChild(el("h3", "section-subtitle", "Orçamento aberto"));

    if (!Array.isArray(orcamento) || orcamento.length === 0) {
      section.appendChild(
        el("p", "muted-text", "Detalhamento de orçamento ainda não publicado.")
      );
      return section;
    }

    const totalBase =
      Number(metaFinanceira) > 0
        ? Number(metaFinanceira)
        : orcamento.reduce((acc, item) => acc + (Number(item.valor) || 0), 0);

    const list = el("ul", "orcamento-list");
    for (const entry of orcamento) {
      const li = el("li", "orcamento-item");
      const valor = Number(entry.valor) || 0;
      const pct = calcPercent(valor, totalBase);

      li.appendChild(el("span", "orcamento-nome", entry.item || "Item"));
      li.appendChild(
        el(
          "span",
          "orcamento-valor tabular-nums",
          `${formatBRL(valor)} (${pct}%)`
        )
      );
      list.appendChild(li);
    }

    section.appendChild(list);
    return section;
  }

  function createCopyPixButton(pixChave) {
    const btn = el("button", "btn btn-copy");
    btn.type = "button";
    btn.textContent = "Copiar chave Pix";

    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(String(pixChave || ""));
        btn.textContent = "Chave Pix copiada";
        window.setTimeout(() => {
          btn.textContent = "Copiar chave Pix";
        }, 2500);
      } catch {
        btn.textContent = "Copie manualmente";
        window.setTimeout(() => {
          btn.textContent = "Copiar chave Pix";
        }, 2500);
      }
    });

    return btn;
  }

  function renderMutiraoCard(m) {
    const statusInfo = STATUS_MAP[m.status];
    if (!statusInfo) {
      return null;
    }

    const pctRecursos = calcPercent(m.arrecadado, m.meta_financeira);
    const pctEquipe = calcPercent(
      m.voluntarios_certificados,
      m.meta_voluntarios
    );

    const article = el("article", "mutirao-card");
    article.dataset.codigo = m.codigo || "";
    article.dataset.status = m.status;

    const mainCol = el("div", "mutirao-main");

    const topMeta = el("div", "mutirao-top-meta");
    topMeta.appendChild(el("span", "mutirao-codigo", m.codigo || ""));
    if (m.categoria) {
      topMeta.appendChild(el("span", "mutirao-categoria", m.categoria));
    }
    mainCol.appendChild(topMeta);

    mainCol.appendChild(el("h2", "mutirao-titulo", m.titulo || "Mutirão"));
    if (m.local) {
      mainCol.appendChild(el("p", "mutirao-local", m.local));
    }

    mainCol.appendChild(createOrcamentoSection(m.orcamento, m.meta_financeira));

    if (Array.isArray(m.materiais) && m.materiais.length > 0) {
      const matSec = el("section", "materiais-section");
      matSec.appendChild(el("h3", "section-subtitle", "Materiais necessários"));
      const ul = el("ul", "materiais-list");
      for (const item of m.materiais) {
        ul.appendChild(el("li", "materiais-item", item));
      }
      matSec.appendChild(ul);
      mainCol.appendChild(matSec);
    }

    const actionCol = el("aside", "mutirao-aside");
    const badge = el(
      "span",
      `status-badge ${statusInfo.badgeClass}`,
      statusInfo.label
    );
    actionCol.appendChild(badge);

    actionCol.appendChild(
      createProgressBar(
        "Recursos",
        `${formatBRL(m.arrecadado)} / ${formatBRL(m.meta_financeira)}`,
        pctRecursos,
        "progress-fill--gold"
      )
    );

    actionCol.appendChild(
      createProgressBar(
        "Equipe certificada (GridMaster)",
        `${Number(m.voluntarios_certificados) || 0} / ${Number(m.meta_voluntarios) || 0}`,
        pctEquipe,
        "progress-fill--emerald"
      )
    );

    const actions = el("div", "mutirao-actions");

    if (!statusInfo.ctaDisabled && m.url_apoio_form) {
      const apoioLink = el("a", "btn btn-primary", "Apoiar agora");
      apoioLink.href = m.url_apoio_form;
      apoioLink.target = "_blank";
      apoioLink.rel = "noopener noreferrer";
      actions.appendChild(apoioLink);
    } else {
      const apoioDisabled = el("button", "btn btn-primary", statusInfo.label);
      apoioDisabled.type = "button";
      apoioDisabled.disabled = true;
      actions.appendChild(apoioDisabled);
    }

    if (m.cartucho_gridmaster) {
      const treinoLink = el("a", "btn btn-secondary", "Treinar no GridMaster");
      treinoLink.href = `../gridmaster/?cartucho=${encodeURIComponent(
        m.cartucho_gridmaster
      )}`;
      actions.appendChild(treinoLink);
    }

    if (!statusInfo.ctaDisabled && m.pix_chave) {
      actions.appendChild(createCopyPixButton(m.pix_chave));
    }

    actionCol.appendChild(actions);

    article.appendChild(mainCol);
    article.appendChild(actionCol);
    return article;
  }

  async function initMutiroes() {
    const container = document.getElementById("mutiroes-lista");
    if (!container) return;

    try {
      const response = await fetch("../data/mutiroes.json", {
        cache: "no-cache"
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const lista = Array.isArray(data.mutiroes) ? data.mutiroes : [];

      container.textContent = "";

      if (lista.length === 0) {
        container.appendChild(
          el("p", "muted-text", "Nenhum mutirão publicado no momento.")
        );
        return;
      }

      const fragment = document.createDocumentFragment();
      for (const mutirao of lista) {
        const card = renderMutiraoCard(mutirao);
        if (card) fragment.appendChild(card);
      }

      container.appendChild(fragment);
    } catch {
      container.textContent = "";
      container.appendChild(
        el(
          "p",
          "muted-text",
          "Não foi possível carregar os mutirões agora. Tente novamente em instantes."
        )
      );
    }
  }

  document.addEventListener("DOMContentLoaded", initMutiroes);
})();
