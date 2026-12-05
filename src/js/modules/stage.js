/**
 * Stage — lo sfondo della demo, fuori dal menu: entra per primo, in dissolvenza,
 * e il menu lo segue (introDelay nella chiamata all'API).
 */
export function initStage() {
  mos('.qpc-stage', stage => {
    let bg;
    mos('.qpc-stage__bg', x => { bg ||= x; }, stage);

    // si aspetta che la foto sia decodificata: altrimenti la dissolvenza girerebbe
    // a vuoto e la foto comparirebbe a pezzi mentre si carica
    const ready = bg ? bg.decode().catch(() => {}) : Promise.resolve();
    ready.then(() => {
      if (bg && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(bg, { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 1.6, ease: 'power2.out', clearProps: 'all' });
      }
      stage.classList.add('is-ready');
    });
  });
}
