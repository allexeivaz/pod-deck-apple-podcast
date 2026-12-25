// Camada de TV: navegação por controle remoto sobre o player web oficial.
// Só mexe em foco, cliques e estilo. Reprodução e DRM ficam com a página da Apple.
(() => {
  if (window.__tv || window.top !== window) return;

  const CSS = `
    *:focus,*:focus-visible,[data-tv-focus]{outline:none!important}
    [data-tv-kind=card]{transform:scale(1.04)!important;z-index:5;position:relative;
      background:#48484a;border-radius:10px;box-shadow:0 0 0 5px #48484a,0 0 0 9px #fff!important}
    .navigation{background-color:#262628!important}
    /* Desfoque como na web. WebViews antigos (Fire OS 7) não pedem o escuro e ficam com o sólido. */
    @media (prefers-color-scheme:dark){
      nav.navigation{backdrop-filter:blur(24px) saturate(1.4)!important;background-color:rgba(38,38,40,.72)!important}
    }
    .shelf-grid__list{scroll-padding:0 48px 0 292px!important;scroll-behavior:auto!important}
    main [data-testid="section-container"]:nth-child(n+6):not([data-tv-show]){display:none!important}
    [data-tv-kind=row]{background-color:rgba(255,255,255,.17)!important;border-radius:10px!important;box-shadow:0 0 0 3px rgba(255,255,255,.75)!important}
    [data-tv-kind=button]{background-color:rgba(255,255,255,.24)!important;border-radius:10px!important;
      box-shadow:0 0 0 5px rgba(255,255,255,.24)!important}
    [data-tv-kind=solid]{transform:scale(1.07)!important;box-shadow:0 0 0 3px rgba(255,255,255,.75)!important}
    /* Capas claras deixam a página inteira clara (is-light-theme). O menu continua escuro, então
       volta às cores claras de texto; e o foco, que é branco, precisa escurecer para aparecer. */
    .is-light-theme .navigation{--systemPrimary:var(--systemPrimary-onDark)!important;
      --systemSecondary:var(--systemSecondary-onDark)!important;--systemTertiary:var(--systemTertiary-onDark)!important;
      --systemQuaternary:var(--systemQuaternary-onDark)!important;--systemQuinary:var(--systemQuinary-onDark)!important}
    .is-light-theme .navigation .navigation-item--selected{--navSidebarSelectedState:#ffffff14!important}
    .is-light-theme main [data-tv-kind=card]{background:#fff;box-shadow:0 0 0 5px #fff,0 0 0 9px #1f1f1f!important}
    .is-light-theme main [data-tv-kind=row]{background-color:rgba(0,0,0,.14)!important}
    .is-light-theme main [data-tv-kind=button]{background-color:rgba(0,0,0,.18)!important;
      box-shadow:0 0 0 5px rgba(0,0,0,.18)!important}
    .is-light-theme main [data-tv-kind=solid]{box-shadow:0 0 0 4px #fff,0 0 0 8px rgba(0,0,0,.6)!important}
    .upsell-banner,footer,.bubble-tip,[data-testid="banner-container"],[data-testid="native-cta-button"],.shelf-grid-nav__arrow{display:none!important}
    /* Espaço para o último item subir acima da barra de reprodução. */
    main{padding-bottom:36vh!important}
    .popover:has(.bubble-tip){display:none!important}
    *{backdrop-filter:none!important}
    .player-bar>*{background-color:#2b2b2d!important;border-radius:28px!important}
    #tv-np{position:fixed;inset:0;z-index:2147483000;overflow:hidden;color:#fff;background:#3a3a3e;
      font-family:-apple-system,"SF Pro Display",Roboto,sans-serif}
    #tv-np canvas{position:absolute;inset:0;width:100%;height:100%}
    #tv-np .shade{position:absolute;inset:0;background:rgba(0,0,0,.42)}
    #tv-np .left{position:absolute;left:34vw;top:0;bottom:0;width:32vw;display:flex;flex-direction:column;
      justify-content:center;transition:transform 2s}
    #tv-np .cover{width:32vw;height:32vw;border-radius:10px;background:#555 center/cover;
      box-shadow:0 14px 44px rgba(0,0,0,.45)}
    #tv-np h1{font-size:3.3vh;line-height:1.25;margin:2.6vh 0 0;font-weight:700}
    #tv-np .by{margin:0;font-size:2.7vh;line-height:1.35;opacity:.85}
    #tv-np h1,#tv-np .by{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #tv-np .bar{height:5px;border-radius:3px;background:rgba(255,255,255,.35);margin:2.4vh 0 1vh;overflow:hidden}
    #tv-np .bar i{display:block;height:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
    #tv-np .bar[data-on]{height:11px;margin:calc(2.4vh - 3px) 0 calc(1vh - 3px);border-radius:6px}
    #tv-np .time{display:flex;justify-content:space-between;font-size:2.1vh;opacity:.75;font-variant-numeric:tabular-nums}
    #tv-np .ctl{display:flex;align-items:center;justify-content:center;gap:1vw;margin-top:1.4vh;transition:opacity .5s}
    #tv-np .ctl b{width:8.4vh;height:8.4vh;border-radius:50%;display:flex;align-items:center;justify-content:center;
      transition:transform .14s,background-color .14s}
    #tv-np .ctl{position:relative}
    #tv-np .ctl b{position:relative;font-style:normal}
    #tv-np .ctl svg{width:5vh;height:5vh;fill:currentColor}
    #tv-np .ctl em{font-style:normal;font-size:2.7vh;font-weight:700}
    #tv-np .ctl svg+em:not(:empty){position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
      font-size:1.55vh;padding-top:.5vh}
    #tv-np .ctl b[data-off]{opacity:.35}
    #tv-np .ctl b[data-active]{color:#c9a2ff}
    #tv-np .ctl b[data-on]{background:#fff;color:#111;transform:scale(1.06);opacity:1}
    #tv-np .ctl b[data-on][data-active]{color:#7b2fe0}
    #tv-np[data-idle] .ctl,#tv-np[data-idle] .info{opacity:0}
    /* Descrição fechada: capa no centro. Aberta: capa à esquerda e texto grande, como a letra no SoundDeck. */
    #tv-np .notes{display:none;position:absolute;left:47vw;right:4vw;top:0;bottom:0;overflow:hidden;
      -webkit-mask-image:linear-gradient(transparent 11vh,#000 18vh,#000 86vh,transparent)}
    #tv-np[data-text] .notes{display:block}
    #tv-np[data-text] .left{left:9vw;width:30vw}
    #tv-np[data-text] .cover{width:30vw;height:30vw}
    #tv-np .text{position:relative;will-change:transform;transition:transform .35s cubic-bezier(.3,.1,.2,1)}
    #tv-np .text div{font-size:4.1vh;line-height:1.32;font-weight:700;padding:0 0 3.2vh;overflow-wrap:anywhere;
      color:rgba(255,255,255,.42);transition:color .25s}
    #tv-np .text div[data-on]{color:#fff}
    #tv-np .notes:not([data-on]) .text div[data-on]{color:rgba(255,255,255,.75)}
    #tv-np .info{position:absolute;right:2.5vw;top:4.5vh;height:6.4vh;padding:0 1.5vw;border-radius:3.2vh;display:flex;
      align-items:center;gap:.7vw;font-size:2.5vh;font-weight:600;background:rgba(0,0,0,.28);
      transition:opacity .5s,background-color .14s}
    #tv-np .info svg{width:3.2vh;height:3.2vh;fill:currentColor}
    #tv-np[data-text] .info{color:#d9bdff}
    #tv-np .info[data-on],#tv-np[data-text] .info[data-on]{background:#fff;color:#111}
    #tv-np[data-nonotes] .notes,#tv-np[data-nonotes] .info{display:none}
    ::-webkit-scrollbar{display:none}
    *{cursor:none!important}`;
  const SELECTOR = 'a[href],button,input,textarea,select,[role=button],[role=menuitem],[role=menuitemradio],' +
    '[role=slider],.episode';
  // Um cartão é um alvo só, mesmo com vários botões dentro.
  const CARD = '.shelf-grid__list-item,.grid-item';
  const LAYER = 'dialog[open],[role=dialog],[role=menu],amp-contextual-menu,.contextual-menu,.popover';
  const LOGIN = 'iframe[src*="/includes/commerce/"],iframe[src*="idmsa.apple.com"],iframe[src*="auth"]';

  // O site consulta o estilo calculado a cada capa carregada, e isso recalcula a página
  // inteira: na TV, dezenas de segundos parada. Para essas imagens basta o estilo inline.
  const realStyle = window.getComputedStyle;
  window.getComputedStyle = function (e, pseudo) {
    if (!pseudo && e instanceof HTMLImageElement && e.classList.contains('artwork-component__image')) {
      return new Proxy({}, {
        get: (_, k) => {
          if (k === 'opacity') return e.style.opacity || '1';
          const real = realStyle.call(window, e);
          return typeof real[k] === 'function' ? real[k].bind(real) : real[k];
        },
      });
    }
    return realStyle.call(window, e, pseudo);
  };

  // Só as primeiras fileiras existem na tela; as outras entram conforme o foco desce.
  const ROWS = '[data-testid="section-container"]';
  // Um atributo por fileira: trocar a folha de estilo recalcularia a página inteira.
  function showRows(list, n) {
    for (let i = 5; i < n && i < list.length; i++) {
      if (!list[i].hasAttribute('data-tv-show')) list[i].setAttribute('data-tv-show', '');
    }
  }
  // Revelar uma fileira custa ~0,3 s na TV. Faz isso adiantado, uma por vez, só quando
  // nenhuma tecla foi apertada há pouco, para a seta não pagar esse preço.
  let lastKey = 0;
  setInterval(() => {
    if (np || document.hidden || performance.now() - lastKey < 700) return;
    const all = [...document.querySelectorAll('main ' + ROWS)];
    const at = cur && cur.isConnected ? Math.max(0, all.indexOf(cur.closest('main ' + ROWS))) : 0;
    const next = all.findIndex((s, i) => i > 2 && !s.hasAttribute('data-tv-show'));
    if (next > 0 && next <= at + 8) all[next].setAttribute('data-tv-show', '');
  }, 450);

  let waiting = 0;
  /** Próxima fileira abaixo de `e`, revelando mais se preciso; null no fim da página. */
  function moreRows(e) {
    const section = e.closest && e.closest('main ' + ROWS);
    if (!section) return null;
    const all = [...section.parentElement.children];
    const at = all.indexOf(section);
    showRows(all, at + 3);
    return all.slice(at + 1).find((s) => s.matches(ROWS)) || null;
  }
  let cur = null;
  let marked = null;
  const remembered = new Map();

  function addStyle() {
    if (document.getElementById('tv-style') || !document.head) return;
    const s = document.createElement('style');
    s.id = 'tv-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // WebViews antigos (Fire OS 7) sempre pedem o tema claro. Copia as regras escuras da
  // página para um bloco só: alterar cada @media custa ~100 ms por regra no Fire TV Stick.
  const themed = new WeakSet();
  function forceDark() {
    if (matchMedia('(prefers-color-scheme: dark)').matches) return;
    const DARK = /\(prefers-color-scheme:\s*dark\)/;
    const pull = (rules) => {
      let out = '';
      for (const rule of rules) {
        if (!rule.cssRules || !rule.cssRules.length || rule.selectorText) continue;
        const media = rule.media && rule.media.mediaText;
        if (media && DARK.test(media)) {
          out += '@media ' + media.replace(DARK, '(min-width: 0px)') + '{' +
            [...rule.cssRules].map((r) => r.cssText).join('') + '}';
        } else {
          const inner = pull(rule.cssRules);
          if (inner && media) out += '@media ' + media + '{' + inner + '}';
          else if (inner && rule.conditionText) out += '@supports ' + rule.conditionText + '{' + inner + '}';
        }
      }
      return out;
    };
    let css = '';
    for (const sheet of document.styleSheets) {
      if (themed.has(sheet) || (sheet.ownerNode && /^tv-/.test(sheet.ownerNode.id))) continue;
      try { css += pull(sheet.cssRules); themed.add(sheet); } catch (_) { /* ainda carregando */ }
    }
    if (!css) return;
    const el = document.createElement('style');
    el.id = 'tv-dark-' + Math.round(performance.now());
    el.textContent = ':root{color-scheme:dark}' + css;
    document.head.appendChild(el);
    // O estilo do app precisa continuar por último.
    const own = document.getElementById('tv-style');
    if (own) document.head.appendChild(own);
  }

  // querySelectorAll que também entra em shadow roots abertos.
  function deepAll(root, sel, out = []) {
    out.push(...root.querySelectorAll(sel));
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot) deepAll(el.shadowRoot, sel, out);
    return out;
  }

  const composedParent = (e) => e.parentElement || (e.getRootNode && e.getRootNode().host) || null;
  function closest(e, sel) {
    for (; e; e = composedParent(e)) if (e.matches(sel)) return e;
    return null;
  }

  function sized(e) {
    if (!e || !e.isConnected || e.disabled) return false;
    const r = e.getBoundingClientRect();
    // Mais de duas telas de distância nunca é o próximo alvo.
    return r.width >= 8 && r.height >= 8 && r.bottom > -2 * innerHeight && r.top < 3 * innerHeight;
  }

  function visible(e) {
    if (!e || !e.isConnected || e.disabled) return false;
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return false;
    return e.checkVisibility
      ? e.checkVisibility({ visibilityProperty: true })
      : getComputedStyle(e).visibility !== 'hidden';
  }

  // O site esconde o link do cartão até o mouse passar: vale a visibilidade do cartão.
  const shown = (e) => !!e && e.isConnected && visible(closest(e, CARD) || e);

  function openLayer() {
    // role=dialog dentro do conteúdo é página (convite para entrar), não janela.
    const layers = [...document.querySelectorAll(LAYER)].filter((e) => visible(e) &&
      !e.matches('.player-speed-control__container') && !e.closest('.upsell-page') &&
      !e.querySelector('.upsell-page') && !e.querySelector('.bubble-tip'));
    return layers[layers.length - 1] || null;
  }

  function zone(e) {
    if (closest(e, '.player-bar')) return 'player';
    if (closest(e, 'nav,.navigation')) return 'nav';
    return 'main';
  }

  // Episódio em lista: um alvo só. Dentro de cartão, quem manda é o cartão.
  const rowOf = (e) => {
    const row = closest(e, '.episode');
    return row && !closest(row, CARD) ? row : null;
  };

  function wanted(e) {
    if (e.matches('.episode')) return rowOf(e) === e;
    if (rowOf(e)) return false;
    if (e.getAttribute('role') === 'img') return false;
    // Links para fora do Podcasts não abrem no app.
    if (e.href && !/^https:\/\/podcasts\.apple\.com\//.test(e.href)) return false;
    const item = closest(e, CARD);
    if (item) {
      const link = item.querySelector('a[href]');
      return e === (link || item.querySelector('.play-button') || item.querySelector('button'));
    }
    return true;
  }

  function candidates() {
    const layer = openLayer();
    if (layer) return deepAll(layer.shadowRoot || layer, SELECTOR).filter(visible);
    const bar = document.querySelector('.player-bar');
    // Fileiras a mais de duas telas são descartadas inteiras: medir centenas de
    // cartões a cada tecla é o que deixa a TV lenta.
    const near = new Map();
    const list = [...document.querySelectorAll(SELECTOR)].filter((e) => {
      const ul = e.closest('.shelf-grid__list');
      if (!ul) return !bar || !bar.contains(e);
      if (!near.has(ul)) near.set(ul, sized(ul));
      return near.get(ul);
    });
    return list.filter((e) => wanted(e) && sized(e));
  }

  const keyOf = (e) => (e.getAttribute('href') || '') + '|' +
    (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 80);

  // O destaque vai no cartão inteiro, não só no link dentro dele.
  function mark(e) {
    if (marked) marked.removeAttribute('data-tv-kind');
    const item = closest(e, CARD);
    let kind = 'button';
    marked = e;
    if (e.matches('.episode')) kind = 'row';
    else if (item && !openLayer()) { kind = 'card'; marked = item.firstElementChild || item; }
    else {
      const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(getComputedStyle(e).backgroundColor);
      if (m && (m[4] === undefined || +m[4] > 0.5) && zone(e) !== 'player') kind = 'solid';
    }
    marked.setAttribute('data-tv-kind', kind);
    // O CSS da página não entra em shadow roots: leva o estilo junto.
    const root = marked.getRootNode();
    if (root !== document && !root.querySelector('#tv-style')) {
      const st = document.createElement('style');
      st.id = 'tv-style';
      st.textContent = CSS;
      root.appendChild(st);
    }
  }

  function focus(e) {
    if (!e) return;
    slot = null;
    if (cur && cur !== e) {
      cur.removeAttribute('data-tv-focus');
      if (cur.matches('input,textarea')) cur.blur();
    }
    cur = e;
    e.setAttribute('data-tv-focus', '');
    mark(e);
    if (openLayer()) {
      e.scrollIntoView({ block: 'nearest' });
    } else if (zone(e) === 'main') {
      remembered.set(location.pathname, keyOf(e));
      marked.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
    else if (zone(e) === 'nav') {
      e.scrollIntoView({ block: 'center' });
    }
  }

  let early = 0;
  // Títulos de fileira ficam por último: abrem a lista completa, raramente o que se quer.
  const firstOf = (list) => list.find((e) => !e.matches('.title__button')) || list[0];

  // Por onde se entra numa página: busca, botão de tocar, cartão ou episódio; filtros não.
  const entry = (e) => e.matches('input,.content-play-button,.detailed-play-button') || !!closest(e, CARD) || !!rowOf(e);

  function focusDefault() {
    const all = candidates();
    if (openLayer()) return focus(all[0]);
    const main = all.filter((e) => zone(e) === 'main');
    const key = remembered.get(location.pathname);
    // Conteúdo ainda não chegou: fica no menu e entra assim que ele aparecer (ver state).
    early = main.some(entry) ? 0 : performance.now();
    focus((key && main.find((e) => keyOf(e) === key)) ||
      main.find((e) => e.matches('.content-play-button,.detailed-play-button')) || main.find(entry) || firstOf(main) ||
      all.find((e) => closest(e, '.navigation-item--selected')) || all[0]);
  }

  // ---- Mini player: ordem fixa, porque a página empilha e troca os botões dele. ----
  const BAR = ['speed', 'rewind', 'toggle', 'forward', 'cover', 'volume'];
  let slot = null;

  function barItems() {
    const bar = document.querySelector('.player-bar');
    if (!bar) return {};
    const one = (sel) => deepAll(bar, sel).find(visible);
    const all = {
      speed: one('.player-speed-control__trigger'), rewind: one('.skip-control.button--back'),
      toggle: one('amp-playback-controls-play'), forward: one('.skip-control.button--forward'),
      cover: one('.player-lcd__artwork'), volume: one('.chrome-volume__button'),
    };
    for (const k of BAR) if (!all[k]) delete all[k];
    return all;
  }

  function focusBar(name) {
    const items = barItems();
    const pickName = items[name] ? name : BAR.find((k) => items[k]);
    if (!pickName) return false;
    focus(items[pickName]);
    slot = pickName;
    return true;
  }

  function moveBar(dir) {
    if (dir === 'up') { focusMain(); return 'zone'; }
    if (dir === 'down') return 'bar';
    const items = barItems();
    const names = BAR.filter((k) => items[k]);
    const next = names[names.indexOf(slot) + (dir === 'right' ? 1 : -1)];
    if (next) focusBar(next);
    else if (dir === 'left') focusNav();
    return 'bar';
  }

  function selectBar() {
    const name = slot;
    if (name === 'cover') {
      if (!openNowPlaying()) { const b = deepAll(cur, 'button')[0]; if (b) b.click(); }
    } else if (name === 'volume') { const b = deepAll(cur, 'button')[0]; (b || cur).click(); }
    else media(name);
    // A página redesenha os botões depois do comando: devolve o destaque ao mesmo lugar.
    for (const t of [150, 600]) setTimeout(() => { if (slot === name && !np) focusBar(name); }, t);
  }

  function focusNav() {
    const nav = candidates().filter((e) => zone(e) === 'nav');
    focus(nav.find((e) => closest(e, '[aria-current=page],.navigation-item--selected')) || nav[0]);
  }

  const current = () => {
    if (slot && !openLayer()) {
      const e = barItems()[slot];
      if (e) { cur = e; return e; }
      slot = null;
    }
    if (!shown(cur)) return null;
    const layer = openLayer();
    return layer && !closest(cur, LAYER)
      ? null : cur;
  };

  function pick(from, dir, list) {
    const a = from.getBoundingClientRect();
    const horizontal = dir === 'left' || dir === 'right';
    const ranked = [];
    for (const e of list) {
      if (e === from) continue;
      const b = e.getBoundingClientRect();
      // Cartões rolados para fora da prateleira não contam no movimento vertical.
      if (!horizontal && (b.right <= 0 || b.left >= innerWidth)) continue;
      const dist = {
        left: a.left - b.right, right: b.left - a.right,
        up: a.top - b.bottom, down: b.top - a.bottom,
      }[dir];
      if (dist < -6) continue;
      const cross = horizontal
        ? Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom))
        : Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right));
      if (horizontal && cross > 0) continue;
      const align = horizontal ? Math.abs((a.top + a.bottom - b.top - b.bottom) / 2)
        : Math.abs(a.left - b.left);
      const score = Math.max(0, dist) + cross * 2 + align * 0.1;
      ranked.push([score, e]);
    }
    ranked.sort((x, y) => x[0] - y[0]);
    const hit = ranked.find(([, e]) => shown(e));
    return hit ? hit[1] : null;
  }

  // Seção que contém ao mesmo tempo o título e a lista de cartões.
  function shelfOf(e) {
    for (let p = e.parentElement; p && p.tagName !== 'MAIN'; p = p.parentElement) {
      if (p.querySelector('.title__button') && p.querySelector('.shelf-grid__list-item')) return p;
    }
    return null;
  }

  // Depois de escolher no menu, leva o foco ao conteúdo assim que a página troca.
  let entering = 0;
  function enterContent() {
    clearInterval(entering);
    const before = location.pathname;
    let tries = 0;
    entering = setInterval(() => {
      const ready = document.querySelector('main a[href],main button');
      if (location.pathname !== before && ready && ++tries > 2) { clearInterval(entering); focusDefault(); }
      else if (++tries > 40) clearInterval(entering);
    }, 200);
  }

  // Descrições longas não têm onde focar: a seta rola a página.
  function scrollText(dir) {
    const page = document.querySelector('.scrollable-page');
    if (!page) return false;
    const before = page.scrollTop;
    page.scrollTop += (dir === 'down' ? 0.6 : -0.6) * innerHeight;
    return Math.abs(page.scrollTop - before) > 4;
  }

  function move(dir) {
    lastKey = performance.now();
    clearInterval(entering);
    if (np) return moveNowPlaying(dir);
    const from = current();
    if (slot) return moveBar(dir);
    if (!from) { focusDefault(); return 'focus'; }
    if (from.matches('input[type=range],[role=slider]') && (dir === 'left' || dir === 'right')) {
      from.dispatchEvent(new KeyboardEvent('keydown',
        { key: dir === 'left' ? 'ArrowLeft' : 'ArrowRight', bubbles: true, composed: true }));
      return 'slider';
    }
    const all = candidates();
    if (openLayer()) { focus(pick(from, dir, all)); return 'layer'; }
    const z = zone(from);
    const title = (e) => z === 'main' && e.matches('.title__button') && shelfOf(e);
    // Os títulos das fileiras não param a seta; ficam à direita do último cartão.
    const box = from.getBoundingClientRect();
    // Rolou o texto para longe do item em foco: a seta para cima volta primeiro.
    if (z === 'main' && dir === 'up' && box.bottom < 0 && scrollText(dir)) return 'scroll';
    const next = pick(from, dir, all.filter((e) => zone(e) === z && !title(e)));
    // Entre um item e outro há um texto maior que a tela: rola em vez de pular.
    if (next && z === 'main' && (dir === 'down' || dir === 'up')) {
      const b = next.getBoundingClientRect();
      const gap = dir === 'down' ? b.top - box.bottom : box.top - b.bottom;
      const hidden = dir === 'down' ? b.top > innerHeight * 0.8 : b.bottom < 0;
      if (gap > innerHeight * 0.8 && hidden && scrollText(dir)) return 'scroll';
    }
    if (next) { waiting = 0; focus(next); return 'move'; }
    if (z === 'main' && dir === 'down' && from.getBoundingClientRect().bottom > 0) {
      // Ainda há fileiras: mostra mais e desce, em vez de cair no mini player.
      const below = moreRows(from);
      if (below) {
        const later = pick(from, dir, candidates().filter((e) => zone(e) === z && !title(e)));
        if (later) { waiting = 0; focus(later); return 'move'; }
        // A fileira existe, mas a página ainda não a montou. Espera um pouco, sem prender o foco.
        waiting = waiting || performance.now();
        if (performance.now() - waiting < 2000) {
          below.scrollIntoView({ block: 'center' });
          return 'wait';
        }
      }
      waiting = 0;
    }
    if (z === 'main' && (dir === 'down' || dir === 'up') && scrollText(dir)) return 'scroll';
    if (z === 'main' && dir === 'right') {
      // Em lista de episódios não há nada à direita: atalho para a barra. Nas fileiras de cartões
      // não, para quem segura a seta não cair na barra sem querer.
      if (from.matches('.episode') && focusPlayer()) return 'player';
      const shelf = shelfOf(from);
      const more = shelf && !from.matches('.title__button') && all.find((e) => title(e) === shelf);
      if (more) { focus(more); return 'title'; }
    }
    if (z === 'nav' && dir === 'left') {
      if (openNowPlaying()) return 'playing';
      focusPlayer();
      return 'player';
    }
    // Saídas entre áreas: menu lateral <-> conteúdo <-> barra do player.
    if (z === 'main' && dir === 'left') {
      const nav = all.filter((e) => zone(e) === 'nav');
      focus(nav.find((e) => closest(e, '[aria-current=page],.navigation-item--selected')) || nav[0]);
    } else if (z === 'nav' && dir === 'right') {
      focusMain();
    } else if (dir === 'down' && z !== 'player') {
      focusPlayer();
    } else if (z === 'nav' && dir === 'up') {
      focusPlayer();
    }
    return 'zone';
  }

  function focusMain() {
    const main = candidates().filter((e) => zone(e) === 'main');
    const key = remembered.get(location.pathname);
    focus((key && main.find((e) => keyOf(e) === key)) ||
      firstOf(main.filter((e) => e.getBoundingClientRect().top >= 0)) || main[0]);
  }

  const focusPlayer = () => focusBar('toggle');

  /** Atalho de qualquer lugar para a barra. Devolve 'cursor' se já estava nela ou se não há barra. */
  function shortcut() {
    lastKey = performance.now();
    clearInterval(entering);
    if (np) { closeNowPlaying(); focusBar('cover'); return 'player'; }
    if (slot || openLayer()) return 'cursor';
    return focusPlayer() ? 'player' : 'cursor';
  }

  /** Botão de Informação: leva à barra e, de novo, volta ao ponto em que se estava na página. */
  function info() {
    lastKey = performance.now();
    clearInterval(entering);
    if (np) { closeNowPlaying(); focusBar('cover'); }
    else if (openLayer()) return 'layer';
    else if (slot) focusMain();
    else focusPlayer();
    return 'handled';
  }

  // Devolve {tap:[x,y]} quando é preciso um toque real (abre o teclado da TV).
  function select() {
    lastKey = performance.now();
    if (np) { selectNowPlaying(); return null; }
    const e = current();
    if (!e) { focusDefault(); return null; }
    if (slot) { selectBar(); return null; }
    if (e.matches('input:not([type=range]):not([type=checkbox]),textarea')) {
      return tapAt(e);
    }
    if (zone(e) === 'nav') {
      // Já está na página: OK leva direto ao conteúdo.
      if (e.href && new URL(e.href).pathname === location.pathname) { focusMain(); return null; }
      enterContent();
    }
    // Episódio toca direto; programa e destaque abrem a página.
    const box = !openLayer() && zone(e) === 'main' && (rowOf(e) || closest(e, CARD));
    const play = box && box.querySelector('.detailed-play-button');
    (play || e).click();
    return null;
  }

  const tapAt = (e) => {
    const r = e.getBoundingClientRect();
    return { tap: [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight] };
  };

  // O site só preenche este menu com um toque real; clique por script abre vazio.
  function options() {
    if (np) return null;
    const e = current();
    const box = e && (rowOf(e) || closest(e, CARD));
    const trigger = box && deepAll(box, '.contextual-menu__trigger')[0];
    if (!trigger) return null;
    // Com a página ainda se mexendo, o toque cairia no cartão e abriria outra coisa: tenta de novo.
    const r = trigger.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || !closest(hit, 'amp-contextual-menu-button')) return { again: true };
    let tries = 0;
    const wait = setInterval(() => {
      if (openLayer() && candidates().length) { clearInterval(wait); focusDefault(); }
      else if (++tries > 40) clearInterval(wait);
    }, 100);
    return tapAt(trigger);
  }

  function back() {
    // Voltar fecha primeiro a descrição, depois a tela.
    if (np && showNotes && np.lines.length) { npKey = performance.now(); toggleNotes(); npFocus = 2; drawNowPlaying(); return 'handled'; }
    if (np) { closeNowPlaying(); focusBar('cover'); return 'handled'; }
    // Cobre também o menu que abriu mas ainda está vazio (altura zero).
    if (document.querySelector('amp-contextual-menu')) {
      document.dispatchEvent(new KeyboardEvent('keydown',
        { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
      setTimeout(focusDefault, 300);
      return 'handled';
    }
    const layer = openLayer();
    if (layer) {
      const pop = layer.closest('[popover]');
      if (pop && pop.hidePopover) {
        try { pop.hidePopover(); } catch (_) { /* já fechado */ }
        setTimeout(focusDefault, 200);
        return 'handled';
      }
      const target = cur && cur.isConnected ? cur : document.body;
      target.dispatchEvent(new KeyboardEvent('keydown',
        { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, composed: true }));
      setTimeout(() => {
        if (openLayer() === layer) {
          const close = deepAll(layer, '[class*=close]')[0];
          if (close) close.click(); else document.body.click();
        }
      }, 200);
      return 'handled';
    }
    const from = current();
    if (from && zone(from) === 'player') { focusMain(); return 'handled'; }
    const top = /^\/[a-z]{2}\/(home|new|search|charts|library\/[a-z-]+)?\/?$/.test(location.pathname) &&
      !new URLSearchParams(location.search).get('term');
    if (!top) return 'history';
    if (from && zone(from) === 'nav') return 'exit';
    const nav = candidates().filter((e) => zone(e) === 'nav');
    if (!nav.length) return 'exit';
    focus(nav.find((e) => closest(e, '[aria-current=page],.navigation-item--selected')) || nav[0]);
    return 'handled';
  }

  const music = () => {
    try { return window.MusicKit && window.MusicKit.getInstance(); } catch (_) { return null; }
  };

  const SPEEDS = [0.8, 1, 1.25, 1.5, 1.75, 2];
  const label = (v) => String(v).replace('.', ',') + '×';

  function media(cmd, arg) {
    const m = music();
    if (!m) return;
    const at = () => (seeking ? seeking.to : m.currentPlaybackTime);
    const jump = (by) => {
      if (!m.currentPlaybackDuration) return;
      jumpTo(Math.min(m.currentPlaybackDuration - 1, Math.max(0, at() + by)));
    };
    const queue = m.queue || {};
    const run = {
      play: () => m.play(), pause: () => m.pause(), stop: () => m.stop(),
      toggle: () => (m.isPlaying ? m.pause() : m.play()),
      // Sem outro episódio na fila, "próximo" encerraria a reprodução: vira avançar.
      next: () => (queue.nextPlayableItem ? m.skipToNextItem() : jump(30)),
      previous: () => jump(-15), forward: () => jump(30), rewind: () => jump(-15),
      seek: () => m.seekToTime(arg),
      speed: () => { m.playbackRate = SPEEDS.find((v) => v > m.playbackRate + 0.01) || SPEEDS[0]; },
    }[cmd];
    if (run) Promise.resolve().then(run).catch((e) => console.warn('tv media', cmd, e));
  }

  let seeking = null; // posição pedida enquanto o player não a alcança
  let seekTimer = 0;
  /** Junta toques seguidos em um único salto. */
  function jumpTo(to) {
    seeking = { to, at: performance.now() };
    clearTimeout(seekTimer);
    seekTimer = setTimeout(() => {
      const m = music();
      if (m && seeking) Promise.resolve(m.seekToTime(seeking.to)).catch((e) => console.warn('tv seek', e));
    }, 350);
    drawNowPlaying();
  }
  /** Posição a mostrar; esquece o salto pedido quando o player o alcança. */
  function positionOf(m) {
    const real = m.currentPlaybackTime || 0;
    if (seeking && (Math.abs(seeking.to - real) < 2 || performance.now() - seeking.at > 4000)) seeking = null;
    return seeking ? seeking.to : real;
  }

  // ---- Tocando agora -------------------------------------------------------------------

  const TURN = 'M12 5V1L7 6l5 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z';
  const ICONS = {
    play: 'M8 5v14l11-7z',
    pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
    next: 'M16 6h2v12h-2zM6 18l8.5-6L6 6z',
  };
  const CONTROLS = ['speed', 'rewind', 'toggle', 'forward', 'next'];
  const NOTES = CONTROLS.length; // foco no texto da descrição
  const INFO = -2;               // foco no botão que abre e fecha a descrição
  let showNotes = false;
  let np = null;      // elementos da tela, quando aberta
  let npFocus = 2;    // índice em CONTROLS, -1 na barra de progresso, NOTES ou INFO
  let npKey = 0;      // instante da última tecla

  const isVideo = (item) => /video/i.test((item && item.attributes && item.attributes.mediaKind) || '');
  const clock = (t) => {
    const n = Math.max(0, Math.floor(t));
    const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(n % 60).padStart(2, '0');
  };

  function openNowPlaying() {
    const m = music();
    if (np || !m || !m.nowPlayingItem || isVideo(m.nowPlayingItem)) return false;
    const root = document.createElement('div');
    root.id = 'tv-np';
    root.innerHTML = '<canvas width="160" height="90"></canvas><div class="shade"></div><div class="left">' +
      '<div class="cover"></div><h1></h1><p class="by"></p><div class="bar"><i></i></div>' +
      '<div class="time"><span></span><span></span></div><div class="ctl">' +
      CONTROLS.map((name) => '<b>' + (name === 'speed' ? '' : '<svg viewBox="0 0 24 24"><path' +
        (name === 'rewind' || name === 'forward' ? ' d="' + TURN + '"' : '') +
        (name === 'forward' ? ' transform="matrix(-1 0 0 1 24 0)"' : '') + '/></svg>') +
        '<em>' + ({ rewind: '15', forward: '30' }[name] || '') + '</em></b>').join('') +
      '</div></div><div class="info"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>' +
      '<span>Descrição</span></div><div class="notes"><div class="text"></div></div>';
    const q = (sel) => root.querySelector(sel);
    np = {
      root, box: q('.left'), cover: q('.cover'), title: q('h1'), by: q('.by'), canvas: q('canvas'),
      bar: q('.bar'), fill: q('.bar i'), times: root.querySelectorAll('.time span'),
      buttons: root.querySelectorAll('.ctl b'), notes: q('.notes'), text: q('.text'), lines: [], line: 0, info: q('.info'), song: null,
    };
    npFocus = 2;
    npKey = performance.now();
    document.body.appendChild(root);
    drawNowPlaying();
    return true;
  }

  function closeNowPlaying() {
    if (!np) return;
    np.root.remove();
    np = null;
  }

  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };

  function drawNowPlaying() {
    const m = music();
    const item = m && m.nowPlayingItem;
    if (!np) return;
    // Entre um episódio e outro o player fica um instante sem item: espera em vez de fechar.
    if (!item) {
      np.empty = np.empty || performance.now();
      if (performance.now() - np.empty > 8000) closeNowPlaying();
      return;
    }
    np.empty = 0;
    if (isVideo(item)) { closeNowPlaying(); return; }
    const a = item.attributes || {};
    const key = item.id + '|' + (a.name || '');
    if (np.song !== key) {
      np.song = key;
      if (npFocus === NOTES || npFocus === INFO) npFocus = 2;
      const art = a.artwork || {};
      const url = (art.url || '').replace('{w}', '800').replace('{h}', '800').replace('{f}', 'jpg').replace('{c}', 'bb');
      np.cover.style.backgroundImage = /^(https|blob):/.test(url) ? 'url("' + encodeURI(decodeURI(url)) + '")' : 'none';
      paintBackground(url, art.bgColor);
      set(np.title, a.name || '');
      set(np.by, [a.artistName, a.eyebrowText].filter(Boolean).join(' · '));
      loadNotes(m, item, key);
    }
    const duration = Number.isFinite(m.currentPlaybackDuration) ? m.currentPlaybackDuration : 0;
    const position = positionOf(m);
    // Ainda carregando não há duração: esconde a barra.
    np.bar.style.visibility = np.times[0].parentElement.style.visibility = duration ? '' : 'hidden';
    if (!duration && npFocus === -1) npFocus = 2;
    np.fill.style.transform = 'scaleX(' + (duration ? Math.min(1, position / duration) : 0) + ')';
    set(np.times[0], clock(position));
    set(np.times[1], '-' + clock(duration - position));

    const icons = { toggle: m.isPlaying ? ICONS.pause : ICONS.play, next: ICONS.next };
    CONTROLS.forEach((name, i) => {
      const b = np.buttons[i];
      const path = icons[name] && b.querySelector('path');
      if (path && path.getAttribute('d') !== icons[name]) path.setAttribute('d', icons[name]);
      if (name === 'speed') {
        set(b.querySelector('em'), label(m.playbackRate || 1));
        b.toggleAttribute('data-active', m.playbackRate !== 1);
      }
      if (name === 'next') b.toggleAttribute('data-off', !(m.queue && m.queue.nextPlayableItem));
      b.toggleAttribute('data-on', npFocus === i);
    });
    np.root.toggleAttribute('data-text', showNotes);
    np.info.toggleAttribute('data-on', npFocus === INFO);
    np.notes.toggleAttribute('data-on', npFocus === NOTES);
    np.bar.toggleAttribute('data-on', npFocus === -1);

    // Descanso: some com os controles e desloca de leve o conteúdo, para não marcar a tela.
    const idle = m.isPlaying && performance.now() - npKey > 12000;
    np.root.toggleAttribute('data-idle', idle);
    const step = Math.floor(Date.now() / 60000) % 4;
    np.box.style.transform = idle ? 'translate(' + [0, 10, 10, 0][step] + 'px,' + [0, 0, 8, 8][step] + 'px)' : '';
  }

  // Desfoque feito uma única vez, em miniatura; ampliar depois não custa nada à TV.
  function paintBackground(url, color) {
    const canvas = np.canvas, g = canvas.getContext('2d'), song = np.song;
    np.root.style.backgroundColor = /^[0-9a-f]{6}$/i.test(color || '') ? '#' + color : '#3a3a3e';
    g.clearRect(0, 0, 160, 90);
    if (!/^https:/.test(url)) return;
    const img = new Image();
    img.onload = () => {
      if (!np || np.song !== song) return;
      g.filter = 'blur(14px) saturate(1.3)';
      g.drawImage(img, -30, -65, 220, 220);
      g.filter = 'none';
    };
    img.src = url.replace(/\/\d+x\d+/, '/100x100');
  }

  // Descrição do episódio, da própria Apple.
  async function loadNotes(m, item, song) {
    np.text.textContent = '';
    np.lines = [];
    np.line = 0;
    np.root.setAttribute('data-nonotes', '');
    let text = '';
    for (let i = 0; /^\d+$/.test(item.id || '') && !text && i < 2; i++) {
      if (i) await new Promise((done) => setTimeout(done, 1500));
      if (!np || np.song !== song) return;
      try {
        const res = await m.api.music('/v1/catalog/' + m.storefrontId + '/podcast-episodes/' + item.id);
        const d = res.data.data[0].attributes.description || {};
        text = d.standard || d.short || '';
      } catch (_) { /* sem descrição ou sem rede */ }
    }
    if (!np || np.song !== song) return;
    // Alguns programas mandam HTML: fica só o texto.
    const html = /<\w+[^>]*>/.test(text) ? text.replace(/<br\s*\/?>|<\/(p|li|div)>/gi, '\n') : '';
    if (html) text = new DOMParser().parseFromString(html, 'text/html').body.textContent;
    text = text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    np.root.toggleAttribute('data-nonotes', !text);
    for (const part of paragraphs(text)) {
      const el = document.createElement('div');
      el.textContent = part;
      np.text.appendChild(el);
      np.lines.push(el);
    }
    readLine(0);
  }

  /** Um trecho por parágrafo; os muito longos se dividem nas frases, para caber na tela. */
  function paragraphs(text) {
    const out = [];
    for (const p of text.split(/\n+/).map((x) => x.trim()).filter(Boolean)) {
      let part = '';
      for (const phrase of p.split(/(?<=[.!?…])\s+/)) {
        if (part && part.length + phrase.length > 240) { out.push(part); part = ''; }
        part += (part ? ' ' : '') + phrase;
      }
      out.push(part);
    }
    return out;
  }

  /** Destaca o trecho e o leva para a altura de leitura. */
  function readLine(i) {
    if (!np.lines.length) return;
    np.lines[np.line].removeAttribute('data-on');
    np.line = Math.max(0, Math.min(np.lines.length - 1, i));
    const el = np.lines[np.line];
    el.setAttribute('data-on', '');
    // Fechada, a descrição não tem medidas: a posição é calculada ao abrir.
    if (!showNotes) return;
    const y = innerHeight * 0.42 - Math.min(el.offsetHeight / 2, innerHeight * 0.22) - el.offsetTop;
    np.text.style.transform = 'translateY(' + Math.round(y) + 'px)';
  }

  function moveNowPlaying(dir) {
    const m = music();
    npKey = performance.now();
    const text = !!np.lines.length;
    if (npFocus === NOTES) {
      if (dir === 'left') npFocus = CONTROLS.length - 1;
      else if (dir === 'up' && np.line === 0) npFocus = INFO;
      else if (dir !== 'right') readLine(np.line + (dir === 'down' ? 1 : -1));
    } else if (npFocus === INFO) {
      if (dir === 'down') npFocus = showNotes ? NOTES : CONTROLS.length - 1;
      else if (dir === 'left') npFocus = 2;
    } else if (dir === 'up') {
      if (npFocus === -1) { if (text) npFocus = INFO; }
      else npFocus = m.currentPlaybackDuration ? -1 : text ? INFO : npFocus;
    } else if (dir === 'down') { if (npFocus === -1) npFocus = 2; }
    else if (npFocus === -1) {
      const end = Math.max(0, m.currentPlaybackDuration - 1);
      jumpTo(Math.min(end, Math.max(0, positionOf(m) + (dir === 'right' ? 30 : -15))));
    } else if (dir === 'left') npFocus = Math.max(0, npFocus - 1);
    else if (dir === 'right') {
      if (npFocus < CONTROLS.length - 1) npFocus++;
      else if (text) npFocus = showNotes ? NOTES : INFO;
    }
    drawNowPlaying();
    return 'playing';
  }

  function toggleNotes() {
    showNotes = !showNotes;
    // Abriu: as setas já passam de trecho em trecho.
    npFocus = showNotes ? NOTES : INFO;
    drawNowPlaying();
    readLine(np.line);
  }

  function selectNowPlaying() {
    npKey = performance.now();
    if (npFocus === INFO) toggleNotes();
    else media(CONTROLS[npFocus] || 'toggle');
    for (const t of [0, 250, 900]) setTimeout(drawNowPlaying, t);
  }

  function state() {
    addStyle();
    forceDark();
    const m = music();
    const login = [...document.querySelectorAll(LOGIN)].some((f) => {
      const r = f.getBoundingClientRect();
      return visible(f) && r.width > 200 && r.height > 200;
    });
    if (login) closeNowPlaying();
    drawNowPlaying();
    if (!login && !np && !current() && document.querySelector('main')) focusDefault();
    else if (!login && !np && early > lastKey && candidates().some((e) => zone(e) === 'main' && entry(e))) focusDefault();
    // Ao terminar de montar a página, o site apaga atributos que não conhece: refaz o destaque.
    else if (cur && cur.isConnected && marked && !marked.hasAttribute('data-tv-kind')) {
      cur.setAttribute('data-tv-focus', '');
      mark(cur);
    }
    const a = (m && m.nowPlayingItem && m.nowPlayingItem.attributes) || {};
    const art = a.artwork && a.artwork.url;
    return {
      login,
      playing: !!(m && m.isPlaying),
      title: a.name || '', artist: a.artistName || '', album: '', rate: (m && m.playbackRate) || 1,
      art: art ? art.replace('{w}', '512').replace('{h}', '512').replace('{f}', 'jpg').replace('{c}', 'bb') : '',
      position: (m && m.currentPlaybackTime) || 0,
      duration: (m && Number.isFinite(m.currentPlaybackDuration) && m.currentPlaybackDuration) || 0,
    };
  }

  window.__tv = { move, select, options, back, media, state, shortcut, info };
  addStyle();
})();
