"use strict"

gsap.registerPlugin(ScrollTrigger, SplitText);

const cadreBrule = document.querySelector('.cadre__brule');
const pageCadre = document.querySelector('.page__cadre');

// --- Séquence d'images synchronisée avec le cadran ---
const frames = gsap.utils.toArray('.animation__cadre img');
let frameActive = 0;
frames[0].classList.add('frame__active');

function showFrame(i){
  if (i === frameActive) return;
  frames[frameActive].classList.remove('frame__active');
  frames[i].classList.add('frame__active');
  frameActive = i;
}

let cadran = false;
let frame1Affichee = false;

const txtCadreBrule = document.querySelector('.txt__cadre__brule');
let cadranFini = false;

gsap.fromTo(".cadran",
  { rotation: 0 },
  {
    rotation: 180,
    ease: "none",
    scrollTrigger: {
      trigger: ".page__cadre",
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
    },
    onUpdate: function(){
      const p = this.progress();

      // image synchronisée avec la rotation
      showFrame(Math.round(p * (frames.length - 1)));

      // à 80 % : Dracula -> Vlad Țepeș (et inversement si on remonte)
      const nom = p >= 0.8 ? 'Vlad Țepeș' : 'Dracula';
      if (txtCadreBrule.textContent !== nom) txtCadreBrule.textContent = nom;

      // à 99 % : bascule vers le parchemin (une seule fois)
      if (!cadranFini && p >= 0.99) {
        cadranFini = true;
        transitionChauve();
      }
    },
  }
);

gsap.fromTo(".page__cadre",
  {backgroundColor: 'rgb(11, 11, 11)' },
  {
    backgroundColor: 'rgb(119, 57, 52)',
    ease: "none",
    scrollTrigger: {
      trigger: ".page__cadre",
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
    },
  }
);

gsap.fromTo(".cadran",
  { rotation: 0 },
  {
    rotation: 180,
    ease: "none",
    scrollTrigger: { trigger: ".page__cadre", start: "top top", end: "bottom bottom", scrub: 1 },
    onUpdate: function(){
      showFrame(Math.round(this.progress() * (frames.length - 1)));
    },
  }
);

function animerTexteParchemin(){
  SplitText.create('.txt__parchemin p', {
    type: 'words',
    autoSplit: true,
    onSplit(self){
      return gsap.from(self.words, {
        y: 20,
        opacity: 0,
        stagger: 0.02,
        ease: 'none',
        scrollTrigger: {
          trigger: '.page__parchemin__ouvert',
          start: 'top top',
          end: () => '+=' + window.innerHeight * 1.5,   // le texte se révèle sur 1,5 écran de scroll
          scrub: 1,
        },
      });
    },
  });
}

// La vidéo n'apparaît et ne grandit qu'une fois le texte entièrement révélé
gsap.fromTo(".temp__video",
  { top: "60vh", left: () => window.innerWidth / 2 - 320, width: "640px", height: "300px", opacity: "50%" },
  {
    top: "0vh", left: "0px", width: "100vw", height: "100vh", opacity: "100%",
    ease: "none",
    scrollTrigger: {
      trigger: ".page__parchemin__ouvert",
      start: () => 'top+=' + window.innerHeight * 1.5 + ' top',
      end: "bottom bottom",
      scrub: 1,
      invalidateOnRefresh: true,
    },
    onUpdate: function(){
      if (!frame1Affichee && this.progress() >= 0.99) {
        frame1Affichee = true;
        displayFrame1();
        stopVideo();
      }
    },
  }
);
function transitionChauve(){
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'visible';      // garde le sticky de .cadre actif

  setTimeout(() => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    pageCadre.classList.add('display__none');
    parcheminOuvert.classList.add('display__flex');
    window.scrollTo(0, 0);
    animerTexteParchemin();
    ScrollTrigger.refresh();
  }, 2000);
}

const parcheminOuvert = document.querySelector('.page__parchemin__ouvert');
const txtParchemin = document.querySelector('.txt__parchemin');
const tempVideo = document.querySelector('.temp__video');
const finalVideo = document.querySelector('.final__video');
const frame2Video = document.querySelector('.frame2__video');
const frame3Video = document.querySelector('.frame3__video');

const frame1 = document.querySelector('.frame1');
const frame2 = document.querySelector('.frame2');
const frame3 = document.querySelector('.frame3');
const fin = document.querySelector('.fin');
const gameOver = document.querySelector('.game__over');

const transitionFrame1 = document.querySelector('.transition__frame1');
const transitionFrame2 = document.querySelector('.transition__frame2');
const transitionFrame3 = document.querySelector('.transition__frame3');

const oui1 = document.querySelector('.oui1');
const non1 = document.querySelector('.non1');
const oui2 = document.querySelector('.oui2');
const non2 = document.querySelector('.non2');
const oui3 = document.querySelector('.oui3');
const non3 = document.querySelector('.non3');

const pave = document.querySelector('.pave');

function displayFrame1(){
  txtParchemin.classList.add('display__none');
  tempVideo.classList.add('display__none');
  frame1.classList.add('display__flex');
  parcheminOuvert.classList.add('height__100vh');
  finalVideo.classList.add('display__flex');
  setTimeout(() => {
    finalVideo.play().catch(err => console.log('lecture bloquée :', err));
  }, 1000);
};

const dilemme = document.querySelector('.dilemme');
const choix1 = document.querySelector('.choix1');

let timerPause;   // pour pouvoir annuler la pause automatique

function stopVideo(){
  timerPause = setTimeout(() => {
    finalVideo.pause();
    pave.classList.add('animation__fondu');
    setTimeout(() => {
      dilemme.classList.add('animation__fondu');
      choix1.classList.add('animation__fondu');
    }, 10000);
    console.log('coucou');
  }, 11000);
}

// ---------- Scènes des frames 2 et 3 (vidéo + texte + choix) ----------
const DELAI_LECTURE = 1000;        // la vidéo démarre 1 s après l'arrivée sur la frame
const DUREE_AVANT_PAUSE = 11000;   // pause 11 s après l'arrivée (comme la frame 1)
const DELAI_CHOIX = 10000;         // .dilemme et .choix apparaissent 10 s après le <p>

function bloquerScroll(){
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'visible';   // garde les sticky actifs
}
function debloquerScroll(){
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
}

function creerScene(frame, video, choix, oui, non, transition, suivante){
  return {
    frame, video, choix, oui, non, transition, suivante,
    pave: frame.querySelector('.pave'),
    dilemme: frame.querySelector('.dilemme'),
  };
}

const scene2 = creerScene(frame2, frame2Video, document.querySelector('.choix2'), oui2, non2, transitionFrame2, frame3);
const scene3 = creerScene(frame3, frame3Video, document.querySelector('.choix3'), oui3, non3, transitionFrame3, fin);
const scenes = new Map([[frame2, scene2], [frame3, scene3]]);

// La frame est entièrement visible : on bloque le scroll et on lance la scène
function lancerScene(s){
  window.scrollTo(0, s.frame.getBoundingClientRect().top + window.scrollY);   // alignement exact
  bloquerScroll();
  s.oui.disabled = true;      // boutons inactifs tant qu'ils sont invisibles
  s.non.disabled = true;
  s.video.classList.add('display__flex');
  setTimeout(() => {
    s.video.play().catch(err => console.log('lecture bloquée :', err));
  }, DELAI_LECTURE);
  setTimeout(() => {
    s.video.pause();
    s.pave.classList.add('animation__fondu');
    setTimeout(() => {
      s.dilemme.classList.add('animation__fondu');
      s.choix.classList.add('animation__fondu');
      s.oui.disabled = false;
      s.non.disabled = false;
    }, DELAI_CHOIX);
  }, DUREE_AVANT_PAUSE);
}

// OUI : la vidéo reprend jusqu'à sa fin, puis on va à la transition
function repondreOui(s){
  s.oui.disabled = true;
  s.non.disabled = true;
  s.video.addEventListener('ended', () => {
    debloquerScroll();
    allerA(s.transition, s.suivante);
  }, { once: true });
  s.video.play().catch(err => console.log('lecture bloquée :', err));
}

function allerA(transition, frameSuivante, delai = 0){
  setTimeout(() => {
    transition.classList.add('display__flex');
    frameSuivante.classList.add('display__flex');
    transition.scrollIntoView({ behavior: 'smooth' });

    // frames 2 et 3 : la scène démarre quand la frame occupe tout l'écran
    const s = scenes.get(frameSuivante);
    if (s) {
      ScrollTrigger.create({
        trigger: frameSuivante,
        start: 'top top+=2',   // 2 px de marge : la frame peut être le bas de la page
        once: true,
        onEnter: () => lancerScene(s),
      });
    }
  }, delai);
};

oui1.addEventListener('click', () => {
  clearTimeout(timerPause);                 // évite que la vidéo se mette en pause en plein milieu
  finalVideo.play().catch(err => console.log('lecture bloquée :', err));
  oui1.disabled = true;                     // empêche un deuxième clic pendant les 9 s
  non1.disabled = true;                     // et un NON qui couperait la scène
  allerA(transitionFrame1, frame2, 9000);   // 9 s après le clic
});

oui2.addEventListener('click', () => repondreOui(scene2));
oui3.addEventListener('click', () => repondreOui(scene3));
non1.addEventListener('click', perdu);
non2.addEventListener('click', perdu);
non3.addEventListener('click', perdu);

// NON : game over, on retire tout le reste et on remonte en haut
function perdu(){
  debloquerScroll();
  document.querySelectorAll('video').forEach(v => v.pause());
  ScrollTrigger.getAll().forEach(t => t.kill());
  [parcheminOuvert, frame1, transitionFrame1, frame2, transitionFrame2,
   frame3, transitionFrame3, fin].forEach(el => {
    el.classList.remove('display__flex');
    el.classList.add('display__none');
  });
  gameOver.classList.add('display__flex');
  window.scrollTo(0, 0);
};