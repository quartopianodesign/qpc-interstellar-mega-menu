/**
 * QPC Interstellar Mega Menu — un mega menu che cambia forma invece di chiudersi.
 *
 *
 * Un solo pannello per tutte le voci: passando da una voce all'altra il pannello
 * prende le misure e la posizione del contenuto nuovo, e il contenuto entra dal
 * lato da cui arriva il mouse. I livelli sono viste come le altre, collegate da
 * un __forward: si scende quanto si vuole, il tasto "Indietro" lo aggiunge il JS.
 */

const B = 'qpc-interstellar-mega-menu';

/**
 * Monta il menu
 * @param {Object} [opts]
 * @param {Element} [opts.el] - .qpc-interstellar-mega-menu (default: il primo della pagina)
 * @param {number} [opts.duration=0.5] - durata del cambio di forma, in secondi
 * @param {string} [opts.ease='power3.out'] - curva GSAP del cambio di forma
 * @param {number} [opts.closeDelay=0.2] - attesa prima di chiudere quando il mouse esce, in secondi
 * @param {boolean} [opts.intro=true] - all'avvio logo, voci e azioni entrano uno dopo l'altro, in dissolvenza
 * @param {number} [opts.introDelay=0] - attesa prima dell'intro, in secondi
 * @param {number} [opts.introStagger=0.12] - distanza fra l'entrata di un elemento e il successivo, in secondi
 * @returns {{ open: Function, close: Function }|undefined} open(id) apre una vista, close() chiude
 */
export function interstellarMegaMenu({
  el, duration = 0.5, ease = 'power3.out', closeDelay = 0.2,
  intro = true, introDelay = 0, introStagger = 0.12,
} = {}) {
  if (!el) mos(`.${B}`, m => { el ||= m; });
  if (!el) return;

  const one = name => { let found; mos(`.${B}__${name}`, x => { found ||= x; }, el); return found; };
  const all = (name, ctx = el) => { const list = []; mos(`.${B}__${name}`, x => list.push(x), ctx); return list; };

  const nav = one('nav');
  const panel = one('panel');
  const burger = one('burger');
  const triggers = all('trigger');

  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 720px)');
  const hover = matchMedia('(hover: hover)');
  const dur = (k = 1) => (rm.matches ? 0 : duration * k);

  // su mobile le voci diventano la prima vista del pannello: la costruisce il JS
  // dalla lista, così il menu si scrive una volta sola
  const root = document.createElement('div');
  root.className = `${B}__view ${B}__view--root`;
  root.id = `${B}-root`;
  const rootList = document.createElement('ul');
  rootList.className = `${B}__rows`;
  mos(`.${B}__list > li > *`, item => {
    const li = document.createElement('li');
    const copy = item.cloneNode(false); // senza figli: la freccina del trigger qui non serve
    const label = document.createElement('strong');
    label.textContent = item.textContent.trim();
    copy.append(label);
    copy.className = `${B}__item`;
    copy.removeAttribute('aria-expanded');
    if (item.matches(`.${B}__trigger`)) copy.classList.add(`${B}__forward`);
    li.append(copy);
    rootList.append(li);
  }, el);
  mos(`.${B}__cta`, cta => {
    const li = document.createElement('li');
    const copy = cta.cloneNode(true);
    copy.className = `${B}__item ${B}__item--cta`;
    li.append(copy);
    rootList.append(li);
  }, el);
  root.append(rootList);
  panel.append(root);

  const views = {};
  all('view').forEach(view => {
    views[view.id] = view;

    // "Indietro" in ogni vista: si vede solo quando c'è un livello sopra
    const back = document.createElement('button');
    back.type = 'button';
    back.className = `${B}__back`;
    back.textContent = 'Indietro';
    view.prepend(back);
  });

  // l'evidenziazione che scivola sotto la voce puntata, una sola per il pannello
  const glow = document.createElement('span');
  glow.className = `${B}__glow`;
  panel.prepend(glow);

  gsap.set([panel, glow, ...Object.values(views)], { autoAlpha: 0 });

  let current = null; // la vista aperta
  let opener = null; // il trigger (o il burger) che l'ha aperta
  let history = []; // le viste sopra quella aperta, per "Indietro"
  let sticky = false; // dopo un clic su un livello: resta aperto finché il mouse non rientra
  let timer;

  // dove va il pannello: sotto il trigger, centrato, senza uscire dalla finestra;
  // su mobile a tutta larghezza
  function place(view) {
    const box = el.getBoundingClientRect();
    const gutter = 16;
    const w = view.offsetWidth;
    const h = view.offsetHeight;
    if (mobile.matches || !opener) return { x: gutter, width: w, height: h };
    const r = opener.getBoundingClientRect();
    const center = r.left + r.width / 2 - box.left;
    return { x: Math.min(Math.max(center - w / 2, gutter), box.width - gutter - w), width: w, height: h };
  }

  function setOpener(next) {
    opener = next;
    [burger, ...triggers].filter(Boolean).forEach(t => t.setAttribute('aria-expanded', t === next));
    el.classList.toggle('is-open', !!next);
  }

  // il cuore: il pannello cambia forma verso la vista nuova, i contenuti si scambiano
  // scorrendo nella direzione del movimento (dir: 1 il nuovo entra da destra, -1 da sinistra, 0 sul posto)
  function show(view, dir = 0) {
    const prev = current;
    current = view;
    view.classList.toggle('has-back', history.length > 0);
    hideGlow();

    const box = place(view);

    if (!prev) {
      gsap.killTweensOf(Object.values(views));
      gsap.set(Object.values(views), { autoAlpha: 0 });
      gsap.set(view, { autoAlpha: 1, x: 0 });
      gsap.set(panel, box);
      gsap.fromTo(panel, { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: dur(.6), ease, overwrite: 'auto' });
      return;
    }

    gsap.to(panel, { ...box, autoAlpha: 1, y: 0, duration: dur(), ease, overwrite: 'auto' });
    if (prev === view) return;
    gsap.to(prev, { autoAlpha: 0, x: -dir * 48, duration: dur(.5), ease: 'power2.in', overwrite: 'auto' });
    gsap.fromTo(view, { autoAlpha: 0, x: dir * 48 }, { autoAlpha: 1, x: 0, duration: dur(), delay: dur(.15), ease, overwrite: 'auto' });
  }

  function open(id, from = triggers.find(t => t.getAttribute('aria-controls') === id) || burger) {
    clearTimeout(timer);
    const view = views[id];
    if (!view || (from === opener && current)) return;
    const dir = current && opener && triggers.includes(from) && triggers.includes(opener)
      ? Math.sign(triggers.indexOf(from) - triggers.indexOf(opener))
      : 0;
    setOpener(from);
    history = [];
    show(view, dir);
  }

  function close() {
    clearTimeout(timer);
    if (!current) return;
    current = null;
    history = [];
    sticky = false;
    setOpener(null);
    hideGlow();
    gsap.to(panel, { autoAlpha: 0, y: -10, duration: dur(.35), ease: 'power2.in', overwrite: 'auto' });
  }

  const later = () => { clearTimeout(timer); timer = setTimeout(close, closeDelay * 1000); };

  // da tastiera il focus entra nella vista appena aperta, sulla prima voce;
  // si aspetta che la vista sia visibile, perché un elemento nascosto non prende il focus
  function focusIn(view) {
    let first;
    mos(`.${B}__item, .${B}__card`, x => { first ||= x; }, view);
    gsap.delayedCall(Math.max(dur(.3), .05), () => first?.focus({ preventScroll: true }));
  }

  // --- voci in alto ---

  triggers.forEach(trigger => {
    const id = trigger.getAttribute('aria-controls');

    // con il mouse: si apre al passaggio
    trigger.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && hover.matches) open(id, trigger);
    });

    // click (tocco o mouse): apre; da tastiera (detail 0) apre e chiude
    trigger.addEventListener('click', e => {
      if (e.detail === 0 || !hover.matches) {
        if (opener === trigger && current) return close();
        open(id, trigger);
        if (e.detail === 0) focusIn(views[id]);
      } else open(id, trigger);
    });
  });

  // le voci senza pannello (Chi siamo) chiudono quello aperto
  all('link').forEach(link => link.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') later();
  }));

  burger?.addEventListener('click', e => {
    if (current) return close();
    open(root.id, burger);
    if (e.detail === 0) focusIn(root);
  });

  // fuori dalla nav con il mouse: si chiude dopo closeDelay (il tempo di attraversare lo spazio vuoto).
  // Dopo un clic su un livello no: il livello nuovo può essere più basso e il pannello
  // si restringe sotto il mouse, che si ritrova fuori senza essersi mosso
  nav.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && !mobile.matches && !sticky) later();
  });
  nav.addEventListener('pointerenter', () => { clearTimeout(timer); sticky = false; });

  // --- dentro il pannello: livelli ---

  panel.addEventListener('click', e => {
    const forward = e.target.closest(`.${B}__forward`);
    const back = e.target.closest(`.${B}__back`);
    if (forward) {
      const next = views[forward.getAttribute('aria-controls')];
      if (!next) return;
      e.preventDefault();
      sticky = true;
      history.push(current);
      show(next, 1);
      if (e.detail === 0) focusIn(next);
    } else if (back && history.length) {
      sticky = true;
      const prev = history.pop();
      show(prev, -1);
      if (e.detail === 0) focusIn(prev);
    }
  });

  // --- dentro il pannello: evidenziazione e anteprime ---

  function hideGlow() {
    gsap.to(glow, { autoAlpha: 0, duration: dur(.3), overwrite: 'auto' });
  }

  function moveGlow(item) {
    const p = panel.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    // la vista può essere ancora in movimento: conta la posizione dove si fermerà
    const shift = gsap.getProperty(item.closest(`.${B}__view`), 'x');
    const box = { x: r.left - p.left - shift, y: r.top - p.top, width: r.width, height: r.height };
    // se era spenta parte già sotto la voce, senza volare dall'ultima posizione
    if (gsap.getProperty(glow, 'opacity') < .05) gsap.set(glow, box);
    gsap.to(glow, { ...box, autoAlpha: 1, duration: dur(.6), ease, overwrite: 'auto' });
  }

  all('item', panel).forEach(item => {
    item.addEventListener('pointerenter', () => moveGlow(item));
    item.addEventListener('focus', () => moveGlow(item));
  });
  Object.values(views).forEach(view => view.addEventListener('pointerleave', hideGlow));

  // __preview: le immagini cambiano con la voce puntata (data-preview ↔ data-preview-img)
  all('preview').forEach(figure => {
    const imgs = {};
    mos('[data-preview-img]', img => { imgs[img.dataset.previewImg] = img; }, figure);
    let shown = Object.values(imgs)[0];
    gsap.set(Object.values(imgs), { autoAlpha: 0 });
    gsap.set(shown, { autoAlpha: 1 });

    const swap = name => {
      const img = imgs[name];
      if (!img || img === shown) return;
      figure.append(img); // l'ultima arrivata sta sopra
      gsap.fromTo(img, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: dur(1.2), ease, overwrite: 'auto' });
      gsap.to(shown, { autoAlpha: 0, duration: dur(1.2), overwrite: 'auto' });
      shown = img;
    };

    mos('[data-preview]', item => {
      item.addEventListener('pointerenter', () => swap(item.dataset.preview));
      item.addEventListener('focus', () => swap(item.dataset.preview));
    }, figure.closest(`.${B}__view`));
  });

  // --- chiusura ---

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !current) return;
    const back = opener;
    close();
    back?.focus();
  });

  document.addEventListener('pointerdown', e => { if (current && !el.contains(e.target)) close(); });

  // il focus passa a un elemento fuori dalla nav (Tab oltre l'ultima voce): si chiude.
  // Senza relatedTarget no: succede anche quando la vista con il focus si nasconde
  nav.addEventListener('focusout', e => {
    if (current && e.relatedTarget && !nav.contains(e.relatedTarget)) close();
  });

  // finestra ridimensionata: il pannello segue senza animazione; passando da
  // desktop a mobile (o al contrario) si chiude, perché cambia il modo di aprirlo
  addEventListener('resize', () => { if (current) gsap.set(panel, place(current)); });
  mobile.addEventListener('change', close);

  // --- intro ---

  // gli elementi visibili, da sinistra a destra: logo, voci (su mobile il bottone
  // Menu), azioni. Il CSS li tiene nascosti con visibility, quindi hanno già misure:
  // display: none no (le voci su mobile, il bottone Menu su desktop), e restano fuori
  if (intro && !rm.matches) {
    const targets = [];
    mos(`.${B}__logo, .${B}__burger, .${B}__list > li, .${B}__actions > *`, x => {
      if (x.getClientRects().length) targets.push(x);
    }, el);
    // ognuno torna all'opacità che ha nel CSS (le voci .8), non a 1; e la transition
    // del CSS si spegne durante l'intro, altrimenti rincorrerebbe GSAP
    const alpha = targets.map(x => +getComputedStyle(x).opacity);
    gsap.set(targets, { transition: 'none' });
    gsap.fromTo(targets, { autoAlpha: 0, y: -12 }, {
      autoAlpha: i => alpha[i], y: 0, duration: .9, ease, delay: introDelay, stagger: introStagger, clearProps: 'all',
    });
  }
  // fino a qui il CSS tiene l'header nascosto, così l'intro parte dal vuoto senza lampi.
  // Con movimento ridotto, o intro: false, si mostra subito com'è
  el.classList.add('is-ready');

  return { open: id => open(id), close };
}
