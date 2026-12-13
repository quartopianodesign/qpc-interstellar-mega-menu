# QPC Interstellar Mega Menu

Un mega menu a più livelli che non si chiude mai per riaprirsi: passando da una voce all'altra c'è un solo pannello, che cambia forma e posizione fino a prendere le misure del contenuto nuovo. Le transizioni sono di GSAP; il tema è lo spazio, con foto NASA e costellazioni disegnate dalle posizioni reali delle stelle.
L'obiettivo è un mega menu accattivante, moderno e scalabile: tutto il menu si scrive nell'HTML, il JS non ha configurazione, e i livelli possono scendere quanto si vuole.

**Demo su CodePen:** https://codepen.io/qpcmos/pen/MYmxgOM

- **Un pannello, tante forme**: larghezza, altezza e posizione si animano dal contenuto vecchio a quello nuovo, che entra dal lato da cui arriva il mouse
- **Più livelli**: una voce può aprire un livello sotto (qui Esplora → Sistema solare → Lune di Giove), con "Indietro" aggiunto dal JS
- **Tre tipi di contenuto**: lista con anteprima che cambia all'hover, card con immagine, lista semplice
- **Mouse, tocco e tastiera**: hover con un piccolo ritardo in chiusura, clic, Invio, Esc; su mobile le voci entrano nel pannello
- **Intro**: all'apertura della pagina logo, voci e azioni entrano uno dopo l'altro, in dissolvenza (GSAP); nella demo prima di loro entra lo sfondo

## Uso

```html
<header class="qpc-interstellar-mega-menu">
  <nav class="qpc-interstellar-mega-menu__nav">
    <button class="qpc-interstellar-mega-menu__burger" type="button" aria-expanded="false" aria-label="Menu"><span class="qpc-interstellar-mega-menu__burger-icon" aria-hidden="true"></span></button>
    <ul class="qpc-interstellar-mega-menu__list">
      <li><button class="qpc-interstellar-mega-menu__trigger" type="button" aria-expanded="false" aria-controls="esplora">Esplora</button></li>
      <li><a class="qpc-interstellar-mega-menu__link" href="#">Chi siamo</a></li>
    </ul>
    <div class="qpc-interstellar-mega-menu__panel">
      <div class="qpc-interstellar-mega-menu__view" id="esplora">
        <ul class="qpc-interstellar-mega-menu__rows">
          <li><a class="qpc-interstellar-mega-menu__item" href="#"><strong>Marte</strong><span>Deserti e canyon.</span></a></li>
          <li><button class="qpc-interstellar-mega-menu__item qpc-interstellar-mega-menu__forward" type="button" aria-controls="pianeti"><strong>Tutti i pianeti</strong></button></li>
        </ul>
      </div>
      <div class="qpc-interstellar-mega-menu__view" id="pianeti">…</div>
    </div>
  </nav>
  <a class="qpc-interstellar-mega-menu__cta" href="#">Prenota il lancio</a>
</header>

<script>
  document.addEventListener('DOMContentLoaded', () => {
    QPC.interstellarMegaMenu({
      duration: 0.5,        // durata del cambio di forma, in secondi
      ease: 'power3.out',   // curva GSAP
      closeDelay: 0.2,      // attesa prima di chiudere quando il mouse esce, in secondi
      intro: true,          // all'avvio logo, voci e azioni entrano in serie (false = subito visibili)
      introDelay: 0.6,      // attesa prima dell'intro, in secondi: prima entra lo sfondo
      introStagger: 0.12    // distanza fra un elemento e il successivo, in secondi
    });
  });
</script>
```

Ogni `__trigger` apre la `__view` con l'`id` scritto in `aria-controls`; ogni `__forward` dentro una vista apre il livello con il suo `aria-controls`. Una voce in più è un `<li>` in più, un livello in più è una `__view` in più: il pannello prende le misure da solo.

`DOMContentLoaded` serve perché lo script inline viene letto prima dello script dell'utility (in `dist/` è `defer`, su CodePen `script.js` sta in fondo): così la chiamata parte quando `QPC` esiste già.

### Opzioni di `QPC.interstellarMegaMenu()`

| Opzione | Default | |
| --- | --- | --- |
| `el` | primo `.qpc-interstellar-mega-menu` | l'header del menu |
| `duration` | `0.5` | durata del cambio di forma, in secondi |
| `ease` | `'power3.out'` | curva GSAP del cambio di forma |
| `closeDelay` | `0.2` | attesa prima di chiudere quando il mouse esce, in secondi |
| `intro` | `true` | all'avvio logo, voci e azioni entrano uno dopo l'altro, in dissolvenza; `false` li mostra subito |
| `introDelay` | `0` | attesa prima dell'intro, in secondi (nella demo `0.6`, per far entrare prima lo sfondo) |
| `introStagger` | `0.12` | distanza fra l'entrata di un elemento e quella del successivo, in secondi |

Restituisce `{ open, close }`: `open('id')` apre una vista dal codice, `close()` chiude.

### I tipi di vista

| Classe | Contenuto |
| --- | --- |
| `__view--preview` | `__rows` a sinistra e un `<figure class="__preview">` a destra: le voci con `data-preview="nome"` mostrano l'immagine con `data-preview-img="nome"` |
| `__view--cards` | `__card` con immagine, titolo e testo |
| `__view--columns` | `__rows` su due colonne |
| `__view` | `__rows` semplici, anche con un'icona SVG accanto (qui le costellazioni, classe `__sky`) |

## Come funziona

- **Un pannello solo.** Le viste stanno tutte nello stesso `__panel`, una sopra l'altra. Quando se ne apre una, GSAP porta il pannello alla sua larghezza, alla sua altezza e alla sua posizione (centrato sotto la voce, senza uscire dalla finestra), mentre la vista vecchia esce e quella nuova entra scorrendo di 48 px nella direzione del movimento.
- **I livelli sono viste come le altre.** Un `__forward` apre una vista e si ricorda quella da cui viene; "Indietro" torna su. Il tasto lo aggiunge il JS in ogni vista e lo mostra solo quando c'è un livello sopra.
- **Hover che perdona.** Uscendo con il mouse il pannello aspetta `closeDelay` prima di chiudersi: è il tempo per attraversare lo spazio fra la voce e il pannello. Dopo un clic su un livello il menu resta aperto anche se il pannello, rimpicciolendo, lascia il mouse fuori: si chiude con un clic fuori, con Esc o rientrando e uscendo.
- **Un'evidenziazione sola.** Il riquadro chiaro sotto la voce puntata è un unico elemento che scivola da una voce all'altra.
- **Anteprime.** Nella lista con anteprima l'immagine nuova entra in dissolvenza, con un leggero zoom all'indietro.
- **Tastiera e lettori di schermo.** Le voci sono `button` con `aria-expanded` e `aria-controls`. Con Invio il pannello si apre e il focus entra nella prima voce; Esc chiude e riporta il focus sulla voce di partenza; il Tab che esce dalla nav chiude il pannello.
- **Mobile.** Sotto i 720 px le voci in alto spariscono e il bottone Menu apre il pannello a tutta larghezza; la prima vista la costruisce il JS copiando le voci e la CTA, così il menu si scrive una volta sola.
- **Hamburger.** Il bottone Menu è un'icona a tre stanghette (il nome "Menu" resta per i lettori di schermo, in `aria-label`). Aprendo, le due esterne si chiudono al centro in 0,2 s e poi ruotano a X in 0,25 s, mentre la centrale sparisce; chiudendo, la X si riapre e poi le stanghette tornano al loro posto. È solo CSS: lo stato lo dà `aria-expanded`, che il JS aggiorna già, e le proprietà `translate` e `rotate` separate permettono di animarle in due tempi. Con movimento ridotto l'icona cambia senza transizione.
- **Intro.** Gli elementi visibili entrano da sinistra a destra (logo, voci o su mobile il bottone Menu, azioni), ognuno in 0,9 s, scendendo di 12 px mentre appare, a `introStagger` secondi l'uno dall'altro. Ogni voce torna all'opacità che ha nel CSS (0,8), non a 1, e durante l'intro la sua `transition` è spenta, altrimenti rincorrerebbe GSAP; alla fine gli stili inline si tolgono. Finché il JS non monta il menu, il CSS tiene l'header nascosto con `visibility`, così non c'è un lampo del menu già pronto prima dell'intro. La regola vale solo con `@media (scripting: enabled)`: senza JavaScript il menu si vede subito.
- **Lo sfondo della demo.** Non fa parte del menu: lo fa entrare `stage.js`, in 1,6 s con un leggero zoom all'indietro, dopo che la foto è stata decodificata (altrimenti comparirebbe a pezzi mentre si carica). Il menu lo segue grazie a `introDelay: 0.6`.
- **Movimento ridotto.** Con `prefers-reduced-motion` niente intro: sfondo e menu si vedono subito. Il pannello cambia forma e contenuto senza animazioni, e le costellazioni non si ridisegnano.

## Le immagini

Sono tutte NASA, di pubblico dominio, ritagliate e convertite in webp (circa 390 KB in tutto):

| File | Foto | Crediti |
| --- | --- | --- |
| `via-lattea.webp` | [La Via Lattea sopra il bagliore dell'atmosfera, dalla ISS](https://images.nasa.gov/details/iss074e0521637) | NASA |
| `marte.webp` | [Global Color Views of Mars](https://images.nasa.gov/details/PIA00407) | NASA/JPL/USGS |
| `giove.webp` | [Cassini Jupiter Portrait](https://images.nasa.gov/details/PIA04866) | NASA/JPL/Space Science Institute |
| `saturno.webp` | [The Rite of Spring](https://images.nasa.gov/details/PIA11667) | NASA/JPL/Space Science Institute |
| `nettuno.webp` | [Neptune Full Disk](https://images.nasa.gov/details/PIA00046) | NASA/JPL |
| `passeggiata-spaziale.webp` | [Bruce McCandless durante la EVA del 1984](https://images.nasa.gov/details/S84-27040) | NASA |
| `weekend-lunare.webp` | [A Breathtaking Earthset from Orion](https://images.nasa.gov/details/art002e021278) | NASA |
| `gita-su-marte.webp` | [Curiosity Captures a Spaghetti Western Landscape on Mars](https://images.nasa.gov/details/PIA23971) | NASA/JPL-Caltech/MSSS |

Le costellazioni (Orione, Cassiopea, Orsa Maggiore, Scorpione) sono SVG generati dalle coordinate J2000 delle stelle principali, proiettate sul piano con l'est a sinistra, come guardando il cielo.

## Struttura

```
src/
  index.html       template unico della pagina: header con il menu, sfondo
  img/             le foto NASA in webp
  js/app.js        entry: API window.QPC + helper mos() + initCode()
  js/modules/      interstellar-mega-menu.js (pannello, livelli, anteprime, intro), stage.js (lo sfondo della demo, in dissolvenza),
                   info.js (icona info + modale con il link al repo)
  scss/style.scss  entry: @use di abstracts e components
  scss/abstracts/  _css-variables (colori della modale), _reset
  scss/components/ un parziale per blocco: _qpc-stage, _qpc-interstellar-mega-menu, _qpc-info
dist/              build del sito (generata, non nel repo)
codepen/           build per CodePen (generata, non nel repo)
```

## Comandi

```bash
npm install
npm run dev     # watch + BrowserSync su localhost:3000 (serve dist/)
npm run build   # dist/ (minificato, GSAP incluso) + codepen/ (leggibile, GSAP dalla CDN)
```

## CodePen

`dist/` e `codepen/` non sono nel repo: si generano con `npm install && npm run build`.

`codepen/` contiene i tre file del pen, pronti per CodePen 2.0 o per essere copiati così come sono:

| File | Contenuto |
| --- | --- |
| `index.html` | documento completo: font, `style.css`, GSAP da cdnjs, markup, chiamata all'API, `script.js`; le immagini arrivano da jsDelivr |
| `style.css` | CSS leggibile, compilato da `src/scss/style.scss` |
| `script.js` | JS leggibile, senza runtime di webpack |

## Licenza

Codice MIT. Foto NASA, di pubblico dominio (la NASA non approva né sponsorizza questo progetto). Il logo è parte dell'identità di Quarto Piano Comunicazione. Font: Instrument Sans (SIL Open Font License), da Google Fonts.
