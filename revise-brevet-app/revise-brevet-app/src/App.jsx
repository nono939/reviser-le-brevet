import { useState, useEffect, useRef } from "react";
import {
  Sparkles, Flame, Heart, Trophy, ArrowLeft, Check, X, Shuffle,
  BookOpen, Calculator, FlaskConical, Landmark, Layers, Brain,
  ChevronRight, ChevronLeft, Star, RotateCcw, Keyboard, GraduationCap, Clock,
  Gamepad2, ThumbsUp, ThumbsDown, Zap, Lightbulb, Puzzle
} from "lucide-react";

const FONT_URL = "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Nunito:wght@400;600;700;800&display=swap";

const GLOBAL_CSS = `
html, body { background: #0D0D14 !important; margin: 0; padding: 0; }
#root, #app { background: #0D0D14; }
@keyframes bounce-in { 0% { transform: scale(0.6) translateY(10px); opacity: 0; } 60% { transform: scale(1.06) translateY(0); opacity: 1; } 100% { transform: scale(1); } }
.bounce-in { animation: bounce-in 0.45s cubic-bezier(.34,1.56,.64,1) both; }
.press { transition: transform 0.12s ease, box-shadow 0.12s ease; }
.press:active { transform: scale(0.93); }
@keyframes shake { 10%,90% { transform: translateX(-1px); } 20%,80% { transform: translateX(2px); } 30%,50%,70% { transform: translateX(-5px); } 40%,60% { transform: translateX(5px); } }
.shake { animation: shake 0.4s; }
@keyframes pop { 0% { transform: scale(1); } 45% { transform: scale(1.08); } 100% { transform: scale(1); } }
.pop { animation: pop 0.32s ease; }
@keyframes flicker { 0%, 100% { transform: scale(1) rotate(0deg); } 50% { transform: scale(1.18) rotate(-6deg); } }
.flame { animation: flicker 1.5s ease-in-out infinite; transform-origin: center; display: inline-flex; }
@keyframes float-up { 0% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -46px); opacity: 0; } }
.xp-float { animation: float-up 0.9s ease-out forwards; position: absolute; font-family: 'Baloo 2'; font-weight: 800; pointer-events: none; white-space: nowrap; }
@keyframes confetti-fall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(440px) rotate(420deg); opacity: 0; } }
.confetti-piece { position: absolute; top: -10px; width: 8px; height: 14px; opacity: 0.95; animation-name: confetti-fall; animation-timing-function: ease-in; animation-fill-mode: forwards; }
@keyframes trophy-bounce { 0% { transform: scale(0) rotate(-15deg); } 55% { transform: scale(1.2) rotate(8deg); } 75% { transform: scale(0.95) rotate(-4deg); } 100% { transform: scale(1) rotate(0deg); } }
.trophy-bounce { animation: trophy-bounce 0.55s cubic-bezier(.34,1.56,.64,1) both; display: inline-flex; }
@keyframes glow-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(217,152,61,0.35); } 50% { box-shadow: 0 0 0 8px rgba(217,152,61,0); } }
.glow-pulse { animation: glow-pulse 2s ease-out infinite; }
@keyframes heart-pop { 0% { transform: scale(1); } 40% { transform: scale(1.4); } 100% { transform: scale(1); } }
.heart-pop { animation: heart-pop 0.35s ease; }
@keyframes bar-shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(220%); } }
.bar-shimmer { position: absolute; top: 0; bottom: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent); animation: bar-shimmer 1.6s ease-in-out infinite; }
button { font: inherit; }
`;

function useAudio() {
  const ctxRef = useRef(null);
  function getCtx() {
    try {
      if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      if (ctxRef.current.state === "suspended") ctxRef.current.resume();
      return ctxRef.current;
    } catch (e) { return null; }
  }
  function tone(freq, start, dur, type = "sine", vol = 0.14) {
    try {
      const ac = getCtx();
      if (!ac) return;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.value = freq;
      o.connect(g); g.connect(ac.destination);
      const t0 = ac.currentTime + start;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  return {
    tap: () => tone(520, 0, 0.06, "sine", 0.06),
    correct: () => { tone(880, 0, 0.1); tone(1318, 0.07, 0.16); },
    wrong: () => { tone(220, 0, 0.22, "sawtooth", 0.1); },
    flip: () => tone(660, 0, 0.05, "triangle", 0.05),
    win: () => { tone(659, 0, 0.1); tone(880, 0.1, 0.1); tone(1108, 0.2, 0.1); tone(1318, 0.3, 0.25); },
  };
}

function Confetti() {
  const colors = ["#D85A30", "#0F6E56", "#3C3489", "#854F0B", "#D98F3B", "#178a67"];
  const [pieces] = useState(() =>
    Array.from({ length: 32 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.25,
      color: colors[i % colors.length],
      duration: 1.1 + Math.random() * 0.7,
      w: 5 + Math.random() * 5,
    }))
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", borderRadius: 24, zIndex: 5 }}>
      {pieces.map((p) => (
        <div key={p.id} className="confetti-piece" style={{ left: `${p.left}%`, background: p.color, width: p.w, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }} />
      ))}
    </div>
  );
}

function XPFloat({ text, x, y, color }) {
  return (
    <span className="xp-float" style={{ left: x, top: y, color, fontSize: 15 }}>{text}</span>
  );
}

const SUBJECTS = [
  {
    id: "francais",
    name: "Français",
    icon: BookOpen,
    color: "#D85A30",
    bg: "#FAECE7",
    chapters: [
      {
        id: "figures-de-style",
        title: "Les figures de style",
        lesson: [
          { title: "À quoi ça sert ?", text: "Une figure de style est un procédé qui rend un texte plus expressif, plus imagé. On les trouve dans la poésie, les romans, mais aussi dans la pub ou les discours." },
          { title: "Comparaison et métaphore", text: "La comparaison relie deux éléments avec un mot-outil (\"comme\", \"tel que\") : \"Il court comme un lièvre\". La métaphore fait la même chose SANS outil de comparaison : \"Cet élève est un lièvre\"." },
          { title: "Personnification et anaphore", text: "La personnification donne des traits humains à un objet ou un animal : \"Le vent hurlait\". L'anaphore répète un mot ou groupe de mots en début de phrase ou de vers pour créer un effet de rythme." },
          { title: "Hyperbole et antithèse", text: "L'hyperbole exagère pour marquer les esprits : \"Je meurs de faim\". L'antithèse rapproche deux idées opposées dans une même phrase : \"Un silence assourdissant\"." },
        ],
        quiz: [
          { q: "\"Il pleut des cordes\" est un exemple de :", choices: ["Comparaison", "Hyperbole", "Antithèse", "Anaphore"], a: 1 },
          { q: "Quelle figure utilise un mot-outil comme \"comme\" ou \"tel que\" ?", choices: ["La métaphore", "La comparaison", "La personnification", "L'hyperbole"], a: 1 },
          { q: "\"Le soleil riait sur la colline\" est une :", choices: ["Personnification", "Antithèse", "Anaphore", "Comparaison"], a: 0 },
          { q: "Répéter un mot au début de plusieurs phrases s'appelle :", choices: ["Une métaphore", "Une hyperbole", "Une anaphore", "Une antithèse"], a: 2 },
          { q: "\"Cette obscure clarté\" est une :", choices: ["Antithèse", "Comparaison", "Hyperbole", "Personnification"], a: 0 },
        ],
        flashcards: [
          { term: "Métaphore", def: "Comparaison sans mot-outil (\"comme\", \"tel que\")." },
          { term: "Comparaison", def: "Rapproche deux éléments avec un mot-outil." },
          { term: "Personnification", def: "Donne des caractéristiques humaines à un objet ou animal." },
          { term: "Anaphore", def: "Répétition d'un mot en début de phrase ou de vers." },
          { term: "Hyperbole", def: "Exagération volontaire pour marquer les esprits." },
          { term: "Antithèse", def: "Rapprochement de deux idées opposées." },
        ],
      },
      {
        id: "modes-verbaux-present",
        title: "Les modes verbaux et les valeurs du présent",
        lesson: [
          { title: "Les modes personnels", text: "Quatre modes se conjuguent avec les pronoms : l'indicatif, le conditionnel, le subjonctif et l'impératif. Le conditionnel est aujourd'hui souvent considéré comme un temps de l'indicatif (valeur de souhait ou d'hypothèse), mais il garde une valeur de futur dans le passé." },
          { title: "Les modes impersonnels", text: "Trois modes ne se conjuguent pas : l'infinitif, le participe et le gérondif." },
          { title: "Valeurs du présent (1/2)", text: "Présent d'énonciation : action au moment où on parle (\"J'écris pour te donner des nouvelles\"). Présent d'habitude : fait qui se répète (\"Tous les lundis, je déjeune chez ma grand-mère\"). Présent de vérité générale : toujours vrai (\"La Terre tourne autour du Soleil\")." },
          { title: "Valeurs du présent (2/2)", text: "Présent de description : sert à décrire. Présent de narration : dans un récit au passé, pour le rendre plus vivant. Présent de passé proche ou de futur proche : action qui vient de se produire ou va se produire (\"Demain, je joue au tennis\")." },
        ],
        quiz: [
          { q: "Combien y a-t-il de modes personnels ?", choices: ["2", "3", "4", "7"], a: 2 },
          { q: "Lequel de ces modes est impersonnel ?", choices: ["Le subjonctif", "Le gérondif", "L'impératif", "Le conditionnel"], a: 1 },
          { q: "\"La Terre tourne autour du Soleil\" est un présent de :", choices: ["Habitude", "Vérité générale", "Narration", "Description"], a: 1 },
          { q: "\"Tous les lundis, je déjeune chez ma grand-mère\" est un présent :", choices: ["D'habitude", "De vérité générale", "D'énonciation", "De narration"], a: 0 },
          { q: "Le présent de narration sert à :", choices: ["Décrire un paysage", "Rendre un récit au passé plus vivant", "Exprimer une vérité", "Donner un ordre"], a: 1 },
        ],
        flashcards: [
          { term: "Modes personnels", def: "Indicatif, conditionnel, subjonctif, impératif : ils se conjuguent avec les pronoms." },
          { term: "Modes impersonnels", def: "Infinitif, participe, gérondif : ils ne se conjuguent pas." },
          { term: "Présent d'énonciation", def: "Action qui a lieu au moment où elle est énoncée." },
          { term: "Présent d'habitude", def: "Fait qui se répète, une habitude." },
          { term: "Présent de vérité générale", def: "Fait toujours vrai, indépendant d'un moment précis." },
          { term: "Présent de narration", def: "Présent utilisé dans un récit au passé pour le rendre plus vivant." },
        ],
      },
      {
        id: "se-raconter-identite",
        title: "Se raconter : la quête d'identité",
        lesson: [
          { title: "Une quête universelle", text: "La quête d'identité personnelle n'est pas réservée à la littérature : elle traverse les époques et les civilisations." },
          { title: "Un dilemme d'artiste", text: "Dans les chansons d'Akhenaton et de Disiz, l'identité est souvent synonyme de dilemme entre le passé de l'artiste, ses origines et le pays dans lequel il vit et évolue." },
          { title: "Les procédés littéraires (1/2)", text: "Pour se raconter, les auteurs utilisent l'autodérision, les comparaisons, les métaphores, les euphémismes et l'hyperbole." },
          { title: "Les procédés littéraires (2/2)", text: "On trouve aussi des énumérations, des questions rhétoriques, des antithèses, des anaphores et des allégories." },
        ],
        quiz: [
          { q: "Les chansons étudiées sont celles de :", choices: ["Booba et Nekfeu", "Akhenaton et Disiz", "Brassens et Brel", "Orelsan et Jul"], a: 1 },
          { q: "La quête d'identité est :", choices: ["Réservée à la littérature", "Un thème qui traverse les époques et les civilisations", "Apparue au XXIe siècle", "Absente de la musique"], a: 1 },
          { q: "L'identité est souvent synonyme de dilemme entre :", choices: ["Le passé / les origines de l'artiste et son pays d'aujourd'hui", "Deux amis", "Travail et loisirs", "Deux langues étrangères"], a: 0 },
          { q: "Répéter un mot en début de phrase est :", choices: ["Une antithèse", "Une anaphore", "Une hyperbole", "Un euphémisme"], a: 1 },
          { q: "Une question rhétorique est une question :", choices: ["Qui attend une vraie réponse", "Posée sans attendre de réponse, pour produire un effet", "À l'impératif", "Sans point d'interrogation"], a: 1 },
        ],
        flashcards: [
          { term: "Quête d'identité", def: "Recherche de soi, qui traverse les époques et les civilisations." },
          { term: "Autodérision", def: "Fait de se moquer de soi-même." },
          { term: "Euphémisme", def: "Procédé qui atténue une réalité dure ou choquante." },
          { term: "Énumération", def: "Suite d'éléments listés les uns après les autres." },
          { term: "Question rhétorique", def: "Question posée sans attendre de réponse, pour produire un effet." },
          { term: "Allégorie", def: "Représentation concrète d'une idée abstraite." },
        ],
      },
      {
        id: "francais-classes-fonctions",
        title: "Classes de mots et fonctions grammaticales",
        lesson: [
          { title: "Les classes de mots", text: "Mots variables : nom, déterminant, adjectif, pronom, verbe. Mots invariables : adverbe, préposition, conjonction, interjection." },
          { title: "Les fonctions autour du verbe", text: "Sujet, COD, COI, attribut du sujet, complément d'agent, compléments circonstanciels (temps, lieu, manière...)." },
          { title: "Les fonctions autour du nom", text: "L'épithète (« le chat noir ») et le complément du nom, qui est un groupe prépositionnel (« la voiture de Paul »)." },
        ],
        quiz: [
          { q: "Lequel de ces mots est invariable ?", choices: ["Un nom", "Un adverbe", "Un pronom", "Un verbe"], a: 1 },
          { q: "Quelle classe de mots est variable ?", choices: ["La préposition", "La conjonction", "Le déterminant", "L'interjection"], a: 2 },
          { q: "Dans « Paul mange une pomme », « une pomme » est :", choices: ["Sujet", "COD", "COI", "Attribut du sujet"], a: 1 },
          { q: "Dans « le chat noir », « noir » est :", choices: ["Épithète", "Sujet", "COD", "Complément d'agent"], a: 0 },
          { q: "Dans « la voiture de Paul », « de Paul » est :", choices: ["Un COD", "Un complément du nom", "Un sujet", "Un attribut"], a: 1 },
          { q: "Le complément d'agent apparaît avec un verbe :", choices: ["À la voix passive", "Au subjonctif", "À l'impératif", "À l'infinitif"], a: 0 },
        ],
        flashcards: [
          { term: "Mots variables", def: "Nom, déterminant, adjectif, pronom, verbe." },
          { term: "Mots invariables", def: "Adverbe, préposition, conjonction, interjection." },
          { term: "COD", def: "Complément direct du verbe, sans préposition (Paul mange une pomme)." },
          { term: "COI", def: "Complément du verbe introduit par une préposition (il parle à Paul)." },
          { term: "Attribut du sujet", def: "Qualité attribuée au sujet par un verbe d'état (elle est heureuse)." },
          { term: "Épithète", def: "Adjectif directement accolé au nom (le chat noir)." },
        ],
      },
      {
        id: "francais-analyse-litteraire",
        title: "Analyse littéraire : les procédés",
        lesson: [
          { title: "Énonciation et champs lexicaux", text: "La situation d'énonciation : qui parle, à qui, où et quand. Un champ lexical est l'ensemble des mots d'un texte qui se rapportent à un même thème." },
          { title: "La focalisation", text: "Focalisation interne : on voit par les yeux d'un personnage. Externe : on décrit de l'extérieur, sans accès aux pensées. Omnisciente : le narrateur sait tout, y compris les pensées de tous." },
          { title: "Registres et figures de style", text: "Le registre est la tonalité d'un texte (lyrique, tragique, comique...). Les figures de style à reconnaître : anaphore, hyperbole, métaphore, comparaison, antithèse, allégorie." },
        ],
        quiz: [
          { q: "Dans une focalisation interne, on perçoit l'histoire :", choices: ["Par les yeux d'un personnage", "De façon totalement extérieure", "Grâce à un narrateur qui sait tout", "Par le lecteur uniquement"], a: 0 },
          { q: "Dans une focalisation externe, le narrateur :", choices: ["Connaît toutes les pensées", "Décrit de l'extérieur, sans accès aux pensées", "Est un personnage", "Parle à la première personne"], a: 1 },
          { q: "Un narrateur qui sait tout, y compris les pensées de tous, utilise la focalisation :", choices: ["Interne", "Externe", "Omnisciente", "Zéro pensée"], a: 2 },
          { q: "Un champ lexical est :", choices: ["Un ensemble de mots liés à un même thème", "Une suite de rimes", "Un type de narrateur", "Une figure de style"], a: 0 },
          { q: "La situation d'énonciation indique :", choices: ["Qui parle, à qui, où et quand", "La longueur du texte", "Le nombre de personnages", "La date de l'auteur"], a: 0 },
        ],
        flashcards: [
          { term: "Situation d'énonciation", def: "Qui parle, à qui, où et quand." },
          { term: "Champ lexical", def: "Ensemble de mots d'un texte se rapportant à un même thème." },
          { term: "Focalisation interne", def: "On perçoit l'histoire par les yeux d'un personnage." },
          { term: "Focalisation externe", def: "On décrit de l'extérieur, sans accès aux pensées." },
          { term: "Focalisation omnisciente", def: "Le narrateur sait tout, y compris les pensées de tous." },
          { term: "Registre", def: "Tonalité d'un texte (lyrique, tragique, comique...)." },
        ],
      },
      {
        id: "conjugaison-recit",
        title: "Les temps du récit",
        lesson: [
          { title: "Passé simple vs imparfait", text: "Dans un récit au passé, le passé simple raconte les actions de premier plan (ce qui avance l'histoire), l'imparfait décrit le décor, les habitudes, les états (l'arrière-plan)." },
          { title: "Exemple", text: "\"Il pleuvait (imparfait, décor) quand elle sortit (passé simple, action) de la maison.\"" },
          { title: "Le plus-que-parfait", text: "Il exprime une action antérieure à une autre action passée : \"Elle sortit car il avait cessé de pleuvoir.\"" },
          { title: "La concordance des temps", text: "Dans un récit cohérent, on ne mélange pas les systèmes : passé simple/imparfait/plus-que-parfait d'un côté, passé composé/présent de l'autre (registre plus oral)." },
        ],
        quiz: [
          { q: "Le passé simple sert surtout à exprimer :", choices: ["Le décor", "Les habitudes", "Les actions de premier plan", "Un état permanent"], a: 2 },
          { q: "\"Il faisait beau\" est à :", choices: ["Passé simple", "Imparfait", "Plus-que-parfait", "Présent"], a: 1 },
          { q: "Le plus-que-parfait exprime une action :", choices: ["Future", "Simultanée", "Antérieure à une autre action passée", "Habituelle"], a: 2 },
          { q: "\"Elle marcha longtemps\" est à :", choices: ["Imparfait", "Passé simple", "Plus-que-parfait", "Présent"], a: 1 },
          { q: "Dans un récit littéraire classique, on associe surtout le passé simple à :", choices: ["Le présent", "Le passé composé", "L'imparfait", "Le futur"], a: 2 },
        ],
        flashcards: [
          { term: "Passé simple", def: "Temps des actions de premier plan dans le récit." },
          { term: "Imparfait", def: "Temps du décor, des habitudes, des états (arrière-plan)." },
          { term: "Plus-que-parfait", def: "Action antérieure à une autre action passée." },
          { term: "Premier plan", def: "Les actions qui font avancer l'histoire." },
          { term: "Arrière-plan", def: "Le décor et le contexte qui entourent l'action." },
          { term: "Concordance des temps", def: "Cohérence entre les temps utilisés dans un récit." },
        ],
      },
    ],
  },
  {
    id: "maths",
    name: "Maths",
    icon: Calculator,
    color: "#0F6E56",
    bg: "#E1F5EE",
    chapters: [
      {
        id: "pythagore",
        title: "Théorème de Pythagore",
        lesson: [
          { title: "L'énoncé", text: "Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés." },
          { title: "La formule", diagram: "pythagore-triangle", text: "Si ABC est rectangle en A, alors BC² = AB² + AC². BC est l'hypoténuse : le côté opposé à l'angle droit, toujours le plus long (en orange sur le schéma)." },
          { title: "À quoi ça sert", text: "Ce théorème permet de calculer la longueur d'un côté d'un triangle rectangle quand on connaît les deux autres." },
          { title: "La réciproque et la contraposée", diagram: "pythagore-triangle", text: "Réciproque : si BC² = AB² + AC², alors ABC est rectangle en A — ça prouve qu'un triangle est rectangle. Contraposée : si BC² ≠ AB² + AC², alors ABC n'est PAS rectangle en A." },
        ],
        quiz: [
          { q: "Le théorème de Pythagore s'applique à un triangle :", choices: ["Isocèle", "Rectangle", "Équilatéral", "Quelconque"], a: 1 },
          { q: "L'hypoténuse est :", choices: ["Le plus petit côté", "Le côté opposé à l'angle droit", "Un côté quelconque", "Toujours horizontale"], a: 1 },
          { q: "Si AB = 3 et AC = 4 (angle droit en A), alors BC = ", choices: ["5", "7", "12", "25"], a: 0 },
          { q: "Pour prouver qu'un triangle est rectangle, on utilise :", choices: ["Le théorème direct", "La réciproque de Pythagore", "Thalès", "La trigonométrie"], a: 1 },
          { q: "BC² = AB² + AC² où BC est :", choices: ["Un côté de l'angle droit", "L'hypoténuse", "La hauteur", "La médiane"], a: 1 },
          { q: "Si BC² ≠ AB² + AC², on utilise :", choices: ["Le théorème direct", "La réciproque", "La contraposée (le triangle n'est pas rectangle)", "Thalès"], a: 2 },
        ],
        flashcards: [
          { term: "Hypoténuse", def: "Le côté opposé à l'angle droit, toujours le plus long." },
          { term: "Théorème de Pythagore", def: "BC² = AB² + AC² dans un triangle rectangle en A." },
          { term: "Réciproque de Pythagore", def: "Permet de prouver qu'un triangle est rectangle." },
          { term: "Contraposée de Pythagore", def: "Si l'égalité n'est pas vérifiée, le triangle n'est pas rectangle." },
          { term: "Triangle rectangle", def: "Triangle qui possède un angle droit (90°)." },
          { term: "Racine carrée", def: "Opération inverse du carré, notée √." },
        ],
        freetext: [
          { q: "Dans un triangle ABC rectangle en A, AB = 3 et AC = 4. Calcule BC.", numeric: true, answer: 5 },
          { q: "Dans un triangle rectangle, l'hypoténuse mesure 10 et un côté mesure 6. Calcule l'autre côté.", numeric: true, answer: 8 },
          { q: "Comment s'appelle le côté opposé à l'angle droit ?", answers: ["hypotenuse"] },
          { q: "Si BC² ≠ AB² + AC², que peut-on dire du triangle ABC ?", answers: ["il n est pas rectangle", "pas rectangle", "non rectangle"] },
        ],
      },
      {
        id: "arithmetique",
        title: "Arithmétique : nombres premiers, PGCD, PPCM",
        lesson: [
          { title: "Les nombres premiers", text: "Un nombre est premier s'il possède exactement 2 diviseurs : 1 et lui-même (ex : 2, 3, 5, 7, 11, 13, 17...). Il en existe une infinité." },
          { title: "Décomposition en facteurs premiers", text: "Tout entier supérieur à 1 se décompose en un produit de facteurs premiers, de façon unique (à l'ordre près). Cela sert notamment à simplifier des fractions." },
          { title: "Nombres premiers entre eux", text: "Deux nombres sont premiers entre eux si leur seul diviseur commun est 1. Une fraction est irréductible quand son numérateur et son dénominateur sont premiers entre eux." },
          { title: "PGCD et PPCM", text: "Le PGCD (Plus Grand Commun Diviseur) sert pour les répartitions équitables maximales (ex : le problème des tartelettes). Le PPCM (Plus Petit Commun Multiple) sert par exemple pour des engrenages qui reviennent à la même position." },
        ],
        quiz: [
          { q: "Un nombre premier possède exactement :", choices: ["1 diviseur", "2 diviseurs", "3 diviseurs", "Un nombre de diviseurs variable"], a: 1 },
          { q: "La décomposition en facteurs premiers d'un nombre est :", choices: ["Différente selon la méthode utilisée", "Unique, à l'ordre près", "Toujours égale à 2", "Impossible pour les grands nombres"], a: 1 },
          { q: "Deux nombres sont premiers entre eux si :", choices: ["Ils sont tous les deux des nombres premiers", "Leur seul diviseur commun est 1", "Ils n'ont aucun diviseur", "Ils sont pairs"], a: 1 },
          { q: "Pour une répartition équitable maximale (ex : tartelettes), on cherche :", choices: ["Le PPCM", "Le PGCD", "La moyenne", "Le produit des deux nombres"], a: 1 },
          { q: "Pour un problème d'engrenages (retour à la même position), on cherche :", choices: ["Le PGCD", "Le PPCM", "La différence", "Le quotient"], a: 1 },
        ],
        flashcards: [
          { term: "Nombre premier", def: "Nombre qui possède exactement 2 diviseurs : 1 et lui-même." },
          { term: "Décomposition en facteurs premiers", def: "Écriture d'un nombre comme produit de nombres premiers, unique à l'ordre près." },
          { term: "Nombres premiers entre eux", def: "Deux nombres dont le seul diviseur commun est 1." },
          { term: "Fraction irréductible", def: "Fraction dont le numérateur et le dénominateur sont premiers entre eux." },
          { term: "PGCD", def: "Plus Grand Commun Diviseur, utilisé pour les répartitions équitables maximales." },
          { term: "PPCM", def: "Plus Petit Commun Multiple, utilisé par exemple pour des engrenages." },
        ],
      },
      {
        id: "transformations",
        title: "Les transformations du plan",
        lesson: [
          { title: "La symétrie axiale", diagram: "sym-axiale", text: "Transformer une figure par symétrie axiale, c'est la retourner en pliant le long d'une droite. Cette droite s'appelle l'axe de symétrie." },
          { title: "La symétrie centrale", diagram: "sym-centrale", text: "Transformer une figure par symétrie centrale, c'est la faire tourner d'un demi-tour autour d'un point. Ce point s'appelle le centre de symétrie." },
          { title: "La translation", diagram: "translation", text: "Transformer une figure par translation, c'est la faire glisser sans la faire tourner. Ce glissement est défini par une direction, un sens et une longueur, que l'on schématise par des flèches (vecteurs)." },
          { title: "La rotation", diagram: "rotation", text: "Transformer une figure par rotation, c'est la faire tourner autour d'un point. Une rotation est définie par un centre, un angle et un sens (par exemple le sens anti-horaire)." },
        ],
        quiz: [
          { q: "Pour une symétrie axiale, on plie la figure le long :", choices: ["D'un point", "D'une droite (l'axe de symétrie)", "D'un cercle", "D'un vecteur"], a: 1 },
          { q: "Une symétrie centrale correspond à :", choices: ["Un demi-tour autour d'un point", "Un glissement", "Un pliage", "Un agrandissement"], a: 0 },
          { q: "Une translation est définie par :", choices: ["Un centre et un angle", "Une direction, un sens et une longueur", "Un axe", "Un rapport"], a: 1 },
          { q: "Une rotation est définie par :", choices: ["Un centre, un angle et un sens", "Une direction et une longueur", "Un axe de symétrie", "Deux droites parallèles"], a: 0 },
          { q: "Quelle transformation fait glisser une figure sans la faire tourner ?", choices: ["La rotation", "La symétrie centrale", "La translation", "La symétrie axiale"], a: 2 },
        ],
        flashcards: [
          { term: "Symétrie axiale", def: "Retourner une figure en la pliant le long d'une droite." },
          { term: "Axe de symétrie", def: "La droite le long de laquelle on plie la figure." },
          { term: "Symétrie centrale", def: "Faire tourner une figure d'un demi-tour autour d'un point." },
          { term: "Centre de symétrie", def: "Le point autour duquel on effectue le demi-tour." },
          { term: "Translation", def: "Faire glisser une figure sans la faire tourner (direction, sens, longueur)." },
          { term: "Rotation", def: "Faire tourner une figure autour d'un centre, selon un angle et un sens." },
        ],
        freetext: [
          { q: "Comment s'appelle la droite le long de laquelle on plie dans une symétrie axiale ?", answers: ["axe de symetrie", "axe"] },
          { q: "Une symétrie centrale fait faire à la figure un ... tour autour d'un point. Complète.", answers: ["demi", "demi tour"] },
          { q: "Quelle transformation fait glisser une figure sans la faire tourner ?", answers: ["translation", "la translation"] },
          { q: "Une rotation est définie par un centre, un angle et un ... ?", answers: ["sens"] },
        ],
      },
      {
        id: "homotheties",
        title: "Les homothéties",
        lesson: [
          { title: "Définition", diagram: "homothetie-def", text: "Une homothétie est une transformation qui permet d'agrandir ou de rétrécir une figure. Pour la définir, il faut un point O (le centre) et un nombre k (le rapport). Propriété clé : si H' est l'image de H, alors O, H et H' sont toujours alignés." },
          { title: "Calculer le rapport k", diagram: "homothetie-rapport", text: "k = longueur sur la nouvelle figure ÷ longueur sur l'ancienne figure. Ici, 3 ÷ 2 = 1,5." },
          { title: "L'effet de k (bouge le curseur !)", diagram: "homothetie-interactive", text: "Si k > 1 ou k < -1 : agrandissement. Si -1 < k < 1 (k ≠ 0) : réduction. Si k > 0 : figure de même sens. Si k < 0 : figure renversée par rapport à O. Si k = -1 : c'est une symétrie centrale." },
          { title: "Ce qui se conserve", text: "Symétries, translations et rotations conservent les alignements, les angles, les longueurs et les aires : la figure et son image sont superposables. L'homothétie conserve les alignements et les angles, mais pas les longueurs ni les aires : elles sont multipliées par |k| et par k² (donc superposables seulement si k = 1 ou k = -1)." },
        ],
        quiz: [
          { q: "Pour définir une homothétie, il faut :", choices: ["Un axe et un angle", "Un centre O et un rapport k", "Une direction et une longueur", "Deux droites parallèles"], a: 1 },
          { q: "O, H et H' (image de H) sont :", choices: ["Toujours alignés", "Jamais alignés", "Perpendiculaires", "Superposés"], a: 0 },
          { q: "Le rapport k se calcule avec :", choices: ["ancienne ÷ nouvelle", "nouvelle ÷ ancienne", "nouvelle × ancienne", "nouvelle − ancienne"], a: 1 },
          { q: "Si k = 3, l'homothétie est :", choices: ["Une réduction de même sens", "Un agrandissement de même sens", "Un agrandissement renversé", "Une réduction renversée"], a: 1 },
          { q: "Si k = -0,5, l'homothétie est :", choices: ["Un agrandissement", "Une réduction, figure renversée", "Une réduction de même sens", "Une symétrie centrale"], a: 1 },
          { q: "Pour quelle valeur de k l'homothétie est-elle une symétrie centrale ?", choices: ["1", "0", "-1", "2"], a: 2 },
        ],
        flashcards: [
          { term: "Homothétie", def: "Transformation qui agrandit ou rétrécit une figure." },
          { term: "Centre de l'homothétie", def: "Le point O fixé, aligné avec chaque point et son image." },
          { term: "Rapport k", def: "k = longueur nouvelle ÷ longueur ancienne." },
          { term: "Agrandissement", def: "Cas où k > 1 ou k < -1." },
          { term: "Réduction", def: "Cas où -1 < k < 1 (et k ≠ 0)." },
          { term: "Homothétie négative", def: "Cas où k < 0 : la figure est renversée par rapport au centre O." },
        ],
        freetext: [
          { q: "Une figure mesure 4 cm. Son image mesure 6 cm. Quel est le rapport k ?", numeric: true, answer: 1.5 },
          { q: "Un segment de 10 cm devient un segment de 5 cm. Quel est le rapport k ?", numeric: true, answer: 0.5 },
          { q: "Si k = -1, l'homothétie est une symétrie de quel type ?", answers: ["centrale", "symetrie centrale"] },
          { q: "Comment s'appelle le point fixe d'une homothétie ?", answers: ["centre", "le centre", "centre de l homothetie"] },
        ],
      },
      {
        id: "calcul-simplifier-reduire",
        title: "Calcul littéral : simplifier et réduire",
        lesson: [
          { title: "Réduire une expression", text: "Réduire, c'est regrouper les termes de même nature : les x² ensemble, les x ensemble, les nombres ensemble. Exemple : x² + x + 3x + 5x² + 1 = 6x² + 4x + 1." },
          { title: "Simplifier les produits d'abord", text: "Avant de réduire, on calcule les produits : 5x × 2x = 10x², 3x × 2 = 6x, x × x = x² et 3² = 9. Exemple : 5x×2x − 3x×2 − x×2x + 5×2x = 10x² − 6x − 2x² + 10x = 8x² + 4x." },
          { title: "Attention aux signes", text: "Chaque terme garde le signe qui est devant lui : 6x² − 3 + 5x − 7x² + 4 − 2x = −x² + 3x + 1. Et le produit de deux négatifs est positif : (−x²)×(−2) = +2x², alors que 2x×(−2x) = −4x²." },
          { title: "Convention d'écriture", text: "Pour additionner ou soustraire des termes semblables, on additionne ou on soustrait leurs coefficients en gardant la partie littérale : 6x² − 7x² = −1x². Le 1 devant une variable est un coefficient implicite, on l'efface : −1x² s'écrit simplement −x²." },
        ],
        quiz: [
          { q: "x² + 5x² = ?", choices: ["6x²", "5x⁴", "6x⁴", "5x²"], a: 0 },
          { q: "x + 3x = ?", choices: ["3x²", "4x", "4x²", "3x"], a: 1 },
          { q: "5x × 2x = ?", choices: ["7x", "10x", "10x²", "7x²"], a: 2 },
          { q: "(−x²) × (−2) = ?", choices: ["−2x²", "2x²", "x²", "−x² + 2"], a: 1 },
          { q: "Dans une réduction, on peut regrouper :", choices: ["Les x² avec les x", "Les x² avec les x²", "Les x avec les nombres", "Tous les termes ensemble"], a: 1 },
          { q: "−1x² s'écrit plus simplement :", choices: ["−x²", "x²", "−1 + x²", "−x"], a: 0 },
        ],
        flashcards: [
          { term: "Réduire", def: "Regrouper les termes de même nature (x² avec x², x avec x, nombres entre eux)." },
          { term: "x + 3x", def: "4x" },
          { term: "x × x", def: "x²" },
          { term: "5x × 2x", def: "10x²" },
          { term: "Produit de deux négatifs", def: "Un résultat positif : (−x²)×(−2) = 2x²." },
          { term: "Forme réduite", def: "Chaque type de terme (x², x, nombre) n'apparaît qu'une seule fois." },
        ],
        freetext: [
          { q: "Réduis : 6x² − 7x²", algebra: "reduce", answer: "−x²", explain: "6 − 7 = −1, et −1x² s'écrit −x²" },
          { q: "Réduis : x² + x + 3x + 5x² + 1", algebra: "reduce", answer: "6x² + 4x + 1", explain: "x² + 5x² = 6x² et x + 3x = 4x" },
          { q: "Réduis : 6x² − 3 + 5x − 7x² + 4 − 2x", algebra: "reduce", answer: "−x² + 3x + 1", explain: "6x² − 7x² = −x² ; 5x − 2x = 3x ; −3 + 4 = 1" },
          { q: "Simplifie : 5x×2x − 3x×2 − x×2x + 5×2x", algebra: "reduce", answer: "8x² + 4x", explain: "= 10x² − 6x − 2x² + 10x" },
          { q: "Simplifie : 3×2 − x×3 + 2x×x − 5x²", algebra: "reduce", answer: "−3x² − 3x + 6", explain: "= 6 − 3x + 2x² − 5x²" },
          { q: "Réduis : 2x×3x − 2×4x + 5×2 − 3×3x² − 3²", algebra: "reduce", answer: "−3x² − 8x + 1", explain: "= 6x² − 8x + 10 − 9x² − 9" },
          { q: "Réduis : 5×2x − 3×4 + 3x×2 − 2x×3x", algebra: "reduce", answer: "−6x² + 16x − 12", explain: "= 10x − 12 + 6x − 6x²" },
          { q: "Développe et réduis : 5×x + (−3)×2x + x×2x", algebra: "reduce", answer: "2x² − x", explain: "= 5x − 6x + 2x²" },
          { q: "Développe et réduis : 2x×(−2x) + (−x²)×(−2)", algebra: "reduce", answer: "−2x²", explain: "= −4x² + 2x²" },
          { q: "Développe et réduis : (−3)×x + (−2x)×(+2x) + x²×3", algebra: "reduce", answer: "−x² − 3x", explain: "= −3x − 4x² + 3x²" },
        ],
      },
      {
        id: "calcul-distributivite",
        title: "Distributivité et suppression de parenthèses",
        lesson: [
          { title: "La distributivité", diagram: "distributivite", text: "k × (a + b) = k×a + k×b, et de même avec un moins. Exemple : 3×(2x + 4) = 3×2x + 3×4 = 6x + 12, et x×(2x − 1) = 2x² − x. Sur le schéma, l'aire du grand rectangle est la somme des deux petits." },
          { title: "Développer puis réduire", text: "On développe d'abord, puis on réduit. Exemple : 3×(2x + 1) − 3x×5 = 6x + 3 − 15x = −9x + 3. Avec deux parenthèses : 2(3 + x) + (2 + x)×4 = 6 + 2x + 8 + 4x = 6x + 14." },
          { title: "Supprimer des parenthèses", text: "Devant une parenthèse, un signe + ne change rien ; un signe − change tous les signes à l'intérieur. Exemples : 3 − (5 − x) = 3 − 5 + x = −2 + x, et 3x − (−2x − 1) = 3x + 2x + 1 = 5x + 1." },
          { title: "Le piège du signe −", text: "Le signe − s'applique à TOUS les termes de la parenthèse : (3x + 4) − (x² − 4x + 2) = 3x + 4 − x² + 4x − 2 = −x² + 7x + 2. Oublier de changer un seul signe fausse tout le résultat." },
        ],
        quiz: [
          { q: "3(2x + 4) = ?", choices: ["6x + 4", "6x + 12", "5x + 7", "2x + 12"], a: 1 },
          { q: "x(2x − 1) = ?", choices: ["2x² − 1", "2x² − x", "2x − 1", "x² − x"], a: 1 },
          { q: "Devant une parenthèse, un signe − fait :", choices: ["Rien changer", "Changer tous les signes à l'intérieur", "Doubler les termes", "Supprimer la parenthèse et ses termes"], a: 1 },
          { q: "3 − (5 − x) = ?", choices: ["−2 − x", "−2 + x", "8 − x", "8 + x"], a: 1 },
          { q: "3x − (−2x − 1) = ?", choices: ["x − 1", "5x + 1", "5x − 1", "x + 1"], a: 1 },
          { q: "−(2x + 1) = ?", choices: ["−2x + 1", "−2x − 1", "2x − 1", "2x + 1"], a: 1 },
        ],
        flashcards: [
          { term: "Distributivité", def: "k × (a + b) = k×a + k×b." },
          { term: "Développer", def: "Transformer un produit en somme en distribuant le facteur." },
          { term: "Parenthèses précédées de +", def: "On les supprime sans changer aucun signe." },
          { term: "Parenthèses précédées de −", def: "On les supprime en changeant tous les signes à l'intérieur." },
          { term: "3 − (5 − x)", def: "= 3 − 5 + x = −2 + x" },
          { term: "Forme développée et réduite", def: "Plus de parenthèses, et chaque type de terme apparaît une seule fois." },
        ],
        freetext: [
          { q: "Développe et réduis : 3×(2x + 4)", algebra: "reduce", answer: "6x + 12", explain: "= 3×2x + 3×4" },
          { q: "Développe et réduis : x×(2x − 1)", algebra: "reduce", answer: "2x² − x", explain: "= x×2x − x×1" },
          { q: "Développe et réduis : (3 − 2x)x", algebra: "reduce", answer: "3x − 2x²", explain: "= 3×x − 2x×x" },
          { q: "Développe et réduis : x×(3 + x)", algebra: "reduce", answer: "3x + x²", explain: "= x×3 + x×x" },
          { q: "Réduis : 2(3 + x) + (2 + x)×4", algebra: "reduce", answer: "6x + 14", explain: "= 6 + 2x + 8 + 4x" },
          { q: "Réduis : 2(3 + x) + [5 + 2(x − 1)]", algebra: "reduce", answer: "4x + 9", explain: "= 6 + 2x + 5 + 2x − 2" },
          { q: "Développe, puis réduis : 3×(2x + 1) − 3x×5", algebra: "reduce", answer: "−9x + 3", explain: "= 6x + 3 − 15x" },
          { q: "Développe, puis réduis : 2(x − 1) + x(2 − x)", algebra: "reduce", answer: "−x² + 4x − 2", explain: "= 2x − 2 + 2x − x²" },
          { q: "Développe, puis réduis : −5×3x + 3×(5 − x)", algebra: "reduce", answer: "−18x + 15", explain: "= −15x + 15 − 3x" },
          { q: "Développe, puis réduis : x(2 − x) + 3(3 + x)", algebra: "reduce", answer: "−x² + 5x + 9", explain: "= 2x − x² + 9 + 3x" },
          { q: "Donne la forme réduite : −(2x + 1)", algebra: "reduce", answer: "−2x − 1", explain: "Le − change les deux signes" },
          { q: "Donne la forme réduite : 3 − (5 − x)", algebra: "reduce", answer: "−2 + x", explain: "= 3 − 5 + x" },
          { q: "Donne la forme réduite : 2 − (2x − 1)", algebra: "reduce", answer: "3 − 2x", explain: "= 2 − 2x + 1" },
          { q: "Donne la forme réduite : 3x − (−2x − 1)", algebra: "reduce", answer: "5x + 1", explain: "= 3x + 2x + 1" },
          { q: "Donne la forme réduite : (3x + 4) − (x² − 4x + 2)", algebra: "reduce", answer: "−x² + 7x + 2", explain: "= 3x + 4 − x² + 4x − 2" },
          { q: "Donne la forme réduite : −(x + 3) + x² − x + 2", algebra: "reduce", answer: "x² − 2x − 1", explain: "= −x − 3 + x² − x + 2" },
          { q: "Donne la forme réduite : −(x² − 2) + (3x² + 4x)", algebra: "reduce", answer: "2x² + 4x + 2", explain: "= −x² + 2 + 3x² + 4x" },
        ],
      },
      {
        id: "calcul-double-distributivite",
        title: "Double distributivité",
        lesson: [
          { title: "Deux parenthèses à développer", diagram: "double-distributivite", text: "(a + b)(c + d) = ac + ad + bc + bd : chaque terme de la première parenthèse multiplie chaque terme de la seconde (4 produits). Exemple : (3x + 1)(2x + 4) = 6x² + 12x + 2x + 4 = 6x² + 14x + 4." },
          { title: "Un produit de trois facteurs", text: "2(5x − 2)(x + 1) : on développe (5x − 2)(x + 1) = 5x² + 3x − 2, puis on multiplie par 2 : 10x² + 6x − 4. On peut aussi commencer par 2(5x − 2) = 10x − 4, puis développer (10x − 4)(x + 1) : même résultat." },
          { title: "Un signe − devant", text: "−(x + 1)(x + 1) : on développe d'abord (x + 1)(x + 1) = x² + 2x + 1, puis on applique le signe − : −x² − 2x − 1." },
          { title: "Dans une expression plus longue", text: "(2x + 4)(3 − 2x) − 2(x − 3) = (6x − 4x² + 12 − 8x) − 2x + 6 = −4x² − 4x + 18. On développe chaque produit, puis on réduit à la fin." },
        ],
        quiz: [
          { q: "(a + b)(c + d) = ?", choices: ["ac + bd", "ac + ad + bc + bd", "ab + cd", "ac + ad"], a: 1 },
          { q: "(2 + x)(x + 2) = ?", choices: ["x² + 4", "x² + 4x + 4", "2x + 4", "x² + 2x + 4"], a: 1 },
          { q: "(2x + 1)(3x + 1) = ?", choices: ["6x² + 5x + 1", "6x² + 1", "5x² + 5x + 1", "6x² + 2x + 1"], a: 0 },
          { q: "Combien de produits obtient-on en développant (a + b)(c + d) ?", choices: ["2", "3", "4", "6"], a: 2 },
          { q: "−(x + 1)(x + 1) = ?", choices: ["x² + 2x + 1", "−x² − 2x − 1", "−x² + 2x − 1", "−x² − 1"], a: 1 },
          { q: "(3x + 1)(2x + 4) = ?", choices: ["6x² + 14x + 4", "6x² + 12x + 4", "5x² + 14x + 4", "6x² + 14x + 5"], a: 0 },
        ],
        flashcards: [
          { term: "Double distributivité", def: "(a + b)(c + d) = ac + ad + bc + bd." },
          { term: "Les 4 produits", def: "Chaque terme de la 1re parenthèse multiplie chaque terme de la 2e." },
          { term: "Réduire après développement", def: "On regroupe les termes de même nature à la fin." },
          { term: "Produit de trois facteurs", def: "On développe deux facteurs, puis on multiplie par le troisième." },
          { term: "(x + 1)(x + 1)", def: "x² + 2x + 1" },
          { term: "−(x + 1)(x + 1)", def: "−x² − 2x − 1" },
        ],
        freetext: [
          { q: "Développe, puis réduis : (3x + 1)(2x + 4)", algebra: "reduce", answer: "6x² + 14x + 4", explain: "= 6x² + 12x + 2x + 4" },
          { q: "Développe, puis réduis : (2x + 1)(3x + 1)", algebra: "reduce", answer: "6x² + 5x + 1", explain: "= 6x² + 2x + 3x + 1" },
          { q: "Développe, puis réduis : (2 + x)(x + 2)", algebra: "reduce", answer: "x² + 4x + 4", explain: "= 2x + 4 + x² + 2x" },
          { q: "Développe, puis réduis : (2x + 1)(7 + 4x)", algebra: "reduce", answer: "8x² + 18x + 7", explain: "= 14x + 8x² + 7 + 4x" },
          { q: "Développe, puis réduis : 2(5x − 2)(x + 1)", algebra: "reduce", answer: "10x² + 6x − 4", explain: "= 2(5x² + 5x − 2x − 2)" },
          { q: "Développe, puis réduis : −(x + 1)(x + 1)", algebra: "reduce", answer: "−x² − 2x − 1", explain: "= −(x² + 2x + 1)" },
          { q: "Développe et réduis : (2x + 4)(3 − 2x) − 2(x − 3)", algebra: "reduce", answer: "−4x² − 4x + 18", explain: "= (6x − 4x² + 12 − 8x) − 2x + 6" },
          { q: "Développe et réduis : 2(2 − x)(3x − 1) − 2x(4 − 2x)", algebra: "reduce", answer: "−2x² + 6x − 4", explain: "= (12x − 4 − 6x² + 2x) − 8x + 4x²" },
        ],
      },
      {
        id: "calcul-factorisation",
        title: "Factorisation",
        lesson: [
          { title: "Factoriser : l'inverse de développer", diagram: "distributivite", text: "Factoriser, c'est transformer une somme en produit en repérant un facteur commun. Exemple : 3x + 6 = 3×x + 3×2 = 3(x + 2). Sur le schéma, on lit la distributivité à l'envers : 6x + 12 = 3(2x + 4)." },
          { title: "Trouver le facteur commun", text: "10x − 15 = 5×2x − 5×3 = 5(2x − 3). 5x² + 7x = x×5x + x×7 = x(5x + 7). 7x + 7x² = 7x×1 + 7x×x = 7x(1 + x). Astuce : écris chaque terme comme un produit pour voir le facteur commun." },
          { title: "Quand le facteur commun est une parenthèse", text: "(2x + 1)×2 + (2x + 1)×3 = (2x + 1)(2 + 3) = 5(2x + 1). Même principe avec 4(5x + 2) + 2x(5x + 2) = (5x + 2)(2x + 4)." },
          { title: "Le facteur caché : × 1", text: "Si un terme n'a pas de facteur visible, on écrit × 1 : (2x + 3)² + 2x + 3 = (2x + 3)(2x + 3) + (2x + 3)×1 = (2x + 3)[(2x + 3) + 1] = (2x + 3)(2x + 4)." },
          { title: "Attention aux signes", text: "(2 + 3x)(x − 1) − (x + 1)(3x + 2) = (3x + 2)[(x − 1) − (x + 1)] = (3x + 2)(−2) = −2(3x + 2). Et −2x − 2 = −2×x + (−2)×1 = −2(x + 1)." },
        ],
        quiz: [
          { q: "3x + 6 = ?", choices: ["3(x + 6)", "3(x + 2)", "x(3 + 6)", "6(x + 1)"], a: 1 },
          { q: "10x − 15 = ?", choices: ["5(2x − 3)", "5(2x − 15)", "10(x − 5)", "2(5x − 15)"], a: 0 },
          { q: "5x² + 7x = ?", choices: ["x(5x + 7)", "5x(x + 7)", "x²(5 + 7)", "7x(5x + 1)"], a: 0 },
          { q: "−2x − 2 = ?", choices: ["2(x + 1)", "−2(x − 1)", "−2(x + 1)", "−2x(1 − 1)"], a: 2 },
          { q: "(2x + 1)×2 + (2x + 1)×3 = ?", choices: ["5(2x + 1)", "6(2x + 1)", "2x + 6", "(2x + 1)(2x + 3)"], a: 0 },
          { q: "Factoriser, c'est transformer :", choices: ["Un produit en somme", "Une somme en produit", "Un nombre en fraction", "Une fraction en somme"], a: 1 },
        ],
        flashcards: [
          { term: "Factoriser", def: "Transformer une somme en produit grâce à un facteur commun." },
          { term: "Facteur commun", def: "Facteur présent dans chaque terme de la somme (nombre, x ou parenthèse)." },
          { term: "3x + 6", def: "3(x + 2)" },
          { term: "10x − 15", def: "5(2x − 3)" },
          { term: "Le facteur caché", def: "Un terme seul s'écrit comme lui-même × 1 pour faire apparaître le facteur commun." },
          { term: "(2x + 3)² + 2x + 3", def: "(2x + 3)(2x + 4)" },
        ],
        freetext: [
          { q: "Factorise : 3x + 6", algebra: "factor", answer: "3(x + 2)", explain: "= 3×x + 3×2" },
          { q: "Factorise : 10x − 15", algebra: "factor", answer: "5(2x − 3)", explain: "= 5×2x − 5×3" },
          { q: "Factorise : 3x + 9", algebra: "factor", answer: "3(x + 3)", explain: "= 3×x + 3×3" },
          { q: "Factorise : 14x − 12", algebra: "factor", answer: "2(7x − 6)", explain: "= 2×7x − 2×6" },
          { q: "Factorise : −2x − 2", algebra: "factor", answer: "−2(x + 1)", explain: "= −2×x + (−2)×1" },
          { q: "Factorise : 5x² + 7x", algebra: "factor", answer: "x(5x + 7)", explain: "= x×5x + x×7" },
          { q: "Factorise : 14 − 21x", algebra: "factor", answer: "7(2 − 3x)", explain: "= 7×2 − 7×3x" },
          { q: "Factorise : 7x + 7x²", algebra: "factor", answer: "7x(1 + x)", explain: "= 7x×1 + 7x×x" },
          { q: "Factorise : 4(5x + 2) + 2x(5x + 2)", algebra: "factor", answer: "(5x + 2)(2x + 4)", explain: "Facteur commun : (5x + 2)" },
          { q: "Factorise : (3x + 2)×2x + 2x(2 − x)", algebra: "factor", answer: "2x(2x + 4)", explain: "= 2x[(3x + 2) + (2 − x)]" },
          { q: "Factorise : (2x + 1)×2 + (2x + 1)×3", algebra: "factor", answer: "5(2x + 1)", explain: "= (2x + 1)(2 + 3)" },
          { q: "Factorise : (2x + 1)×2 + (2x + 1)×x", algebra: "factor", answer: "(2x + 1)(2 + x)", explain: "Facteur commun : (2x + 1)" },
          { q: "Factorise : (1 − 3x)(2 + x) + (1 − 3x)(5 − 2x)", algebra: "factor", answer: "(1 − 3x)(−x + 7)", explain: "= (1 − 3x)[(2 + x) + (5 − 2x)]" },
          { q: "Factorise : (2 + 3x)(x − 1) − (x + 1)(3x + 2)", algebra: "factor", answer: "−2(3x + 2)", explain: "= (3x + 2)[(x − 1) − (x + 1)]" },
          { q: "Factorise : (x + 1)² + (x + 1)(5x − 4)", algebra: "factor", answer: "(x + 1)(6x − 3)", explain: "= (x + 1)[(x + 1) + (5x − 4)]" },
          { q: "Factorise : (2x + 3)² + 2x + 3", algebra: "factor", answer: "(2x + 3)(2x + 4)", explain: "= (2x + 3)(2x + 3) + (2x + 3)×1" },
          { q: "Factorise : (9x + 1)² + (9x + 1)(1 − x)", algebra: "factor", answer: "(9x + 1)(2 + 8x)", explain: "= (9x + 1)[(9x + 1) + (1 − x)]" },
        ],
      },
      {
        id: "perimetres-aires-volumes",
        title: "Périmètres, aires et volumes",
        lesson: [
          { title: "Périmètres : la longueur du contour", diagram: "formes-2d", text: "Rectangle : P = 2 × L + 2 × l (ou (L + l) × 2). Carré : P = 4 × c. Cercle : P = 2 × π × R ou P = π × D." },
          { title: "Aires : la surface intérieure", diagram: "formes-2d", text: "Rectangle : A = L × l. Carré : A = c × c. Disque : A = π × R². Triangle : A = (c × h) ÷ 2. Parallélogramme : A = c × h." },
          { title: "Volumes (1/2)", diagram: "volumes-3d", text: "Pavé droit : V = l × h × p. Cube : V = c × c × c. Cylindre de révolution ou prisme droit : V = aire de la base × h." },
          { title: "Volumes (2/2) et conversion", text: "Cône de révolution ou pyramide : V = (aire de la base × h) ÷ 3. Boule : V = (4 × π × R³) ÷ 3. Conversion utile : 1 dm³ = 1 L." },
        ],
        quiz: [
          { q: "Le périmètre d'un rectangle est :", choices: ["L × l", "2 × L + 2 × l", "4 × L", "L + l"], a: 1 },
          { q: "L'aire d'un disque est :", choices: ["2 × π × R", "π × R²", "π × D", "π × R³"], a: 1 },
          { q: "L'aire d'un triangle est :", choices: ["c × h", "(c × h) ÷ 2", "c × c", "(c × h) ÷ 3"], a: 1 },
          { q: "Le volume d'un cône ou d'une pyramide est :", choices: ["Aire base × h", "(Aire base × h) ÷ 2", "(Aire base × h) ÷ 3", "(4 × π × R³) ÷ 3"], a: 2 },
          { q: "Le volume d'une boule est :", choices: ["π × R²", "(4 × π × R³) ÷ 3", "4 × π × R²", "R × R × R"], a: 1 },
          { q: "1 dm³ correspond à :", choices: ["1 mL", "1 L", "10 L", "100 L"], a: 1 },
        ],
        flashcards: [
          { term: "Périmètre d'un cercle", def: "P = 2 × π × R ou P = π × D." },
          { term: "Aire d'un disque", def: "A = π × R²." },
          { term: "Aire d'un triangle", def: "A = (c × h) ÷ 2." },
          { term: "Aire d'un parallélogramme", def: "A = c × h." },
          { term: "Volume d'un cylindre ou prisme droit", def: "V = aire de la base × h." },
          { term: "Volume d'une boule", def: "V = (4 × π × R³) ÷ 3." },
        ],
        freetext: [
          { q: "Un rectangle mesure 8 cm sur 3 cm. Calcule son périmètre (en cm).", numeric: true, answer: 22, explain: "P = 2 × 8 + 2 × 3" },
          { q: "Calcule l'aire d'un triangle de base 10 cm et de hauteur 6 cm (en cm²).", numeric: true, answer: 30, explain: "A = (10 × 6) ÷ 2" },
          { q: "Calcule le volume d'un cube d'arête 4 cm (en cm³).", numeric: true, answer: 64, explain: "V = 4 × 4 × 4" },
          { q: "Combien de litres représentent 7 dm³ ?", numeric: true, answer: 7, explain: "1 dm³ = 1 L" },
          { q: "Aire d'un disque de rayon 5 cm : réponds en fonction de π (écris pi, ex : 12pi).", answers: ["25pi", "25 pi"], exact: true, explain: "A = π × R² = π × 5² = 25π" },
        ],
      },
      {
        id: "thales",
        title: "Théorème de Thalès",
        lesson: [
          { title: "La configuration", text: "Thalès s'utilise avec deux droites sécantes coupées par deux droites parallèles, formant deux triangles emboîtés." },
          { title: "L'énoncé", text: "Si (BC) et (DE) sont parallèles, alors AD/AB = AE/AC = DE/BC." },
          { title: "Utilité", text: "Permet de calculer une longueur inconnue dans une configuration de triangles avec des parallèles." },
          { title: "La réciproque", text: "Si les rapports AD/AB et AE/AC sont égaux, alors (DE) est parallèle à (BC)." },
        ],
        quiz: [
          { q: "Le théorème de Thalès nécessite :", choices: ["Un triangle rectangle", "Deux droites parallèles", "Un cercle", "Un angle de 45°"], a: 1 },
          { q: "Dans la configuration de Thalès, les triangles sont :", choices: ["Emboîtés", "Séparés", "Superposés", "Symétriques"], a: 0 },
          { q: "La réciproque de Thalès sert à prouver :", choices: ["Qu'un angle est droit", "Que deux droites sont parallèles", "Qu'un triangle est isocèle", "Une aire"], a: 1 },
          { q: "AD/AB = AE/AC = DE/BC est :", choices: ["La formule de Pythagore", "La formule de Thalès", "La loi d'Ohm", "Une aire"], a: 1 },
          { q: "Thalès permet de calculer :", choices: ["Un angle", "Une longueur manquante", "Une masse", "Un volume"], a: 1 },
        ],
        flashcards: [
          { term: "Théorème de Thalès", def: "AD/AB = AE/AC = DE/BC quand (DE) // (BC)." },
          { term: "Configuration de Thalès", def: "Deux droites sécantes coupées par deux parallèles." },
          { term: "Droites parallèles", def: "Droites qui ne se croisent jamais, notées //." },
          { term: "Réciproque de Thalès", def: "Prouve que deux droites sont parallèles." },
          { term: "Rapport de longueurs", def: "Quotient entre deux longueurs comparées." },
          { term: "Triangles emboîtés", def: "Un petit triangle à l'intérieur d'un plus grand, sommet commun." },
        ],
      },
    ],
  },
  {
    id: "sciences",
    name: "Sciences",
    icon: FlaskConical,
    color: "#3C3489",
    bg: "#EEEDFE",
    chapters: [
      {
        id: "immunite",
        title: "Le système immunitaire",
        lesson: [
          { title: "Se défendre", text: "Le corps est attaqué en permanence par des micro-organismes (virus, bactéries). Le système immunitaire les détecte et les élimine." },
          { title: "Les globules blancs", text: "Les lymphocytes et les phagocytes sont des globules blancs. Les phagocytes \"mangent\" les micro-organismes, les lymphocytes produisent des anticorps." },
          { title: "Les anticorps", text: "Un anticorps reconnaît et neutralise un antigène précis (une molécule à la surface du micro-organisme)." },
          { title: "La vaccination", text: "Le vaccin introduit un antigène inoffensif pour que le corps fabrique des anticorps à l'avance et garde une mémoire immunitaire." },
        ],
        quiz: [
          { q: "Un antigène est :", choices: ["Un globule rouge", "Une molécule reconnue comme étrangère", "Un anticorps", "Un vaccin"], a: 1 },
          { q: "Les phagocytes agissent en :", choices: ["Produisant des anticorps", "\"Mangeant\" les micro-organismes", "Filtrant le sang", "Fabriquant de l'oxygène"], a: 1 },
          { q: "Un vaccin contient :", choices: ["Des anticorps tout prêts", "Un antigène inoffensif", "Des globules rouges", "Un antibiotique"], a: 1 },
          { q: "La mémoire immunitaire permet :", choices: ["Une réaction plus rapide lors d'un 2e contact", "De ne plus jamais tomber malade", "De fabriquer des globules rouges", "De digérer plus vite"], a: 0 },
          { q: "Les anticorps sont produits par :", choices: ["Les phagocytes", "Les lymphocytes", "Le cœur", "Les poumons"], a: 1 },
        ],
        flashcards: [
          { term: "Antigène", def: "Molécule à la surface d'un microbe, reconnue comme étrangère." },
          { term: "Anticorps", def: "Protéine qui reconnaît et neutralise un antigène précis." },
          { term: "Lymphocyte", def: "Globule blanc qui produit les anticorps." },
          { term: "Phagocytose", def: "Le fait, pour une cellule, d'\"avaler\" un micro-organisme." },
          { term: "Vaccin", def: "Préparation qui déclenche une immunité sans provoquer la maladie." },
          { term: "Mémoire immunitaire", def: "Capacité à réagir plus vite lors d'un contact ultérieur avec le même antigène." },
        ],
      },
      {
        id: "genetique",
        title: "Le vivant, sa diversité et son évolution",
        lesson: [
          { title: "Phénotype et caractère", text: "Un caractère est un trait distinctif (ex : la couleur des yeux). Le phénotype est l'ensemble des caractères observables d'un individu." },
          { title: "Diversité spécifique et individuelle", text: "Un caractère spécifique est commun à toute l'espèce (ex : avoir deux bras). Un caractère individuel est propre à un individu (ex : la couleur des cheveux) : c'est lui qui rend chacun unique." },
          { title: "D'où vient cette diversité ?", diagram: "phenotype-environnement", text: "La génétique (l'ADN) détermine les caractères héréditaires. Mais l'environnement influence aussi le phénotype : le soleil fait bronzer une peau ou pousser une plante différemment, l'alimentation et le sport modifient la silhouette de vrais jumeaux. Le phénotype dépend donc à la fois de l'ADN et de l'environnement." },
          { title: "La transmission héréditaire", text: "Certains caractères sont héréditaires : ils se transmettent de génération en génération. C'est lors de la reproduction sexuée que les parents transmettent ces caractères à leurs descendants." },
          { title: "Étudier un arbre généalogique", diagram: "arbre-genealogique", text: "Un arbre généalogique permet de suivre la transmission d'un caractère sur plusieurs générations. Exemple : dans une famille étudiée, seuls les hommes sont hémophiles, ce qui montre un mode de transmission particulier." },
          { title: "Qu'est-ce qu'une espèce ?", text: "Une espèce est un ensemble d'individus qui se ressemblent et qui sont capables de se reproduire entre eux, leurs descendants pouvant aussi se reproduire entre eux : on dit qu'ils sont interféconds. Chez une même espèce, certains caractères sont spécifiques (communs à tous) et d'autres varient d'un individu à l'autre (variations individuelles)." },
          { title: "Où est l'information génétique ?", text: "L'information génétique responsable des caractères héréditaires se trouve dans le noyau des cellules. Elle est portée par une molécule : l'ADN. Un filament d'ADN mesure plusieurs centimètres de long pour 2 nanomètres de diamètre, et il a une forme de « double hélice ». Mis bout à bout, l'ADN d'une cellule humaine mesure environ 2 mètres." },
          { title: "ADN, filament et chromosome", text: "Comment faire rentrer de si longs filaments dans un si petit noyau ? L'ADN existe sous deux formes. Hors division, il est décondensé : c'est un filament d'ADN. Quand la cellule va se diviser, il est condensé, pelotonné en chromosomes (environ 5 µm de long)." },
          { title: "Le caryotype humain", text: "Dans l'espèce humaine, chaque noyau contient 23 paires de chromosomes, soit 46 chromosomes. Leur présentation ordonnée s'appelle le caryotype, caractéristique de l'espèce. La 23e paire désigne le sexe : XX chez la femme, XY chez l'homme. Le caryotype permet de repérer des anomalies comme la trisomie 21." },
          { title: "Gènes et allèles", text: "L'information génétique est écrite sur l'ADN sous forme de gènes : un gène est une portion d'ADN qui code pour un caractère. Un gène occupe la même position sur les 2 chromosomes d'une paire, donc il existe en deux exemplaires. Un gène peut avoir plusieurs versions : ce sont les allèles, responsables des variations individuelles." },
          { title: "Allèle dominant, allèle récessif", text: "Un allèle dominant s'exprime dès qu'il est présent, même en un seul exemplaire. Un allèle récessif ne s'exprime que s'il est présent en deux exemplaires (ou seul, comme sur le chromosome X d'un homme). Attention : l'exemple de la couleur des yeux vu en cours est volontairement simplifié." },
          { title: "Génotype, génome et phénotype", text: "Le génotype est l'ensemble des allèles des gènes d'un individu, c'est toute son information génétique. Le génome est l'ensemble de ses gènes. Le phénotype (l'ensemble de ses caractères) est déterminé par le génotype, mais l'environnement le modifie aussi. L'ADN est universel : tous les êtres vivants peuvent le décoder." },
          { title: "Analyser un document scientifique (1/2)", text: "D'abord, lis la consigne (expliquer, décrire, comparer, conclure ?) et repère les mots importants. Puis observe chaque document : son type (texte, graphique, tableau, schéma, photo), son sujet, ses données (titre, légende, échelles, unités, ce qui augmente ou diminue). S'il y a plusieurs documents, compare-les : disent-ils la même chose, se complètent-ils ?" },
          { title: "Analyser un document scientifique (2/2)", text: "Rédige en 3 temps. 1) Présentation : « Le document 1 est un graphique qui montre… ». 2) Observation : « J'observe que… », avec des valeurs brutes et leurs unités, des comparaisons et si possible un petit calcul (« multiplié par 6 »). 3) Conclusion : « On peut en conclure que… », en reprenant les éléments du document et en ajoutant tes connaissances." },
        ],
        quiz: [
          { q: "Le phénotype est :", choices: ["L'ADN d'un individu", "L'ensemble des caractères observables d'un individu", "Un type de maladie", "Une cellule"], a: 1 },
          { q: "Avoir deux bras est un caractère :", choices: ["Individuel", "Spécifique (commun à l'espèce)", "Héréditaire seulement", "Environnemental seulement"], a: 1 },
          { q: "La couleur des cheveux est un caractère :", choices: ["Spécifique", "Individuel", "Universel", "Aléatoire pur"], a: 1 },
          { q: "Le phénotype dépend :", choices: ["Seulement de l'ADN", "Seulement de l'environnement", "De l'ADN et de l'environnement", "Du hasard uniquement"], a: 2 },
          { q: "Les caractères héréditaires se transmettent lors de :", choices: ["La digestion", "La reproduction sexuée", "La respiration", "La croissance"], a: 1 },
          { q: "Dans l'arbre généalogique étudié, l'hémophilie touche :", choices: ["Seulement les femmes", "Seulement les hommes", "Les deux sexes également", "Personne"], a: 1 },
          { q: "Où se trouve l'information génétique dans la cellule ?", choices: ["Dans la membrane", "Dans le noyau", "Dans le cytoplasme", "Dans la paroi"], a: 1 },
          { q: "Quelle molécule est le support de l'information génétique ?", choices: ["La protéine", "Le sucre", "L'ADN", "La graisse"], a: 2 },
          { q: "Quand l'ADN est-il condensé en chromosomes ?", choices: ["Quand la cellule va se diviser", "Quand la cellule ne fait rien", "Seulement la nuit", "Jamais"], a: 0 },
          { q: "En dehors des divisions, l'ADN se présente sous forme de :", choices: ["Chromosomes très condensés", "Filaments décondensés", "Cristaux", "Gouttelettes"], a: 1 },
          { q: "Combien de chromosomes y a-t-il dans chaque noyau de cellule humaine ?", choices: ["23", "44", "46", "92"], a: 2 },
          { q: "Quels sont les chromosomes sexuels d'un homme ?", choices: ["XX", "XY", "YY", "X seulement"], a: 1 },
          { q: "Le caryotype est :", choices: ["Une maladie génétique", "La présentation ordonnée de l'ensemble des chromosomes d'une cellule", "Un type d'allèle", "Un gène dominant"], a: 1 },
          { q: "Un gène est :", choices: ["Une cellule entière", "Un noyau", "Une portion d'ADN qui code pour un caractère", "Un caractère visible"], a: 2 },
          { q: "Les différentes versions d'un même gène s'appellent :", choices: ["Les chromosomes", "Les phénotypes", "Les caryotypes", "Les allèles"], a: 3 },
          { q: "Un allèle dominant s'exprime :", choices: ["Seulement s'il est en deux exemplaires", "Dès qu'il est présent, même en un seul exemplaire", "Jamais", "Seulement chez les hommes"], a: 1 },
          { q: "Un allèle récessif s'exprime :", choices: ["Toujours", "Seulement s'il est en deux exemplaires (ou seul)", "Seulement hors division", "Seulement chez les femmes"], a: 1 },
          { q: "Le génotype d'un individu est :", choices: ["L'ensemble de ses caractères visibles", "L'ensemble des allèles de ses gènes", "Son nombre de cellules", "Son environnement"], a: 1 },
          { q: "Deux individus sont de la même espèce s'ils :", choices: ["Vivent au même endroit", "Ont la même taille", "Se ressemblent et sont interféconds", "Ont le même âge"], a: 2 },
          { q: "Le bronzage d'une peau est un caractère :", choices: ["Héréditaire, transmis aux enfants", "Modifié par l'environnement, non transmis", "Spécifique à l'espèce", "Porté par le chromosome Y"], a: 1 },
          { q: "Quelle anomalie chromosomique le caryotype permet-il de repérer ?", choices: ["La grippe", "Le rhume", "La trisomie 21", "Le bronzage"], a: 2 },
          { q: "Pourquoi dit-on que l'ADN est universel ?", choices: ["Il est identique chez tous les individus", "Il peut être décodé par tous les êtres vivants", "Il n'existe que chez l'humain", "Il ne change jamais"], a: 1 },
          { q: "Dans la réponse à une question sur un document, la conclusion commence plutôt par :", choices: ["« Je ne sais pas »", "« J'observe que… »", "« On peut en conclure que… »", "« Le document 1 est… »"], a: 2 },
          { q: "Quand un document contient des valeurs, il faut :", choices: ["Les ignorer", "Les citer avec leurs unités et les comparer", "Seulement les recopier sans les commenter", "Les arrondir à zéro"], a: 1 },
        ],
        flashcards: [
          { term: "Phénotype", def: "Ensemble des caractères observables (visibles) d'un individu." },
          { term: "Caractère spécifique", def: "Caractère commun à tous les individus de l'espèce (ex : avoir deux bras)." },
          { term: "Caractère individuel", def: "Caractère propre à un individu (ex : la couleur des cheveux)." },
          { term: "Caractère héréditaire", def: "Caractère transmis de génération en génération lors de la reproduction." },
          { term: "Influence de l'environnement", def: "Facteur (soleil, alimentation...) qui influence le phénotype, en plus de l'ADN." },
          { term: "Arbre généalogique", def: "Schéma représentant les liens de parenté entre individus sur plusieurs générations." },
          { term: "Espèce", def: "Ensemble d'individus qui se ressemblent et sont interféconds (leurs descendants peuvent aussi se reproduire entre eux)." },
          { term: "ADN", def: "Molécule présente dans le noyau des cellules, support de toute l'information génétique." },
          { term: "Filament d'ADN", def: "Forme décondensée de l'ADN, présente dans les noyaux des cellules hors division." },
          { term: "Chromosome", def: "Molécule d'ADN très condensée, présente dans les noyaux des cellules en division." },
          { term: "Caryotype", def: "Présentation ordonnée de tous les chromosomes d'une cellule, caractéristique de l'espèce (23 paires chez l'humain)." },
          { term: "Gène", def: "Portion d'ADN qui code pour un caractère donné." },
          { term: "Allèle", def: "Chacune des différentes versions d'un gène." },
          { term: "Allèle dominant", def: "Allèle qui s'exprime dès qu'il est présent, même en un seul exemplaire." },
          { term: "Allèle récessif", def: "Allèle qui ne s'exprime que s'il est présent en deux exemplaires (ou seul)." },
          { term: "Génotype", def: "Ensemble des allèles des gènes d'un individu : toute son information génétique." },
          { term: "Génome", def: "Ensemble des gènes d'un individu (ou d'une espèce)." },
        ],
        freetext: [
          { q: "Dans quelle partie de la cellule se trouve l'information génétique ?", answers: ["noyau", "le noyau"] },
          { q: "Quelle molécule est le support de l'information génétique ? (donne son sigle)", answers: ["adn"], exact: true },
          { q: "Combien de chromosomes y a-t-il dans chaque noyau de cellule humaine ?", numeric: true, answer: 46 },
          { q: "Combien de paires de chromosomes y a-t-il dans l'espèce humaine ?", numeric: true, answer: 23 },
          { q: "Quels sont les chromosomes sexuels d'un homme ?", answers: ["xy"], exact: true },
          { q: "Quels sont les chromosomes sexuels d'une femme ?", answers: ["xx"], exact: true },
          { q: "Comment s'appelle la présentation ordonnée de tous les chromosomes d'une cellule ?", answers: ["caryotype", "le caryotype"] },
          { q: "Comment appelle-t-on les différentes versions d'un même gène ?", answers: ["alleles", "allele", "les alleles"] },
          { q: "Comment s'appelle l'ensemble des allèles des gènes d'un individu ?", answers: ["genotype", "le genotype"] },
          { q: "Comment s'appelle l'ensemble des caractères d'un individu ?", answers: ["phenotype", "le phenotype"] },
          { q: "Sous quelle forme est l'ADN dans une cellule qui va se diviser ?", answers: ["chromosome", "chromosomes"] },
          { q: "Sous quelle forme est l'ADN dans une cellule qui ne se divise pas ?", answers: ["filament", "filaments", "filament d adn"] },
          { q: "Quelle anomalie chromosomique le caryotype peut-il mettre en évidence (3 chromosomes 21) ?", answers: ["trisomie 21", "la trisomie 21", "trisomie"] },
          { q: "Un caractère modifié par l'environnement (comme le bronzage) est-il transmis aux enfants ? (oui ou non)", answers: ["non"], exact: true },
          { q: "Comment s'appellent les caractères transmis de génération en génération ?", answers: ["hereditaires", "caracteres hereditaires", "heriditaires"] },
        ],
      },
      {
        id: "circuits",
        title: "Circuits électriques",
        lesson: [
          { title: "Série ou dérivation", text: "Dans un circuit en série, les composants se suivent sur une seule boucle. Dans un circuit en dérivation, ils sont sur des branches séparées." },
          { title: "L'intensité", text: "L'intensité (I, en ampères) mesure le débit de courant. En série elle est la même partout ; en dérivation elle se répartit entre les branches." },
          { title: "La tension", text: "La tension (U, en volts) se mesure aux bornes d'un composant. En série elle se répartit ; en dérivation elle est la même sur chaque branche." },
          { title: "La loi d'Ohm", text: "U = R x I. Elle relie la tension, la résistance (en ohms) et l'intensité dans un circuit." },
        ],
        quiz: [
          { q: "L'intensité se mesure en :", choices: ["Volts", "Ampères", "Ohms", "Watts"], a: 1 },
          { q: "Dans un circuit en série, l'intensité :", choices: ["Se répartit", "Est la même partout", "Est nulle", "Double à chaque composant"], a: 1 },
          { q: "La loi d'Ohm s'écrit :", choices: ["U = R x I", "I = U + R", "R = U + I", "U = I / R"], a: 0 },
          { q: "En dérivation, la tension aux bornes de chaque branche est :", choices: ["Différente", "La même", "Nulle", "Doublée"], a: 1 },
          { q: "La résistance se mesure en :", choices: ["Volts", "Ampères", "Ohms", "Watts"], a: 2 },
        ],
        flashcards: [
          { term: "Intensité", def: "Débit du courant électrique, mesuré en ampères (A)." },
          { term: "Tension", def: "Mesurée aux bornes d'un composant, en volts (V)." },
          { term: "Résistance", def: "S'oppose au passage du courant, mesurée en ohms (Ω)." },
          { term: "Circuit série", def: "Composants placés les uns après les autres sur une seule boucle." },
          { term: "Circuit dérivation", def: "Composants placés sur des branches séparées." },
          { term: "Loi d'Ohm", def: "U = R x I, relation entre tension, résistance et intensité." },
        ],
      },
    ],
  },
  {
    id: "histoire-geo",
    name: "Histoire-Géo-EMC",
    icon: Landmark,
    color: "#854F0B",
    bg: "#FAEEDA",
    chapters: [
      {
        id: "premiere-guerre",
        title: "La Première Guerre mondiale",
        lesson: [
          { title: "Le déclenchement", text: "L'attentat de Sarajevo (28 juin 1914) déclenche la guerre en août 1914. Deux camps s'affrontent : la Triple-Entente (France, Royaume-Uni, Russie, rejoints par les États-Unis en 1917) contre les Empires centraux (Allemagne, Autriche-Hongrie, Empire ottoman)." },
          { title: "Deux phases de guerre", text: "En 1914, c'est la guerre de mouvement : les armées se déplacent. Dès fin 1914 et jusqu'au début 1918, la guerre s'enlise dans les tranchées : c'est la guerre de position." },
          { title: "Chronologie clé", diagram: "timeline-ww1", text: "1915-16 : génocide arménien. 1916 : Verdun et la Somme. 1917 : révolutions russes (retrait) et entrée en guerre des États-Unis. 11 nov. 1918 : armistice. Juin 1919 : traité de Versailles." },
          { title: "Une guerre totale", diagram: "front-arriere", text: "Le conflit mobilise militaires ET civils : à l'arrière, les femmes remplacent les hommes dans les usines et l'agriculture pour soutenir l'effort de guerre." },
          { title: "Fin et bilan", text: "Attention : l'armistice (11 novembre 1918) arrête les combats, mais ce n'est pas la paix — le traité de Versailles (juin 1919) seulement règle officiellement le conflit. Bilan : environ 10 millions de morts militaires et des millions de blessés, dont les \"gueules cassées\"." },
        ],
        quiz: [
          { q: "L'attentat qui déclenche la guerre a lieu à :", choices: ["Sarajevo", "Vienne", "Berlin", "Paris"], a: 0 },
          { q: "La guerre de mouvement a surtout lieu en :", choices: ["1914", "1916", "1917", "1918"], a: 0 },
          { q: "Les États-Unis entrent en guerre en :", choices: ["1914", "1916", "1917", "1918"], a: 2 },
          { q: "\"Poilu\" est le surnom :", choices: ["Des soldats allemands", "Des soldats français", "Des civils", "Des grands électeurs"], a: 1 },
          { q: "Le traité de paix (Versailles) est signé en :", choices: ["Novembre 1918", "Juin 1919", "1914", "1916"], a: 1 },
          { q: "\"Guerre totale\" signifie que :", choices: ["Seuls les soldats sont concernés", "Toute la société est mobilisée", "La guerre dure un jour", "Il n'y a pas d'armes"], a: 1 },
        ],
        flashcards: [
          { term: "Guerre de mouvement", def: "Phase de 1914 où les armées se déplacent rapidement." },
          { term: "Guerre de position", def: "Armées enterrées dans des tranchées, face à face (fin 1914-1918)." },
          { term: "Guerre totale", def: "Mobilisation de toutes les ressources humaines, économiques et morales." },
          { term: "Poilu", def: "Surnom donné aux soldats français." },
          { term: "Arrière", def: "Population hors zone de combat qui participe à l'effort de guerre." },
          { term: "Armistice", def: "Accord qui arrête les combats (11 nov. 1918) — ce n'est pas encore la paix." },
        ],
        freetext: [
          { q: "En quelle année a eu lieu l'attentat de Sarajevo ?", numeric: true, answer: 1914 },
          { q: "En quelle année les États-Unis entrent-ils en guerre ?", numeric: true, answer: 1917 },
          { q: "Quel est le surnom des soldats français ?", answers: ["poilu", "poilus"] },
          { q: "Quel traité de paix est signé en juin 1919 ?", answers: ["traite de versailles", "versailles"] },
        ],
      },
      {
        id: "violences-de-guerre",
        title: "Violences de masse et sortie de guerre",
        lesson: [
          { title: "Les violences au front", text: "Les soldats subissent mutilations et blessures graves au visage (les \"gueules cassées\"). Environ 10 millions de soldats meurent et 6 millions rentrent gravement mutilés ; certains participent à des mutineries." },
          { title: "Les violences à l'arrière", text: "Les civils sont aussi touchés : bombardements, réquisitions, pillages en zone occupée. En Allemagne, la population souffre des restrictions dues au blocus." },
          { title: "Le génocide arménien (1915-1916)", text: "Accusant la minorité arménienne de trahison, l'Empire ottoman organise l'arrestation, la déportation et le massacre des Arméniens : environ 1 million de victimes. C'est un génocide." },
          { title: "Le traité de Versailles (1919)", text: "L'Allemagne, jugée responsable de la guerre, perd l'Alsace-Lorraine, voit son armée réduite (zone démilitarisée en Rhénanie) et doit payer des réparations financières aux vainqueurs." },
        ],
        quiz: [
          { q: "Les soldats mutilés au visage sont surnommés :", choices: ["Les poilus", "Les gueules cassées", "Les munitionnettes", "Les grands électeurs"], a: 1 },
          { q: "Le génocide arménien a fait environ :", choices: ["100 000 victimes", "500 000 victimes", "1 million de victimes", "5 millions de victimes"], a: 2 },
          { q: "Le traité de Versailles fait perdre à l'Allemagne :", choices: ["L'Alsace et la Lorraine", "La Bavière", "Berlin", "Toute la Rhénanie"], a: 0 },
          { q: "Les \"munitionnettes\" désignent :", choices: ["Des soldats au front", "Des femmes travaillant dans les usines d'armement", "Des espions", "Des infirmières militaires"], a: 1 },
          { q: "La zone démilitarisée imposée à l'Allemagne se situe :", choices: ["En Rhénanie", "En Bavière", "À Berlin", "En Autriche"], a: 0 },
        ],
        flashcards: [
          { term: "Gueules cassées", def: "Soldats mutilés au visage pendant la guerre." },
          { term: "Génocide arménien", def: "Extermination d'environ 1 million d'Arméniens par l'Empire ottoman (1915-1916)." },
          { term: "Guerre totale", def: "Guerre qui mobilise toute la société : soldats, civils, économie, propagande." },
          { term: "Munitionnettes", def: "Femmes qui remplacent les hommes dans les usines d'armement." },
          { term: "Réparations", def: "Sommes versées par l'Allemagne aux vainqueurs après le traité de Versailles." },
          { term: "Zone démilitarisée", def: "Région (Rhénanie) où toute activité militaire est interdite." },
        ],
      },
      {
        id: "aires-urbaines",
        title: "Les aires urbaines en France",
        lesson: [
          { title: "Une France de plus en plus urbaine", text: "La France compte 68 millions d'habitants. Depuis 50 ans, la part des citadins a fortement augmenté pour représenter aujourd'hui près des 3/4 de la population." },
          { title: "Qu'est-ce qu'une aire urbaine ?", text: "Une aire urbaine est un espace formé d'un pôle urbain (ville-centre + banlieue) et d'une couronne périurbaine : les communes alentours dont au moins 40% de la population active travaille dans le pôle." },
          { title: "La structure d'une aire urbaine", diagram: "aire-urbaine", text: "On la représente souvent en cercles concentriques : le centre-ville (bâtiments denses, équipements culturels), la banlieue qui l'entoure, puis la couronne périurbaine, plus rurale." },
          { title: "Exemple : Montpellier", text: "Le centre-ville concentre les équipements culturels et historiques (Opéra, Place de la Comédie), typique d'un pôle urbain autour duquel s'organisent banlieue et couronne périurbaine." },
        ],
        quiz: [
          { q: "Une aire urbaine est composée d'un pôle urbain et :", choices: ["D'une capitale", "D'une couronne périurbaine", "D'un désert", "D'un port"], a: 1 },
          { q: "Pour qu'une commune appartienne à la couronne périurbaine, il faut qu'au moins :", choices: ["10%", "40%", "90%", "100%"], a: 1 },
          { q: "Aujourd'hui, la part des citadins en France représente environ :", choices: ["1/4", "1/2", "3/4", "100%"], a: 2 },
          { q: "Le pôle urbain regroupe :", choices: ["Ville-centre et banlieue", "Seulement la campagne", "Seulement les usines", "Les grands électeurs"], a: 0 },
          { q: "La population française est d'environ :", choices: ["20 millions", "68 millions", "150 millions", "500 millions"], a: 1 },
        ],
        flashcards: [
          { term: "Aire urbaine", def: "Pôle urbain + couronne périurbaine, dont au moins 40% travaillent dans le pôle." },
          { term: "Pôle urbain", def: "Ville-centre et sa banlieue (= agglomération)." },
          { term: "Couronne périurbaine", def: "Communes rurales attirées par le pôle urbain, en périphérie." },
          { term: "Agglomération", def: "Ensemble formé par la ville-centre et sa banlieue." },
          { term: "Mobilités", def: "Déplacements quotidiens pour le travail, les achats, les loisirs." },
          { term: "Ville-centre", def: "Cœur historique de l'aire urbaine (ex : Place de la Comédie à Montpellier)." },
        ],
      },
      {
        id: "revolution-russe-totalitarismes",
        title: "La révolution russe et les régimes totalitaires",
        lesson: [
          { title: "Les bolchéviques de Lénine", text: "Après l'abdication du tsar, le parti bolchévique, fondé par Lénine, est favorable à une révolution communiste : une prise de pouvoir par la force." },
          { title: "La révolution d'octobre 1917", diagram: "timeline-russie", text: "Lénine prépare un coup d'État pour prendre le pouvoir au nom du peuple. En octobre 1917, ses thèses sont appliquées : paix immédiate avec l'Allemagne (traité de Brest-Litovsk) et terres retirées aux grands propriétaires aristocrates pour être données aux paysans." },
          { title: "Lénine et la dictature", text: "À la veille d'octobre 1917, la Russie est encore en guerre contre l'Allemagne et la misère reste très grande dans le pays. Lénine établit ensuite une dictature." },
          { title: "Staline (1924-1953)", text: "Staline met en place son régime après celui de Lénine : collectivisation des terres et Grande Terreur. Dans les années 30, le régime soviétique est marqué par l'internationalisme et le stalinisme." },
          { title: "Les régimes totalitaires", diagram: "totalitarisme", text: "Dans les années 30 (Russie, Allemagne), un régime totalitaire est un régime où l'État cherche à imposer une idéologie, à embrigader la population et à obtenir une soumission totale, par la terreur et la propagande." },
        ],
        quiz: [
          { q: "Le parti bolchévique a été fondé par :", choices: ["Staline", "Lénine", "Hitler", "Le tsar"], a: 1 },
          { q: "La révolution russe d'octobre a lieu en :", choices: ["1905", "1914", "1917", "1924"], a: 2 },
          { q: "Le traité de Brest-Litovsk met fin à la guerre contre :", choices: ["La France", "L'Allemagne", "Le Japon", "L'Italie"], a: 1 },
          { q: "Après la révolution, la terre est redistribuée :", choices: ["Aux aristocrates", "Aux paysans", "À l'armée", "Au tsar"], a: 1 },
          { q: "Staline dirige l'URSS de :", choices: ["1917 à 1924", "1924 à 1953", "1933 à 1945", "1953 à 1989"], a: 1 },
          { q: "Un régime totalitaire cherche à obtenir :", choices: ["La liberté d'expression", "La soumission totale de la société", "Des élections libres", "La séparation des pouvoirs"], a: 1 },
        ],
        flashcards: [
          { term: "Parti bolchévique", def: "Parti fondé par Lénine, favorable à une révolution communiste par la force." },
          { term: "Traité de Brest-Litovsk", def: "Traité qui décrète la paix avec l'Allemagne après la révolution d'octobre 1917." },
          { term: "Collectivisation", def: "Regroupement forcé des terres et des paysans dans des fermes collectives sous Staline." },
          { term: "Grande Terreur", def: "Vague de répression massive menée par le régime de Staline." },
          { term: "Régime totalitaire", def: "Régime où l'État impose une idéologie et exige une soumission totale par la terreur et la propagande." },
          { term: "Embrigadement", def: "Fait d'enrôler la population dans les organisations du régime." },
        ],
        freetext: [
          { q: "En quelle année a eu lieu la révolution russe d'octobre ?", numeric: true, answer: 1917 },
          { q: "Quel est le nom du parti fondé par Lénine ?", answers: ["bolchevique", "parti bolchevique", "bolchevik"] },
          { q: "Quel traité met fin à la guerre entre la Russie et l'Allemagne ?", answers: ["brest litovsk", "traite de brest litovsk"] },
          { q: "Quel dirigeant soviétique prend le pouvoir après Lénine (1924-1953) ?", answers: ["staline"] },
        ],
      },
      {
        id: "regime-stalinien",
        title: "Le régime stalinien",
        lesson: [
          { title: "Une économie étatisée", diagram: "timeline-stalinisme", text: "Collectivisation : décidée par Staline, elle abolit la propriété privée des terres au profit de fermes collectives, les kolkhozes. Planification : l'État contrôle l'économie, lance de grands travaux et fixe des objectifs dans des plans quinquennaux." },
          { title: "Le culte de la personnalité", text: "La propagande présente Staline comme le « petit père des peuples ». Les moyens d'information et l'art sont au service de l'État pour obtenir l'adhésion de la population (contrôle de l'écrit et du cinéma)." },
          { title: "Koulaks et dékoulakisation", text: "Un koulak est un paysan aisé opposé à la collectivisation. Ceux qui refusent de donner leurs terres subissent une rude répression : déportation ou liquidation, appelée la dékoulakisation." },
          { title: "Les effets du régime", diagram: "stalinisme", text: "Collectivisation et planification entraînent des pénuries considérables, qui mènent jusqu'à de graves famines. C'est un régime totalitaire : terreur et propagande." },
        ],
        quiz: [
          { q: "Les kolkhozes sont :", choices: ["Des usines d'armement", "Des fermes collectives", "Des prisons", "Des partis politiques"], a: 1 },
          { q: "La planification repose sur :", choices: ["Des plans quinquennaux", "Le libre marché", "Des élections locales", "L'aide étrangère"], a: 0 },
          { q: "La propagande présente Staline comme :", choices: ["Le petit père des peuples", "Le roi des paysans", "Le premier citoyen", "Le sauveur de la patrie"], a: 0 },
          { q: "Un koulak est :", choices: ["Un ouvrier d'usine", "Un paysan aisé opposé à la collectivisation", "Un soldat de l'Armée rouge", "Un opposant en exil"], a: 1 },
          { q: "La répression des koulaks s'appelle :", choices: ["La planification", "La dékoulakisation", "La propagande", "La nationalisation"], a: 1 },
          { q: "Collectivisation et planification entraînent :", choices: ["Une abondance de biens", "Des pénuries et des famines", "Une baisse des impôts", "La fin de la propagande"], a: 1 },
        ],
        flashcards: [
          { term: "Collectivisation", def: "Abolition de la propriété privée des terres, mises en commun dans les kolkhozes." },
          { term: "Kolkhoze", def: "Ferme collective soviétique." },
          { term: "Planification", def: "L'État fixe les objectifs de l'économie dans des plans quinquennaux." },
          { term: "Culte de la personnalité", def: "Propagande qui présente Staline comme le « petit père des peuples »." },
          { term: "Koulak", def: "Paysan aisé opposé à la collectivisation." },
          { term: "Dékoulakisation", def: "Rude répression (déportation, liquidation) des koulaks qui résistent." },
        ],
        freetext: [
          { q: "Comment appelle-t-on les fermes collectives soviétiques ?", answers: ["kolkhoze", "kolkhozes", "kolkhoz"] },
          { q: "Comment s'appelle un paysan aisé opposé à la collectivisation ?", answers: ["koulak", "koulaks"] },
          { q: "Quel surnom la propagande donne-t-elle à Staline ? (petit père des ...)", answers: ["petit pere des peuples", "le petit pere des peuples"] },
          { q: "Comment s'appelle la répression des koulaks ?", answers: ["dekoulakisation", "la dekoulakisation"] },
          { q: "Les plans de l'économie soviétique durent combien d'années ?", numeric: true, answer: 5 },
        ],
      },
      {
        id: "emc-opinion-medias",
        title: "EMC : opinion publique, sondages et médias",
        lesson: [
          { title: "L'opinion publique", text: "L'opinion publique est l'ensemble des opinions présentes dans la société sur une question. Elle est plurielle, changeante et influencée par les médias." },
          { title: "Le sondage", diagram: "sondage", text: "Un sondage est une enquête auprès d'un échantillon représentatif, réalisée par un institut pour un commanditaire (média, parti...). Il estime l'opinion à un moment précis. Ce n'est pas une vérité certaine : le résultat dépend du moment, de l'échantillon (sa taille...) et de la formulation des questions. La façon de poser une question ou de présenter les résultats peut orienter les réponses ou leur interprétation." },
          { title: "Les médias et leurs rôles", text: "Un média est un moyen de diffuser des informations à un large public (presse, radio, télévision, Internet et réseaux sociaux). Ils rendent visibles les opinions dans le débat public (ex : débat présidentiel), garantissent le pluralisme des opinions politiques (l'ARCOM contrôle le temps de parole) et orientent l'attention de l'opinion : selon les médias, on ne parle pas des mêmes informations." },
          { title: "Médias et lignes éditoriales", text: "Les médias influencent la perception d'un même événement (titres, images, angle choisi). Leurs lignes éditoriales diffèrent, donc ils ne sont pas totalement neutres : Libération est un quotidien national classé à gauche, Le Figaro un quotidien national classé à droite." },
          { title: "Construire son opinion", text: "Pour se forger une opinion : confronter plusieurs médias et points de vue, identifier leur ligne éditoriale et garder un esprit critique." },
        ],
        quiz: [
          { q: "L'opinion publique est :", choices: ["Une opinion unique et stable", "L'ensemble des opinions présentes dans la société sur une question", "Le résultat d'un vote", "L'avis du gouvernement"], a: 1 },
          { q: "Un sondage interroge :", choices: ["Toute la population", "Un échantillon représentatif", "Uniquement des experts", "Les journalistes"], a: 1 },
          { q: "Un sondage est-il une vérité certaine ?", choices: ["Oui, toujours", "Non : il dépend du moment, de l'échantillon et de la formulation des questions", "Oui, s'il est publié dans un journal", "Non, car il est toujours truqué"], a: 1 },
          { q: "Qui contrôle le temps de parole des courants politiques dans les médias ?", choices: ["Le Parlement", "L'ARCOM", "Les instituts de sondage", "Le Conseil constitutionnel"], a: 1 },
          { q: "La ligne éditoriale d'un média, c'est :", choices: ["L'orientation générale de son traitement de l'information", "Son nombre d'abonnés", "Son prix", "Son logo"], a: 0 },
          { q: "Le Figaro est un quotidien national classé :", choices: ["À gauche", "À droite", "Au centre exact", "Nulle part, il est neutre"], a: 1 },
          { q: "Pour construire son opinion, il faut :", choices: ["Se fier à un seul média", "Confronter plusieurs médias et garder un esprit critique", "Suivre uniquement les sondages", "Éviter tous les médias"], a: 1 },
        ],
        flashcards: [
          { term: "Opinion publique", def: "Ensemble des opinions présentes dans la société sur une question : plurielle, changeante, influencée par les médias." },
          { term: "Sondage", def: "Enquête auprès d'un échantillon représentatif pour estimer l'opinion à un moment précis." },
          { term: "Échantillon représentatif", def: "Groupe de personnes interrogées, censé refléter la population." },
          { term: "Média", def: "Moyen de diffuser des informations à un large public (presse, radio, télévision, Internet, réseaux sociaux)." },
          { term: "ARCOM", def: "Autorité qui contrôle le temps de parole des courants politiques dans les médias (pluralisme)." },
          { term: "Ligne éditoriale", def: "Orientation d'un média dans le traitement de l'information : les médias ne sont donc pas totalement neutres." },
        ],
        freetext: [
          { q: "Comment s'appelle l'autorité qui contrôle le temps de parole politique dans les médias ?", answers: ["arcom", "l arcom"] },
          { q: "Comment s'appelle l'orientation propre à un média, qui fait qu'il n'est pas totalement neutre ?", answers: ["ligne editoriale", "la ligne editoriale"] },
          { q: "Quel quotidien national est classé à gauche : Libération ou Le Figaro ?", answers: ["liberation"] },
          { q: "Un sondage interroge un échantillon ... (un seul mot)", answers: ["representatif"] },
          { q: "L'opinion publique est ..., changeante et influencée par les médias. Complète (un mot).", answers: ["plurielle"] },
        ],
      },
      {
        id: "emc-alerte-reseaux",
        title: "EMC : lanceurs d'alerte et réseaux sociaux",
        lesson: [
          { title: "Le lanceur d'alerte", text: "C'est un citoyen qui révèle des informations d'intérêt général. Ce ne peut être qu'une personne physique (ni une entreprise, ni une association). Il révèle une information sur un crime, un délit, une menace ou un préjudice pour l'intérêt général, afin de le protéger. Condition : agir sans contrepartie financière et de bonne foi." },
          { title: "Du signalement à l'opinion", diagram: "parcours-alerte", text: "L'alerte passe d'abord par un signalement interne ou externe. Si elle n'est pas traitée, elle peut être rendue publique par les médias ou les réseaux sociaux." },
          { title: "Risques et protection", text: "Le lanceur d'alerte risque des pressions, des représailles, l'isolement, des risques juridiques et des coûts financiers. La loi protège son anonymat, interdit les représailles, prévoit une irresponsabilité juridique et protège aussi son entourage (soutien financier et psychologique)." },
          { title: "Exemple : Irène Frachon et le Mediator", diagram: "timeline-mediator", text: "Irène Frachon mène des recherches sur les risques cardiaques et pulmonaires du Mediator en 2007, lance l'alerte en 2009, publie un livre en 2010. Le laboratoire Servier est condamné en 2023." },
          { title: "Les réseaux sociaux", text: "Un réseau social est une plateforme numérique qui permet de créer, partager et échanger des contenus avec d'autres utilisateurs : c'est un outil de diffusion et de mobilisation." },
          { title: "L'exemple du mouvement #MeToo", diagram: "metoo", text: "1. Un témoignage est publié (harcèlement ou violence sexuelle vécus). 2. Le hashtag #MeToo le relie à un mouvement plus large. 3. Partages et commentaires diffusent le message. 4. Les médias le reprennent et lui donnent plus de visibilité. 5. Citoyens et associations se mobilisent. 6. Responsables politiques, associations et institutions réagissent (nouvelles lois, mesures pour protéger les victimes)." },
        ],
        quiz: [
          { q: "Un lanceur d'alerte peut être :", choices: ["Une entreprise", "Une association", "Une personne physique", "Un parti politique"], a: 2 },
          { q: "Un lanceur d'alerte révèle une information qui concerne :", choices: ["Sa vie privée", "Un crime, un délit, une menace ou un préjudice pour l'intérêt général", "Un secret de famille", "Un résultat sportif"], a: 1 },
          { q: "Pour être lanceur d'alerte, il faut agir :", choices: ["Contre rémunération", "Sans contrepartie financière et de bonne foi", "Obligatoirement de façon anonyme", "Après un procès"], a: 1 },
          { q: "La loi protège le lanceur d'alerte en :", choices: ["Interdisant les représailles et en protégeant son anonymat", "Lui versant un salaire", "Supprimant son alerte", "Le nommant juge"], a: 0 },
          { q: "Irène Frachon a alerté sur les dangers de quel médicament ?", choices: ["Le Doliprane", "Le Mediator", "Le Vioxx", "L'aspirine"], a: 1 },
          { q: "Un réseau social est :", choices: ["Un journal papier", "Une plateforme numérique pour créer, partager et échanger des contenus", "Une chaîne de télévision", "Un institut de sondage"], a: 1 },
          { q: "Dans le mouvement #MeToo, après les partages et commentaires, vient :", choices: ["La reprise par les médias", "Le vote de nouvelles lois", "Le premier témoignage", "La condamnation de Servier"], a: 0 },
        ],
        flashcards: [
          { term: "Lanceur d'alerte", def: "Personne physique qui révèle une information d'intérêt général (crime, délit, menace ou préjudice)." },
          { term: "Conditions du lanceur d'alerte", def: "Agir sans contrepartie financière et de bonne foi." },
          { term: "Protection du lanceur d'alerte", def: "Anonymat protégé, représailles interdites, irresponsabilité juridique, entourage protégé." },
          { term: "Irène Frachon", def: "Lanceuse d'alerte du Mediator : recherches en 2007, alerte en 2009, livre en 2010." },
          { term: "Réseau social", def: "Plateforme numérique pour créer, partager et échanger des contenus avec d'autres utilisateurs." },
          { term: "#MeToo", def: "Mouvement né de témoignages relayés par un hashtag, repris par les médias, suivi de réactions politiques." },
        ],
        freetext: [
          { q: "En quelle année Irène Frachon a-t-elle lancé l'alerte sur le Mediator ?", numeric: true, answer: 2009 },
          { q: "Quel laboratoire a été condamné en 2023 dans l'affaire du Mediator ?", answers: ["servier"] },
          { q: "Un lanceur d'alerte est une personne ... (physique ou morale ?)", answers: ["physique", "personne physique"] },
          { q: "Quel hashtag a relié des témoignages de harcèlement et de violences sexuelles à un mouvement plus large ?", answers: ["metoo", "me too"] },
          { q: "Un lanceur d'alerte agit sans contrepartie ... et de bonne foi. Complète (un mot).", answers: ["financiere"] },
        ],
      },
      {
        id: "ve-republique",
        title: "La Ve République",
        lesson: [
          { title: "Une nouvelle Constitution", text: "En 1958, la Ve République est fondée avec une nouvelle Constitution, portée par le général de Gaulle, qui renforce le pouvoir du président." },
          { title: "Les institutions", text: "Le pouvoir exécutif est partagé entre le président de la République et le Premier ministre. Le pouvoir législatif appartient au Parlement (Assemblée nationale + Sénat)." },
          { title: "La séparation des pouvoirs", text: "Le pouvoir exécutif applique les lois, le pouvoir législatif les vote, le pouvoir judiciaire les fait respecter. Ils sont séparés pour éviter les abus." },
          { title: "Le suffrage universel", text: "Depuis 1962, le président de la République est élu au suffrage universel direct par tous les citoyens majeurs." },
        ],
        quiz: [
          { q: "La Ve République est fondée en :", choices: ["1946", "1958", "1962", "1981"], a: 1 },
          { q: "Le pouvoir législatif appartient :", choices: ["Au président seul", "Au Parlement", "Aux tribunaux", "Au maire"], a: 1 },
          { q: "Depuis 1962, le président est élu :", choices: ["Par les députés", "Par le Sénat", "Au suffrage universel direct", "Par tirage au sort"], a: 2 },
          { q: "Le Parlement est composé de :", choices: ["L'Assemblée nationale et le Sénat", "Le président et le Premier ministre", "Les maires de France", "Le Conseil constitutionnel seul"], a: 0 },
          { q: "La séparation des pouvoirs vise à :", choices: ["Concentrer le pouvoir", "Éviter les abus de pouvoir", "Supprimer les élections", "Réduire le nombre de lois"], a: 1 },
        ],
        flashcards: [
          { term: "Constitution", def: "Texte fondamental qui organise les pouvoirs d'un État." },
          { term: "Président de la République", def: "Chef de l'État, élu au suffrage universel direct depuis 1962." },
          { term: "Assemblée nationale", def: "Chambre du Parlement composée de députés élus." },
          { term: "Sénat", def: "Chambre du Parlement composée de sénateurs." },
          { term: "Séparation des pouvoirs", def: "Principe qui distingue exécutif, législatif et judiciaire." },
          { term: "Suffrage universel", def: "Droit de vote accordé à tous les citoyens majeurs." },
        ],
      },
    ],
  },
];

const MODES = [
  { id: "lesson", label: "Leçon", icon: Layers, desc: "Les points clés en quelques cartes" },
  { id: "quiz", label: "Quiz", icon: Sparkles, desc: "QCM chronométré, 3 vies" },
  { id: "flashcards", label: "Flashcards", icon: RotateCcw, desc: "Retiens les définitions" },
  { id: "minigame", label: "Mini-jeu", icon: Brain, desc: "Jeu de paires contre la montre" },
  { id: "freetext", label: "Saisie libre", icon: Keyboard, desc: "Tape ta réponse, tolérance aux fautes" },
];

function normalizeText(s) {
  return s
    .toString()
    .replace(/π/g, "pi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}

function isCloseEnough(input, target) {
  const a = normalizeText(input), b = normalizeText(target);
  if (!a || !b) return false;
  if (a === b) return true;
  const tolerance = Math.max(a.length, b.length) <= 4 ? 1 : 2;
  return levenshtein(a, b) <= tolerance;
}

function checkFreeTextAnswer(input, q) {
  if (q.numeric) {
    const val = parseFloat(input.replace(",", ".").trim());
    if (isNaN(val)) return false;
    const target = parseFloat(q.answer);
    return Math.abs(val - target) <= (q.tolerance ?? 0.01);
  }
  const answers = q.answers || (q.answer !== undefined ? [q.answer] : []);
  if (q.exact) return answers.some((ans) => normalizeText(input) === normalizeText(ans));
  return answers.some((ans) => isCloseEnough(input, ans));
}

// ---------- Moteur d'expressions algébriques (saisie libre de calcul littéral) ----------
const POLY = {
  add: (a, b) => {
    const r = Array(Math.max(a.length, b.length)).fill(0);
    a.forEach((v, i) => { r[i] += v; });
    b.forEach((v, i) => { r[i] += v; });
    return r;
  },
  neg: (a) => a.map((v) => -v),
  mul: (a, b) => {
    const r = Array(a.length + b.length - 1).fill(0);
    a.forEach((v, i) => b.forEach((w, j) => { r[i + j] += v * w; }));
    return r;
  },
};

function polyTrim(a) {
  const r = [...a];
  while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-9) r.pop();
  return r;
}

function polyEq(a, b) {
  const x = polyTrim(a), y = polyTrim(b);
  return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) < 1e-9);
}

function polyPow(a, n) {
  let r = [1];
  for (let i = 0; i < n; i++) r = POLY.mul(r, a);
  return r;
}

function polyOf(n) {
  switch (n.t) {
    case "num": return [n.v];
    case "x": return [0, 1];
    case "neg": return POLY.neg(polyOf(n.e));
    case "add": return n.a.map(polyOf).reduce((p, q) => POLY.add(p, q));
    case "mul": return n.f.map(polyOf).reduce((p, q) => POLY.mul(p, q));
    case "pow": return polyPow(polyOf(n.b), n.n);
    default: throw new Error("node");
  }
}

// Lit une expression en x ("6x² + 4x + 1", "3(x+2)", "-2x^2 - x", "x2"...) -> { node, poly } ou null
function parseMath(src) {
  try {
    const s = String(src)
      .replace(/\*\*/g, "^")
      .replace(/²/g, "^2")
      .replace(/³/g, "^3")
      .replace(/x(\d+)/gi, "x^$1")
      .replace(/[−–—]/g, "-")
      .replace(/[×·]/g, "*")
      .replace(/,/g, ".")
      .replace(/\[/g, "(")
      .replace(/\]/g, ")")
      .replace(/\s+/g, "")
      .toLowerCase();
    const tokens = [];
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (/[\d.]/.test(c)) {
        let j = i;
        while (j < s.length && /[\d.]/.test(s[j])) j++;
        const v = parseFloat(s.slice(i, j));
        if (isNaN(v)) throw new Error("num");
        tokens.push({ t: "num", v });
        i = j;
      } else if (c === "x") { tokens.push({ t: "x" }); i++; }
      else if ("+-*^()".includes(c)) { tokens.push({ t: c }); i++; }
      else throw new Error("char");
    }
    let pos = 0;
    const peek = () => tokens[pos];
    function parseExpr() {
      const terms = [parseTerm()];
      while (peek() && (peek().t === "+" || peek().t === "-")) {
        const op = tokens[pos++].t;
        const tm = parseTerm();
        terms.push(op === "-" ? { t: "neg", e: tm } : tm);
      }
      return terms.length === 1 ? terms[0] : { t: "add", a: terms };
    }
    function parseTerm() {
      const f = [parseUnary()];
      while (peek()) {
        const t = peek().t;
        if (t === "*") { pos++; f.push(parseUnary()); }
        else if (t === "num" || t === "x" || t === "(") { f.push(parsePower()); }
        else break;
      }
      return f.length === 1 ? f[0] : { t: "mul", f };
    }
    function parseUnary() {
      if (peek() && peek().t === "-") { pos++; return { t: "neg", e: parseUnary() }; }
      if (peek() && peek().t === "+") { pos++; return parseUnary(); }
      return parsePower();
    }
    function parsePower() {
      const base = parseAtom();
      if (peek() && peek().t === "^") {
        pos++;
        const e = tokens[pos];
        if (!e || e.t !== "num" || !Number.isInteger(e.v) || e.v > 6) throw new Error("exp");
        pos++;
        return { t: "pow", b: base, n: e.v };
      }
      return base;
    }
    function parseAtom() {
      const tk = tokens[pos++];
      if (!tk) throw new Error("eof");
      if (tk.t === "num") return { t: "num", v: tk.v };
      if (tk.t === "x") return { t: "x" };
      if (tk.t === "(") {
        const e = parseExpr();
        if (!peek() || peek().t !== ")") throw new Error("paren");
        pos++;
        return e;
      }
      throw new Error("atom");
    }
    const node = parseExpr();
    if (pos !== tokens.length) throw new Error("trailing");
    return { node, poly: polyOf(node) };
  } catch (e) {
    return null;
  }
}

// Deux termes du même degré dans une somme = expression pas réduite
function hasDuplicateDegrees(node) {
  const top = node.t === "add" ? node.a : [node];
  const seen = new Set();
  for (const t of top) {
    const e = t.t === "neg" ? t.e : t;
    const deg = polyTrim(polyOf(e)).length - 1;
    if (seen.has(deg)) return true;
    seen.add(deg);
  }
  return false;
}

// Factorisé = produit d'au moins 2 facteurs, dont un non constant, sans facteur ±1
function isFactored(node) {
  let n = node;
  if (n.t === "neg") n = n.e;
  if (n.t !== "mul") return false;
  const polys = n.f.map((f) => polyTrim(polyOf(f)));
  if (polys.some((p) => p.length === 1 && Math.abs(Math.abs(p[0]) - 1) < 1e-9)) return false;
  return polys.some((p) => p.length > 1);
}

function gradeAlgebra(input, q) {
  const target = parseMath(q.answer);
  const user = parseMath(input);
  if (!user) return { ok: false, msg: "Je n'arrive pas à lire ton expression. Écris par exemple : 6x^2 + 4x + 1" };
  if (!target || !polyEq(user.poly, target.poly)) return { ok: false };
  if (q.algebra === "reduce") {
    if (/[()\[\]]/.test(input)) return { ok: false, msg: "C'est égal à la bonne réponse, mais pas encore développé : il reste des parenthèses." };
    if (hasDuplicateDegrees(user.node)) return { ok: false, msg: "C'est juste, mais pas réduit : regroupe les termes de même nature." };
    return { ok: true };
  }
  if (q.algebra === "factor") {
    if (!isFactored(user.node)) return { ok: false, msg: "C'est égal à l'expression de départ, mais elle n'est pas factorisée : il faut un produit." };
    return { ok: true };
  }
  return { ok: true };
}

function gradeFreeText(input, q) {
  if (q.algebra) return gradeAlgebra(input, q);
  return { ok: checkFreeTextAnswer(input, q) };
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function saveProgress(p) {
  window.storage.set("progress", JSON.stringify(p)).catch(() => {});
}

function applyStreak(p) {
  const t = todayStr();
  if (p.lastVisit === t) return p;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const streak = p.lastVisit === yesterday ? p.streak + 1 : 1;
  return { ...p, lastVisit: t, streak };
}

function PythagoreTriangleDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 190" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <polygon points="40,160 220,160 40,30" fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" />
      <rect x="40" y="145" width="15" height="15" fill="none" stroke={color} strokeWidth="2" />
      <line x1="220" y1="160" x2="40" y2="30" stroke="#D98F3B" strokeWidth="4" strokeLinecap="round" />
      <text x="24" y="180" fontFamily="'Baloo 2'" fontSize="14" fontWeight="700" fill={color}>A</text>
      <text x="228" y="168" fontFamily="'Baloo 2'" fontSize="14" fontWeight="700" fill={color}>B</text>
      <text x="24" y="26" fontFamily="'Baloo 2'" fontSize="14" fontWeight="700" fill={color}>C</text>
      <text x="120" y="176" textAnchor="middle" fontFamily="Nunito" fontSize="11" fill={color}>AB</text>
      <text x="16" y="98" textAnchor="middle" fontFamily="Nunito" fontSize="11" fill={color}>AC</text>
      <text x="130" y="88" textAnchor="middle" fontFamily="Nunito" fontWeight="800" fontSize="11.5" fill="#D98F3B" transform="rotate(-34 130 88)">hypoténuse BC</text>
    </svg>
  );
}

function TimelineWW1Diagram({ color }) {
  const events = [
    { year: "1914", label: "Sarajevo" },
    { year: "1915-16", label: "Génocide arm." },
    { year: "1916", label: "Verdun/Somme" },
    { year: "1917", label: "Entrée USA" },
    { year: "1918", label: "Armistice" },
    { year: "1919", label: "Versailles" },
  ];
  const startX = 25, endX = 295, n = events.length;
  return (
    <svg viewBox="0 0 320 130" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <line x1={startX} y1="65" x2={endX} y2="65" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {events.map((e, idx) => {
        const x = startX + idx * ((endX - startX) / (n - 1));
        const up = idx % 2 === 0;
        return (
          <g key={idx}>
            <line x1={x} y1="65" x2={x} y2={up ? 43 : 87} stroke={color} strokeWidth="1.5" />
            <circle cx={x} cy="65" r="4.5" fill="#D98F3B" />
            <text x={x} y={up ? 35 : 100} textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="9.5" fill={color}>{e.year}</text>
            <text x={x} y={up ? 23 : 112} textAnchor="middle" fontFamily="Nunito" fontSize="7.8" fill="#9C99AE">{e.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function FrontArriereDiagram({ color }) {
  return (
    <svg viewBox="0 0 300 140" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <rect x="10" y="15" width="130" height="110" rx="14" fill={`${color}22`} stroke={color} strokeWidth="2" />
      <text x="75" y="35" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="13" fill={color}>FRONT</text>
      <path d="M25 70 L45 60 L65 70 L85 60 L105 70 L125 60" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <text x="75" y="98" textAnchor="middle" fontFamily="Nunito" fontSize="9.5" fill={color}>Tranchées, soldats,</text>
      <text x="75" y="110" textAnchor="middle" fontFamily="Nunito" fontSize="9.5" fill={color}>gaz, obus</text>
      <rect x="160" y="15" width="130" height="110" rx="14" fill="#D98F3B22" stroke="#D98F3B" strokeWidth="2" />
      <text x="225" y="35" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="13" fill="#D98F3B">ARRIÈRE</text>
      <rect x="195" y="55" width="18" height="24" fill="none" stroke="#D98F3B" strokeWidth="2" />
      <rect x="218" y="45" width="18" height="34" fill="none" stroke="#D98F3B" strokeWidth="2" />
      <rect x="241" y="60" width="18" height="19" fill="none" stroke="#D98F3B" strokeWidth="2" />
      <text x="225" y="98" textAnchor="middle" fontFamily="Nunito" fontSize="9.5" fill="#D98F3B">Usines, femmes,</text>
      <text x="225" y="110" textAnchor="middle" fontFamily="Nunito" fontSize="9.5" fill="#D98F3B">agriculture</text>
    </svg>
  );
}

function AireUrbaineDiagram({ color }) {
  return (
    <svg viewBox="0 0 240 240" style={{ width: "100%", maxWidth: 240, display: "block", margin: "6px auto 10px" }}>
      <circle cx="120" cy="120" r="100" fill={`${color}14`} stroke={color} strokeWidth="2" />
      <circle cx="120" cy="120" r="65" fill={`${color}26`} stroke={color} strokeWidth="2" />
      <circle cx="120" cy="120" r="32" fill={color} />
      <text x="120" y="124" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="8.8" fill="#fff">Ville-centre</text>
      <text x="120" y="72" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10.5" fill={color}>Banlieue</text>
      <text x="120" y="28" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10" fill={color}>Couronne périurbaine</text>
    </svg>
  );
}

function ArbreGenealogiqueDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 160" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <circle cx="90" cy="35" r="16" fill="none" stroke={color} strokeWidth="2.5" />
      <circle cx="170" cy="35" r="16" fill={color} stroke={color} strokeWidth="2.5" />
      <line x1="106" y1="35" x2="154" y2="35" stroke={color} strokeWidth="2" />
      <line x1="130" y1="35" x2="130" y2="70" stroke={color} strokeWidth="2" />
      <line x1="60" y1="70" x2="200" y2="70" stroke={color} strokeWidth="2" />
      <line x1="60" y1="70" x2="60" y2="96" stroke={color} strokeWidth="2" />
      <line x1="130" y1="70" x2="130" y2="96" stroke={color} strokeWidth="2" />
      <line x1="200" y1="70" x2="200" y2="96" stroke={color} strokeWidth="2" />
      <circle cx="60" cy="111" r="14" fill={color} stroke={color} strokeWidth="2.5" />
      <circle cx="130" cy="111" r="14" fill="none" stroke={color} strokeWidth="2.5" />
      <circle cx="200" cy="111" r="14" fill="none" stroke={color} strokeWidth="2.5" />
      <text x="90" y="12" textAnchor="middle" fontFamily="Nunito" fontSize="8.5" fill={color}>non atteint</text>
      <text x="170" y="12" textAnchor="middle" fontFamily="Nunito" fontSize="8.5" fill={color}>porteuse</text>
      <text x="130" y="150" textAnchor="middle" fontFamily="Nunito" fontSize="9" fill="#9C99AE">● = hémophile</text>
    </svg>
  );
}

function PhenotypeEnvironnementDiagram({ color }) {
  return (
    <svg viewBox="0 0 280 150" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <rect x="15" y="15" width="110" height="40" rx="10" fill="none" stroke={color} strokeWidth="2.5" />
      <text x="70" y="40" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="11" fill={color}>ADN (génétique)</text>
      <rect x="155" y="15" width="110" height="40" rx="10" fill="none" stroke="#D98F3B" strokeWidth="2.5" />
      <text x="210" y="40" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="11" fill="#D98F3B">Environnement</text>
      <line x1="80" y1="55" x2="125" y2="98" stroke={color} strokeWidth="2" />
      <line x1="200" y1="55" x2="155" y2="98" stroke="#D98F3B" strokeWidth="2" />
      <rect x="90" y="100" width="100" height="40" rx="10" fill={color} />
      <text x="140" y="125" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#fff">Phénotype</text>
    </svg>
  );
}

function TimelineDiagram({ color, events }) {
  const startX = 30, endX = 290, n = events.length;
  return (
    <svg viewBox="0 0 320 130" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <line x1={startX} y1="65" x2={endX} y2="65" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {events.map((e, idx) => {
        const x = startX + idx * ((endX - startX) / (n - 1));
        const up = idx % 2 === 0;
        return (
          <g key={idx}>
            <line x1={x} y1="65" x2={x} y2={up ? 43 : 87} stroke={color} strokeWidth="1.5" />
            <circle cx={x} cy="65" r="4.5" fill="#D98F3B" />
            <text x={x} y={up ? 35 : 100} textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="10" fill={color}>{e.year}</text>
            <text x={x} y={up ? 23 : 112} textAnchor="middle" fontFamily="Nunito" fontSize="8" fill="#9C99AE">{e.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function TimelineRussieDiagram({ color }) {
  return (
    <TimelineDiagram
      color={color}
      events={[
        { year: "Oct. 1917", label: "Révolution bolchévique" },
        { year: "1918", label: "Brest-Litovsk" },
        { year: "1924", label: "Début de Staline" },
        { year: "1953", label: "Fin de Staline" },
      ]}
    />
  );
}

function TotalitarismeDiagram({ color }) {
  const pillars = ["Idéologie", "Propagande", "Terreur", "Embrigadement"];
  return (
    <svg viewBox="0 0 300 170" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <rect x="85" y="10" width="130" height="34" rx="10" fill={color} />
      <text x="150" y="32" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#fff">ÉTAT TOTALITAIRE</text>
      {pillars.map((p, idx) => {
        const x = 6 + idx * 72;
        return (
          <g key={p}>
            <line x1="150" y1="44" x2={x + 34} y2="80" stroke={color} strokeWidth="1.5" />
            <rect x={x} y="80" width="68" height="34" rx="9" fill="none" stroke={color} strokeWidth="2" />
            <text x={x + 34} y="101" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="8.5" fill={color}>{p}</text>
          </g>
        );
      })}
      <line x1="150" y1="114" x2="150" y2="136" stroke="#D98F3B" strokeWidth="2" />
      <rect x="60" y="136" width="180" height="26" rx="9" fill="#D98F3B22" stroke="#D98F3B" strokeWidth="2" />
      <text x="150" y="153" textAnchor="middle" fontFamily="Nunito" fontWeight="800" fontSize="10" fill="#D98F3B">Soumission totale de la société</text>
    </svg>
  );
}

function SymetrieAxialeDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 160" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <line x1="130" y1="8" x2="130" y2="150" stroke="#9C99AE" strokeWidth="2" strokeDasharray="6 5" />
      <text x="136" y="18" fontFamily="Nunito" fontWeight="700" fontSize="9" fill="#9C99AE">axe de symétrie</text>
      <polygon points="50,120 100,120 70,50" fill={`${color}33`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="210,120 160,120 190,50" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="70" y1="50" x2="190" y2="50" stroke="#9C99AE" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="50" y1="120" x2="210" y2="120" stroke="#9C99AE" strokeWidth="1" strokeDasharray="2 3" />
      <text x="62" y="44" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill={color}>A</text>
      <text x="192" y="44" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#D98F3B">A'</text>
    </svg>
  );
}

function SymetrieCentraleDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 160" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <line x1="170" y1="40" x2="90" y2="120" stroke="#9C99AE" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="220" y1="40" x2="40" y2="120" stroke="#9C99AE" strokeWidth="1" strokeDasharray="2 3" />
      <polygon points="170,40 220,40 190,90" fill={`${color}33`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="90,120 40,120 70,70" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="130" cy="80" r="5" fill="#F2F0FA" />
      <text x="136" y="76" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#F2F0FA">O</text>
      <text x="224" y="38" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill={color}>A</text>
      <text x="22" y="132" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#D98F3B">A'</text>
      <text x="130" y="150" textAnchor="middle" fontFamily="Nunito" fontSize="9" fill="#9C99AE">demi-tour autour du centre O</text>
    </svg>
  );
}

function TranslationDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 160" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <defs>
        <marker id="arr-tr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#F2F0FA" />
        </marker>
      </defs>
      <polygon points="30,115 80,115 50,65" fill={`${color}33`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="160,105 210,105 180,55" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="50" y1="65" x2="176" y2="56" stroke="#F2F0FA" strokeWidth="2" markerEnd="url(#arr-tr)" />
      <line x1="30" y1="115" x2="156" y2="106" stroke="#F2F0FA" strokeWidth="1.5" markerEnd="url(#arr-tr)" opacity="0.7" />
      <text x="130" y="148" textAnchor="middle" fontFamily="Nunito" fontSize="9" fill="#9C99AE">direction, sens, longueur</text>
    </svg>
  );
}

function RotationDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 160" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <defs>
        <marker id="arr-rot" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#F2F0FA" />
        </marker>
      </defs>
      <polygon points="80,115 150,115 150,75" fill={`${color}33`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="80,115 80,45 40,45" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M 135 115 A 55 55 0 0 0 80 60" fill="none" stroke="#F2F0FA" strokeWidth="2" markerEnd="url(#arr-rot)" />
      <circle cx="80" cy="115" r="5" fill="#F2F0FA" />
      <text x="68" y="133" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#F2F0FA">O</text>
      <text x="175" y="100" fontFamily="Nunito" fontSize="9" fill="#9C99AE">90°, sens anti-horaire</text>
    </svg>
  );
}

function HomothetieInteractiveDiagram({ color }) {
  const [k, setK] = useState(2);
  const O = { x: 150, y: 100 };
  const pts = [{ n: "A", x: 20, y: -5 }, { n: "B", x: 50, y: -5 }, { n: "C", x: 35, y: -30 }];
  const at = (p, f) => ({ x: O.x + p.x * f, y: O.y + p.y * f });
  const orig = pts.map((p) => `${at(p, 1).x},${at(p, 1).y}`).join(" ");
  const img = pts.map((p) => `${at(p, k).x},${at(p, k).y}`).join(" ");
  const kTxt = String(k).replace(".", ",");
  let kind;
  if (k === 0) {
    kind = "k = 0 : l'image est réduite au point O (cas limite)";
  } else {
    const size = Math.abs(k) === 1 ? "même taille" : Math.abs(k) > 1 ? "agrandissement" : "réduction";
    const sens = k > 0 ? "même sens" : "figure renversée";
    kind = `${size}, ${sens}${k === -1 ? " (c'est une symétrie centrale)" : ""}`;
  }
  return (
    <div style={{ margin: "6px 0 10px" }}>
      <svg viewBox="0 0 300 200" style={{ width: "100%", display: "block" }}>
        {pts.map((p) => (
          <g key={p.n}>
            <line x1={O.x} y1={O.y} x2={at(p, 1).x} y2={at(p, 1).y} stroke="#9C99AE" strokeWidth="1" strokeDasharray="3 3" />
            {k !== 0 && <line x1={O.x} y1={O.y} x2={at(p, k).x} y2={at(p, k).y} stroke="#9C99AE" strokeWidth="1" strokeDasharray="3 3" />}
          </g>
        ))}
        <polygon points={img} fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points={orig} fill={`${color}33`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={O.x} cy={O.y} r="4.5" fill="#211F35" />
        <text x={O.x - 14} y={O.y + 14} fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#211F35">O</text>
        {pts.map((p) => (
          <g key={`l${p.n}`}>
            <text x={at(p, 1).x + 4} y={at(p, 1).y - 5} fontFamily="'Baloo 2'" fontWeight="700" fontSize="11" fill={color}>{p.n}</text>
            {k !== 0 && <text x={at(p, k).x + 4} y={at(p, k).y - 5} fontFamily="'Baloo 2'" fontWeight="700" fontSize="11" fill="#D98F3B">{p.n}'</text>}
          </g>
        ))}
      </svg>
      <input
        type="range" min="-2" max="2" step="0.25" value={k}
        onChange={(e) => setK(parseFloat(e.target.value))}
        style={{ width: "100%", accentColor: color }}
      />
      <p style={{ margin: "2px 0 0", textAlign: "center", fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 13, color }}>
        k = {kTxt} → {kind}
      </p>
    </div>
  );
}

function HomothetieDefDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 130" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <line x1="20" y1="70" x2="245" y2="70" stroke="#9C99AE" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="40" cy="70" r="5" fill="#211F35" />
      <circle cx="110" cy="70" r="5" fill={color} />
      <circle cx="180" cy="70" r="5" fill="#D98F3B" />
      <text x="34" y="92" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#211F35">O</text>
      <text x="104" y="92" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill={color}>H</text>
      <text x="172" y="92" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#D98F3B">H'</text>
      <text x="130" y="40" textAnchor="middle" fontFamily="Nunito" fontWeight="800" fontSize="10.5" fill={color}>O, H et H' sont alignés</text>
      <text x="130" y="116" textAnchor="middle" fontFamily="Nunito" fontSize="9.5" fill="#6B6980">ici k = 2 : OH' = 2 × OH</text>
    </svg>
  );
}

function HomothetieRapportDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 150" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <polygon points="25,100 75,100 50,60" fill={`${color}33`} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="130,100 205,100 167.5,40" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="50" y="116" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10" fill={color}>AB = 2 cm</text>
      <text x="167" y="116" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10" fill="#D98F3B">A'B' = 3 cm</text>
      <text x="130" y="140" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#211F35">k = 3 ÷ 2 = 1,5</text>
      <text x="50" y="30" textAnchor="middle" fontFamily="Nunito" fontSize="9" fill="#6B6980">ancienne figure</text>
      <text x="167" y="22" textAnchor="middle" fontFamily="Nunito" fontSize="9" fill="#6B6980">nouvelle figure</text>
    </svg>
  );
}

function TimelineStalinismeDiagram({ color }) {
  return (
    <TimelineDiagram
      color={color}
      events={[
        { year: "1924", label: "Début de Staline" },
        { year: "1928", label: "1er plan quinq." },
        { year: "1929", label: "Collectivisation" },
        { year: "1932-33", label: "Famines" },
        { year: "1953", label: "Mort de Staline" },
      ]}
    />
  );
}

function StalinismeDiagram({ color }) {
  return (
    <svg viewBox="0 0 300 190" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <rect x="90" y="8" width="120" height="28" rx="9" fill={color} />
      <text x="150" y="27" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="11.5" fill="#fff">RÉGIME DE STALINE</text>
      <line x1="130" y1="36" x2="75" y2="62" stroke={color} strokeWidth="1.5" />
      <line x1="170" y1="36" x2="225" y2="62" stroke={color} strokeWidth="1.5" />
      <rect x="10" y="62" width="130" height="44" rx="9" fill="none" stroke={color} strokeWidth="2" />
      <text x="75" y="77" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="10.5" fill={color}>Économie étatisée</text>
      <text x="75" y="90" textAnchor="middle" fontFamily="Nunito" fontSize="7" fill={color}>Collectivisation (kolkhozes)</text>
      <text x="75" y="100" textAnchor="middle" fontFamily="Nunito" fontSize="7" fill={color}>Planification (plans quinquennaux)</text>
      <rect x="160" y="62" width="130" height="44" rx="9" fill="none" stroke={color} strokeWidth="2" />
      <text x="225" y="77" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="10.5" fill={color}>Culte de la personnalité</text>
      <text x="225" y="90" textAnchor="middle" fontFamily="Nunito" fontSize="7" fill={color}>Propagande, art et information</text>
      <text x="225" y="100" textAnchor="middle" fontFamily="Nunito" fontSize="7" fill={color}>au service de l'État</text>
      <line x1="75" y1="106" x2="115" y2="140" stroke="#D98F3B" strokeWidth="2" />
      <line x1="225" y1="106" x2="185" y2="140" stroke="#D98F3B" strokeWidth="2" />
      <rect x="40" y="140" width="220" height="42" rx="9" fill="#D98F3B22" stroke="#D98F3B" strokeWidth="2" />
      <text x="150" y="157" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="9.5" fill="#D98F3B">Effets : pénuries, famines,</text>
      <text x="150" y="171" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="8" fill="#D98F3B">dékoulakisation (répression des koulaks)</text>
    </svg>
  );
}

function DistributiviteDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 150" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <text x="120" y="22" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#211F35">(2x + 4)</text>
      <rect x="30" y="34" width="120" height="64" fill={`${color}33`} stroke={color} strokeWidth="2.5" />
      <rect x="150" y="34" width="60" height="64" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" />
      <text x="90" y="30" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10" fill={color}>2x</text>
      <text x="180" y="30" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10" fill="#D98F3B">4</text>
      <text x="18" y="70" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#211F35">3</text>
      <text x="90" y="70" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill={color}>3 × 2x = 6x</text>
      <text x="180" y="70" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="10.5" fill="#D98F3B">3 × 4 = 12</text>
      <text x="120" y="126" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12.5" fill="#211F35">3(2x + 4) = 6x + 12</text>
    </svg>
  );
}

function DoubleDistributiviteDiagram({ color }) {
  return (
    <svg viewBox="0 0 260 150" style={{ width: "100%", maxWidth: 260, display: "block", margin: "6px auto 10px" }}>
      <rect x="50" y="34" width="110" height="50" fill={`${color}33`} stroke={color} strokeWidth="2.5" />
      <rect x="160" y="34" width="50" height="50" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" />
      <rect x="50" y="84" width="110" height="30" fill="#D98F3B33" stroke="#D98F3B" strokeWidth="2.5" />
      <rect x="160" y="84" width="50" height="30" fill={`${color}33`} stroke={color} strokeWidth="2.5" />
      <text x="105" y="28" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10.5" fill="#211F35">3x</text>
      <text x="185" y="28" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10.5" fill="#211F35">1</text>
      <text x="38" y="63" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10.5" fill="#211F35">2x</text>
      <text x="38" y="103" textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="10.5" fill="#211F35">4</text>
      <text x="105" y="64" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="13" fill={color}>6x²</text>
      <text x="185" y="64" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#D98F3B">2x</text>
      <text x="105" y="103" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill="#D98F3B">12x</text>
      <text x="185" y="103" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="12" fill={color}>4</text>
      <text x="130" y="136" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="8.3" fill="#211F35">(3x+1)(2x+4) = 6x² + 2x + 12x + 4 = 6x² + 14x + 4</text>
    </svg>
  );
}

function SondageDiagram({ color }) {
  const boxes = [
    { x: 6, t1: "Population", t2: "(tout le monde)", c: color },
    { x: 106, t1: "Échantillon", t2: "représentatif", c: color },
    { x: 206, t1: "Opinion estimée", t2: "à un moment précis", c: "#D98F3B" },
  ];
  return (
    <svg viewBox="0 0 300 120" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <defs>
        <marker id="arr-sd" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#6B6980" />
        </marker>
      </defs>
      {boxes.map((b, idx) => (
        <g key={b.t1}>
          <rect x={b.x} y="14" width="88" height="46" rx="10" fill={`${b.c}22`} stroke={b.c} strokeWidth="2" />
          <text x={b.x + 44} y="34" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="9.5" fill={b.c}>{b.t1}</text>
          <text x={b.x + 44} y="47" textAnchor="middle" fontFamily="Nunito" fontSize="8" fill={b.c}>{b.t2}</text>
          {idx < 2 && <line x1={b.x + 90} y1="37" x2={b.x + 106} y2="37" stroke="#6B6980" strokeWidth="1.8" markerEnd="url(#arr-sd)" />}
        </g>
      ))}
      <text x="150" y="86" textAnchor="middle" fontFamily="Nunito" fontWeight="800" fontSize="9" fill="#6B6980">Le résultat dépend :</text>
      <text x="150" y="100" textAnchor="middle" fontFamily="Nunito" fontSize="8.5" fill="#6B6980">du moment · de la taille de l'échantillon · de la formulation des questions</text>
    </svg>
  );
}

function ParcoursAlerteDiagram({ color }) {
  const steps = [
    { t: "Lanceur d'alerte (personne physique)", c: color },
    { t: "Signalement interne ou externe", c: color },
    { t: "Médias / réseaux sociaux", c: color },
    { t: "Opinion publique informée", c: "#D98F3B" },
  ];
  return (
    <svg viewBox="0 0 300 190" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <defs>
        <marker id="arr-al" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#6B6980" />
        </marker>
      </defs>
      {steps.map((st, idx) => {
        const y = 6 + idx * 46;
        return (
          <g key={st.t}>
            <rect x="40" y={y} width="220" height="30" rx="9" fill={`${st.c}22`} stroke={st.c} strokeWidth="2" />
            <text x="150" y={y + 19} textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="10" fill={st.c}>{st.t}</text>
            {idx < 3 && <line x1="150" y1={y + 31} x2="150" y2={y + 45} stroke="#6B6980" strokeWidth="1.8" markerEnd="url(#arr-al)" />}
          </g>
        );
      })}
      <text x="160" y="98" fontFamily="Nunito" fontWeight="700" fontSize="8" fill="#6B6980">si l'alerte n'est pas traitée</text>
    </svg>
  );
}

function TimelineMediatorDiagram({ color }) {
  return (
    <TimelineDiagram
      color={color}
      events={[
        { year: "2007", label: "Recherches" },
        { year: "2009", label: "Alerte" },
        { year: "2010", label: "Livre" },
        { year: "2023", label: "Servier condamné" },
      ]}
    />
  );
}

function MeTooDiagram({ color }) {
  const steps = [
    "Témoignage publié",
    "Hashtag #MeToo",
    "Partages et commentaires",
    "Reprise par les médias",
    "Mobilisation collective",
    "Réactions politiques, lois",
  ];
  return (
    <svg viewBox="0 0 300 214" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      {steps.map((t, idx) => {
        const y = 6 + idx * 34;
        const w = 120 + idx * 26;
        const c = idx === steps.length - 1 ? "#D98F3B" : color;
        return (
          <g key={t}>
            {idx < steps.length - 1 && <line x1="20" y1={y + 28} x2="20" y2={y + 34} stroke="#6B6980" strokeWidth="1.5" />}
            <circle cx="20" cy={y + 14} r="11" fill={c} />
            <text x="20" y={y + 18.5} textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="800" fontSize="12" fill="#fff">{idx + 1}</text>
            <rect x="38" y={y} width={w} height="28" rx="9" fill={`${c}22`} stroke={c} strokeWidth="2" />
            <text x="48" y={y + 18} fontFamily="'Baloo 2'" fontWeight="700" fontSize="9.5" fill={c}>{t}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Formes2DDiagram({ color }) {
  const t = (x, y, str, o = {}) => <text key={`${x}-${y}-${str}`} x={x} y={y} textAnchor={o.a || "start"} fontFamily={o.f || "Nunito"} fontWeight={o.w || 700} fontSize={o.s || 8} fill={o.c || color}>{str}</text>;
  const fill = `${color}33`;
  const cells = [
    { x: 4, y: 2, name: "Rectangle", lines: ["P = 2L + 2l", "A = L × l"], shape: <g><rect x="14" y="24" width="46" height="28" fill={fill} stroke={color} strokeWidth="2" />{t(37, 19, "L", { a: "middle" })}{t(8, 41, "l")}</g> },
    { x: 154, y: 2, name: "Carré", lines: ["P = 4 × c", "A = c × c"], shape: <g><rect x="20" y="22" width="32" height="32" fill={fill} stroke={color} strokeWidth="2" />{t(36, 18, "c", { a: "middle" })}{t(13, 41, "c")}</g> },
    { x: 4, y: 82, name: "Cercle / disque", lines: ["P = 2 × π × R", "A = π × R²"], shape: <g><circle cx="36" cy="38" r="19" fill={fill} stroke={color} strokeWidth="2" /><line x1="36" y1="38" x2="55" y2="38" stroke="#D98F3B" strokeWidth="2" />{t(45, 34, "R", { c: "#D98F3B" })}</g> },
    { x: 154, y: 82, name: "Triangle", lines: ["A = (c × h) ÷ 2"], shape: <g><polygon points="12,54 62,54 40,20" fill={fill} stroke={color} strokeWidth="2" strokeLinejoin="round" /><line x1="40" y1="20" x2="40" y2="54" stroke="#D98F3B" strokeWidth="1.8" strokeDasharray="3 2" />{t(44, 40, "h", { c: "#D98F3B" })}{t(37, 66, "c", { a: "middle" })}</g> },
    { x: 4, y: 162, name: "Parallélogramme", lines: ["A = c × h"], shape: <g><polygon points="12,54 50,54 64,22 26,22" fill={fill} stroke={color} strokeWidth="2" strokeLinejoin="round" /><line x1="26" y1="22" x2="26" y2="54" stroke="#D98F3B" strokeWidth="1.8" strokeDasharray="3 2" />{t(30, 42, "h", { c: "#D98F3B" })}{t(31, 66, "c", { a: "middle" })}</g> },
  ];
  return (
    <svg viewBox="0 0 300 244" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      {cells.map((c) => (
        <g key={c.name} transform={`translate(${c.x} ${c.y})`}>
          <rect x="0" y="0" width="142" height="76" rx="10" fill="none" stroke={`${color}55`} strokeWidth="1.5" />
          {c.shape}
          {t(70, 22, c.name, { f: "'Baloo 2'", s: 9.5 })}
          {c.lines.map((ln, i) => t(70, 38 + i * 13, ln, { s: 8, c: "#211F35" }))}
        </g>
      ))}
      <g transform="translate(154 162)">
        <rect x="0" y="0" width="142" height="76" rx="10" fill="#D98F3B22" stroke="#D98F3B" strokeWidth="1.5" />
        {t(71, 30, "Unités", { a: "middle", f: "'Baloo 2'", s: 10, c: "#D98F3B" })}
        {t(71, 46, "P en cm · A en cm²", { a: "middle", s: 8.5, c: "#211F35" })}
        {t(71, 60, "V en cm³", { a: "middle", s: 8.5, c: "#211F35" })}
      </g>
    </svg>
  );
}

function Volumes3DDiagram({ color }) {
  const fill = `${color}33`, st = { fill, stroke: color, strokeWidth: 2, strokeLinejoin: "round" };
  const lab = (x, y, name, f) => (
    <g key={name}>
      <text x={x} y={y} textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="9.5" fill={color}>{name}</text>
      <text x={x} y={y + 12} textAnchor="middle" fontFamily="Nunito" fontWeight="700" fontSize="7.4" fill="#211F35">{f}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 300 224" style={{ width: "100%", display: "block", margin: "6px auto 10px" }}>
      <g>
        <rect x="24" y="30" width="44" height="28" {...st} />
        <polygon points="24,30 36,20 80,20 68,30" {...st} />
        <polygon points="68,30 80,20 80,48 68,58" {...st} />
        {lab(52, 80, "Pavé droit", "V = l × h × p")}
      </g>
      <g transform="translate(100 0)">
        <rect x="26" y="28" width="30" height="30" {...st} />
        <polygon points="26,28 36,18 66,18 56,28" {...st} />
        <polygon points="56,28 66,18 66,48 56,58" {...st} />
        {lab(46, 80, "Cube", "V = c × c × c")}
      </g>
      <g transform="translate(200 0)">
        <path d="M28 24 V56 A22 7 0 0 0 72 56 V24" {...st} />
        <ellipse cx="50" cy="24" rx="22" ry="7" {...st} />
        {lab(50, 80, "Cylindre / prisme", "V = aire base × h")}
      </g>
      <g transform="translate(0 112)">
        <path d="M50 10 L76 54 A26 7 0 0 1 24 54 Z" {...st} />
        {lab(50, 80, "Cône / pyramide", "V = (aire base × h) ÷ 3")}
      </g>
      <g transform="translate(100 112)">
        <circle cx="50" cy="34" r="25" {...st} />
        <ellipse cx="50" cy="34" rx="25" ry="7" fill="none" stroke={color} strokeWidth="1.2" strokeDasharray="3 2" />
        {lab(50, 80, "Boule", "V = (4 × π × R³) ÷ 3")}
      </g>
      <g transform="translate(200 112)">
        <rect x="8" y="14" width="84" height="76" rx="10" fill="#D98F3B22" stroke="#D98F3B" strokeWidth="1.5" />
        <text x="50" y="44" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="700" fontSize="10" fill="#D98F3B">Conversion</text>
        <text x="50" y="64" textAnchor="middle" fontFamily="'Baloo 2'" fontWeight="800" fontSize="13" fill="#211F35">1 dm³ = 1 L</text>
      </g>
    </svg>
  );
}

function LessonDiagram({ type, color }) {
  switch (type) {
    case "formes-2d": return <Formes2DDiagram color={color} />;
    case "volumes-3d": return <Volumes3DDiagram color={color} />;
    case "sondage": return <SondageDiagram color={color} />;
    case "parcours-alerte": return <ParcoursAlerteDiagram color={color} />;
    case "timeline-mediator": return <TimelineMediatorDiagram color={color} />;
    case "metoo": return <MeTooDiagram color={color} />;
    case "distributivite": return <DistributiviteDiagram color={color} />;
    case "double-distributivite": return <DoubleDistributiviteDiagram color={color} />;
    case "homothetie-interactive": return <HomothetieInteractiveDiagram color={color} />;
    case "homothetie-def": return <HomothetieDefDiagram color={color} />;
    case "homothetie-rapport": return <HomothetieRapportDiagram color={color} />;
    case "timeline-stalinisme": return <TimelineStalinismeDiagram color={color} />;
    case "stalinisme": return <StalinismeDiagram color={color} />;
    case "timeline-russie": return <TimelineRussieDiagram color={color} />;
    case "totalitarisme": return <TotalitarismeDiagram color={color} />;
    case "sym-axiale": return <SymetrieAxialeDiagram color={color} />;
    case "sym-centrale": return <SymetrieCentraleDiagram color={color} />;
    case "translation": return <TranslationDiagram color={color} />;
    case "rotation": return <RotationDiagram color={color} />;
    case "pythagore-triangle": return <PythagoreTriangleDiagram color={color} />;
    case "timeline-ww1": return <TimelineWW1Diagram color={color} />;
    case "front-arriere": return <FrontArriereDiagram color={color} />;
    case "aire-urbaine": return <AireUrbaineDiagram color={color} />;
    case "arbre-genealogique": return <ArbreGenealogiqueDiagram color={color} />;
    case "phenotype-environnement": return <PhenotypeEnvironnementDiagram color={color} />;
    default: return null;
  }
}

function Header({ progress, onBack, title, color, sfx }) {
  const [xpBump, setXpBump] = useState(false);
  const prevXp = useRef(progress?.xp);
  useEffect(() => {
    if (progress && prevXp.current !== undefined && progress.xp !== prevXp.current) {
      setXpBump(true);
      const t = setTimeout(() => setXpBump(false), 350);
      prevXp.current = progress.xp;
      return () => clearTimeout(t);
    }
    if (progress) prevXp.current = progress.xp;
  }, [progress?.xp]);

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {onBack && (
          <button onClick={() => { sfx?.tap(); onBack(); }} className="press" style={{ background: "none", border: "none", padding: 4, cursor: "pointer", color: color || "#211F35" }}>
            <ArrowLeft size={22} />
          </button>
        )}
        {title && <h2 style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 19, color: color || "#211F35", margin: 0 }}>{title}</h2>}
      </div>
      {progress && (
        <div style={{ display: "flex", gap: 10 }}>
          <span className="flame" style={{ display: "flex", alignItems: "center", gap: 3, fontFamily: "Nunito", fontWeight: 800, fontSize: 13, color: "#D98F3B" }}>
            <Flame size={16} fill="#D98F3B" /> {progress.streak}
          </span>
          <span className={xpBump ? "pop" : ""} style={{ display: "flex", alignItems: "center", gap: 3, fontFamily: "Nunito", fontWeight: 800, fontSize: 13, color: "#2C9C97" }}>
            <Star size={16} fill="#2C9C97" /> {progress.xp}
          </span>
        </div>
      )}
    </div>
  );
}

// ---------- Salle de jeux : réviser en s'amusant ----------
const GAMES = [
  { id: "vf", label: "Vrai ou Faux", icon: ThumbsUp, color: "#2C9C97", bg: "#E1F5EE", tag: "Détente", desc: "10 affirmations à juger. Enchaîne les bonnes réponses pour un combo !" },
  { id: "eclair", label: "Course éclair", icon: Zap, color: "#D98F3B", bg: "#FAEEDA", tag: "Rapide", desc: "60 secondes chrono : un maximum de bonnes réponses." },
  { id: "mystere", label: "Mot mystère", icon: Lightbulb, color: "#D85A30", bg: "#FAECE7", tag: "Réflexion", desc: "Devine le mot grâce à sa définition, lettre par lettre." },
  { id: "melange", label: "Mots mélangés", icon: Puzzle, color: "#7C74E0", bg: "#EEEDFE", tag: "Réflexion", desc: "Remets les lettres dans l'ordre pour retrouver le mot." },
];

function lightColor(c) {
  const n = parseInt(c.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255];
  const lum = (0.299 * ch[0] + 0.587 * ch[1] + 0.114 * ch[2]) / 255;
  if (lum > 0.5) return c;
  return "#" + ch.map((v) => Math.round(v + (255 - v) * 0.55).toString(16).padStart(2, "0")).join("");
}
function stripAccents(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function maskDef(def, term) {
  const bare = term.replace(/\s*\(.*?\)\s*/g, " ").trim();
  try { return def.replace(new RegExp(bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "…"); } catch (e) { return def; }
}
function mysteryOk(term) {
  const letters = stripAccents(term).replace(/[^A-Za-z]/g, "");
  return /^[A-Za-zÀ-ÿ'’ \-]+$/.test(term) && letters.length >= 4 && letters.length <= 14;
}
function scrambleOk(term) { return /^[A-Za-zÀ-ÿ]+$/.test(term) && term.length >= 5 && term.length <= 12; }

function buildGamePools(subjectId) {
  const qcm = [], cards = [];
  SUBJECTS.filter((s) => !subjectId || s.id === subjectId).forEach((s) => {
    s.chapters.forEach((c) => {
      c.quiz.forEach((q) => qcm.push({ ...q, subjectName: s.name, subjectColor: s.color }));
      c.flashcards.forEach((f) => cards.push({ ...f, subjectName: s.name, subjectColor: s.color }));
    });
  });
  return { qcm, cards };
}

function SubjectChip({ name, color }) {
  const c = lightColor(color);
  return <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 999, background: `${color}22`, border: `1.5px solid ${c}88`, fontFamily: "Nunito", fontWeight: 800, fontSize: 10.5, color: c, marginBottom: 8 }}>{name}</span>;
}

function GameEmpty({ game, onBack, sfx }) {
  return (
    <div>
      <Header onBack={onBack} title={game.label} color={lightColor(game.color)} sfx={sfx} />
      <p style={{ fontFamily: "Nunito", fontSize: 14, color: "#C9C6DA", lineHeight: 1.6 }}>Pas assez de mots dans cette matière pour ce jeu. Reviens et choisis « Tout mélanger » !</p>
    </div>
  );
}

// ----- Vrai ou Faux -----
function VraiFauxGame({ pools, game, onBack, onFinish, sfx }) {
  const [items] = useState(() => shuffle(pools.qcm).slice(0, 10).map((q) => {
    const truth = Math.random() < 0.5;
    const wrongs = q.choices.map((_, k) => k).filter((k) => k !== q.a);
    return { q, truth, shown: truth ? q.a : pickOne(wrongs) };
  }));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tc = lightColor(game.color);
  const it = items[i];

  function answer(val) {
    if (fb) return;
    const ok = val === it.truth;
    if (ok) {
      sfx.correct();
      setScore((s) => s + 1);
      const c = combo + 1;
      setCombo(c);
      setBestCombo((b) => Math.max(b, c));
    } else {
      sfx.wrong();
      setCombo(0);
    }
    setFb({ ok });
    timer.current = setTimeout(() => {
      if (i + 1 >= items.length) { setDone(true); return; }
      setI(i + 1);
      setFb(null);
    }, ok ? 800 : 1900);
  }

  if (done) {
    const xp = score * 3 + (bestCombo >= 5 ? 5 : 0);
    return (
      <div>
        <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
        <CompletionScreen subject={game} title="Bien joué !" sub={`${score}/${items.length} justes · meilleur combo ×${bestCombo}`} xp={xp} onContinue={() => onFinish({ xp, score })} sfx={sfx} />
      </div>
    );
  }

  const correctText = it.q.choices[it.q.a];
  return (
    <div>
      <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE" }}>Affirmation {i + 1}/{items.length}</p>
        <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 13, color: combo >= 2 ? "#D98F3B" : "#6B6980" }}>Combo ×{combo}</p>
      </div>
      <div key={i} className={fb && !fb.ok ? "shake" : "bounce-in"} style={{ background: "#181822", border: `2px solid ${fb ? (fb.ok ? "#639922" : "#E24B4A") : game.color}`, borderRadius: 18, padding: 18, marginBottom: 14 }}>
        <SubjectChip name={it.q.subjectName} color={it.q.subjectColor} />
        <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 700, fontSize: 14, color: "#C9C6DA", lineHeight: 1.5 }}>{it.q.q}</p>
        <p style={{ margin: "12px 0 2px", fontFamily: "Nunito", fontWeight: 800, fontSize: 11, color: "#9C99AE" }}>Réponse proposée :</p>
        <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 19, color: "#F2F0FA" }}>{it.q.choices[it.shown]}</p>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="press" onClick={() => answer(true)} disabled={!!fb} style={{ flex: 1, padding: "16px 0", borderRadius: 16, border: "none", background: "#3B8F5A", color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 17, cursor: fb ? "default" : "pointer", opacity: fb ? 0.55 : 1, boxShadow: "0 4px 0 #27613D" }}>
          <ThumbsUp size={18} style={{ verticalAlign: -3 }} /> Vrai
        </button>
        <button className="press" onClick={() => answer(false)} disabled={!!fb} style={{ flex: 1, padding: "16px 0", borderRadius: 16, border: "none", background: "#C94A4A", color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 17, cursor: fb ? "default" : "pointer", opacity: fb ? 0.55 : 1, boxShadow: "0 4px 0 #8E2F2F" }}>
          <ThumbsDown size={18} style={{ verticalAlign: -3 }} /> Faux
        </button>
      </div>
      {fb && (
        <p className="pop" style={{ margin: "12px 0 0", fontFamily: "Nunito", fontWeight: 700, fontSize: 13.5, lineHeight: 1.5, color: fb.ok ? "#9BD470" : "#E88F8F" }}>
          {fb.ok ? (combo >= 3 ? `Bien vu ! Combo ×${combo} 🔥` : "Bien vu !") : (it.truth ? "En fait, c'était vrai." : `C'était faux. Bonne réponse : ${correctText}`)}
        </p>
      )}
    </div>
  );
}

// ----- Course éclair -----
function EclairGame({ pools, game, onBack, onFinish, sfx, best }) {
  const DURATION = 60;
  const [order] = useState(() => shuffle(pools.qcm));
  const [phase, setPhase] = useState("intro");
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(DURATION);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [sel, setSel] = useState(null);
  const timer = useRef(null);
  const tc = lightColor(game.color);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (phase !== "run") return undefined;
    const t = setInterval(() => setLeft((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if (phase === "run" && left <= 0) setPhase("end"); }, [left, phase]);

  const q = order[i % order.length];

  function choose(idx) {
    if (sel !== null || phase !== "run") return;
    setSel(idx);
    const ok = idx === q.a;
    if (ok) {
      sfx.correct();
      setScore((s) => s + 1);
      const c = combo + 1;
      setCombo(c);
      setBestCombo((b) => Math.max(b, c));
    } else {
      sfx.wrong();
      setMiss((m) => m + 1);
      setCombo(0);
    }
    timer.current = setTimeout(() => { setI((v) => v + 1); setSel(null); }, ok ? 350 : 800);
  }

  if (phase === "intro") {
    return (
      <div>
        <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
        <div className="bounce-in" style={{ background: "#181822", border: `2px solid ${game.color}`, borderRadius: 20, padding: 18, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <Zap size={26} color={game.color} />
            <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 17, color: "#F2F0FA" }}>60 secondes, c'est parti !</p>
          </div>
          <p style={{ margin: 0, fontFamily: "Nunito", fontSize: 13.5, lineHeight: 1.6, color: "#C9C6DA" }}>Réponds à un maximum de QCM avant la fin du chrono. Une erreur ne coûte rien, mais elle casse ton combo. Pas de pression : l'objectif, c'est de battre ton record.</p>
        </div>
        <p style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: 12, color: "#9C99AE", margin: "0 0 12px" }}>Record : {best ? `${best} bonnes réponses` : "—"}</p>
        <button className="press" onClick={() => { sfx.tap(); setPhase("run"); }} style={{ width: "100%", padding: "15px 0", borderRadius: 16, border: "none", background: game.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #854F0B" }}>
          Lancer le chrono
        </button>
      </div>
    );
  }

  if (phase === "end") {
    const xp = score * 2 + Math.floor(bestCombo / 3);
    return (
      <div>
        <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
        <CompletionScreen subject={game} title="Temps écoulé !" sub={`${score} bonnes réponses · ${miss} erreurs · meilleur combo ×${bestCombo}${best && score > best ? " · nouveau record !" : ""}`} xp={xp} onContinue={() => onFinish({ xp, score })} sfx={sfx} />
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 15, color: tc }}>{score} ✔</p>
        <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 13, color: combo >= 3 ? "#D98F3B" : "#6B6980" }}>Combo ×{combo}</p>
        <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 4, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 15, color: left <= 10 ? "#E24B4A" : "#F2F0FA" }}><Clock size={14} /> {left}s</p>
      </div>
      <div style={{ height: 7, borderRadius: 4, background: "#FFFFFF14", overflow: "hidden", marginBottom: 14 }}>
        <div style={{ width: `${(left / DURATION) * 100}%`, height: "100%", background: left <= 10 ? "#E24B4A" : game.color, borderRadius: 4, transition: "width 1s linear" }} />
      </div>
      <div key={i} className="bounce-in" style={{ background: "#181822", border: `2px solid ${q.subjectColor}`, borderRadius: 18, padding: 16, marginBottom: 12 }}>
        <SubjectChip name={q.subjectName} color={q.subjectColor} />
        <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 15.5, color: "#F2F0FA" }}>{q.q}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {q.choices.map((c, idx) => {
          let bg = "#181822", border = "#FFFFFF26", color = "#F2F0FA";
          if (sel !== null) {
            if (idx === q.a) { bg = "#EAF3DE"; border = "#639922"; color = "#3B6D11"; }
            else if (idx === sel) { bg = "#FCEBEB"; border = "#E24B4A"; color = "#A32D2D"; }
          }
          return (
            <button key={idx} className="press" onClick={() => choose(idx)} style={{ textAlign: "left", padding: "12px 14px", borderRadius: 14, border: `2px solid ${border}`, background: bg, color, fontFamily: "Nunito", fontWeight: 700, fontSize: 14, cursor: sel === null ? "pointer" : "default" }}>
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ----- Mot mystère -----
function MystereGame({ pools, game, onBack, onFinish, sfx }) {
  const MAX = 6;
  const [words] = useState(() => shuffle(pools.cards.filter((c) => mysteryOk(c.term))).slice(0, 5));
  const [wi, setWi] = useState(0);
  const [guessed, setGuessed] = useState([]);
  const [misses, setMisses] = useState(0);
  const [status, setStatus] = useState("play");
  const [found, setFound] = useState(0);
  const [done, setDone] = useState(false);
  const tc = lightColor(game.color);
  const w = words[wi];
  const target = w ? stripAccents(w.term).toUpperCase() : "";

  function guess(L) {
    if (!w || status !== "play" || guessed.includes(L)) return;
    const next = [...guessed, L];
    setGuessed(next);
    if (target.includes(L)) {
      sfx.correct();
      const all = Array.from(target).filter((ch) => /[A-Z]/.test(ch)).every((ch) => next.includes(ch));
      if (all) { setStatus("won"); setFound((f) => f + 1); }
    } else {
      sfx.wrong();
      const m = misses + 1;
      setMisses(m);
      if (m >= MAX) setStatus("lost");
    }
  }

  useEffect(() => {
    const h = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const L = stripAccents(e.key || "").toUpperCase();
      if (/^[A-Z]$/.test(L)) guess(L);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  function next() {
    sfx.tap();
    if (wi + 1 >= words.length) { setDone(true); return; }
    setWi(wi + 1);
    setGuessed([]);
    setMisses(0);
    setStatus("play");
  }

  if (!words.length) return <GameEmpty game={game} onBack={onBack} sfx={sfx} />;

  if (done) {
    const xp = found * 4;
    return (
      <div>
        <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
        <CompletionScreen subject={game} title="Partie terminée !" sub={`${found}/${words.length} mots trouvés`} xp={xp} onContinue={() => onFinish({ xp, score: found })} sfx={sfx} />
      </div>
    );
  }

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return (
    <div>
      <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE" }}>Mot {wi + 1}/{words.length}</p>
        <div style={{ display: "flex", gap: 3 }}>
          {Array.from({ length: MAX }).map((_, h) => <Heart key={h} size={15} color="#D85A30" fill={h < MAX - misses ? "#D85A30" : "none"} />)}
        </div>
      </div>
      <div key={wi} className="bounce-in" style={{ background: "#181822", border: `2px solid ${game.color}`, borderRadius: 18, padding: 16, marginBottom: 14 }}>
        <SubjectChip name={w.subjectName} color={w.subjectColor} />
        <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 700, fontSize: 14, color: "#C9C6DA", lineHeight: 1.5 }}>Définition : {maskDef(w.def, w.term)}</p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", columnGap: 18, rowGap: 8, justifyContent: "center", marginBottom: 14, minHeight: 44 }}>
        {w.term.split(" ").map((word, wk) => (
        <div key={wk} style={{ display: "flex", gap: 5 }}>
        {Array.from(word).map((ch, k) => {
          const base = stripAccents(ch).toUpperCase();
          if (!/[A-Z]/.test(base)) return <span key={k} style={{ fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 20, color: "#9C99AE" }}>{ch}</span>;
          const shown = guessed.includes(base) || status !== "play";
          const missedReveal = status === "lost" && !guessed.includes(base);
          return (
            <span key={k} style={{ width: 26, textAlign: "center", borderBottom: `3px solid ${missedReveal ? "#E24B4A" : game.color}`, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 22, color: missedReveal ? "#E88F8F" : "#F2F0FA", lineHeight: "32px" }}>
              {shown ? ch.toUpperCase() : " "}
            </span>
          );
        })}
        </div>
        ))}
      </div>
      {status === "play" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 5 }}>
          {letters.map((L) => {
            const used = guessed.includes(L);
            const good = used && target.includes(L);
            return (
              <button key={L} className="press" onClick={() => guess(L)} disabled={used} style={{ padding: "9px 0", borderRadius: 9, border: `1.5px solid ${used ? (good ? "#639922" : "#E24B4A55") : `${game.color}88`}`, background: used ? (good ? "#1D2E14" : "#181822") : "#181822", color: used ? (good ? "#9BD470" : "#5A5870") : tc, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, cursor: used ? "default" : "pointer" }}>
                {L}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="pop">
          <p style={{ margin: "0 0 10px", textAlign: "center", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 16, color: status === "won" ? "#9BD470" : "#E8B88F" }}>
            {status === "won" ? `Bravo ! C'était bien « ${w.term} »` : `Dommage… la réponse était « ${w.term} »`}
          </p>
          <button className="press" onClick={next} style={{ width: "100%", padding: "13px 0", borderRadius: 14, border: "none", background: game.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
            {wi + 1 >= words.length ? "Terminer" : "Mot suivant"}
          </button>
        </div>
      )}
    </div>
  );
}

// ----- Mots mélangés -----
function makeScrambleTiles(term) {
  const letters = Array.from(stripAccents(term).toUpperCase());
  const base = letters.map((l, k) => ({ id: k, l }));
  let t = shuffle(base);
  for (let g = 0; g < 10 && t.map((x) => x.l).join("") === letters.join(""); g++) t = shuffle(base);
  return t;
}

function MelangeGame({ pools, game, onBack, onFinish, sfx }) {
  const [words] = useState(() => shuffle(pools.cards.filter((c) => scrambleOk(c.term))).slice(0, 5));
  const [wi, setWi] = useState(0);
  const [tiles, setTiles] = useState(() => (words.length ? makeScrambleTiles(words[0].term) : []));
  const [placed, setPlaced] = useState([]);
  const [status, setStatus] = useState("play");
  const [found, setFound] = useState(0);
  const [hints, setHints] = useState(0);
  const [flash, setFlash] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tc = lightColor(game.color);
  const w = words[wi];
  const target = w ? stripAccents(w.term).toUpperCase() : "";
  const letterOf = (id) => tiles.find((t) => t.id === id).l;

  function commit(np) {
    setPlaced(np);
    if (np.length !== tiles.length) return;
    if (np.map(letterOf).join("") === target) {
      sfx.correct();
      setStatus("won");
      setFound((f) => f + 1);
    } else {
      sfx.wrong();
      setFlash(true);
      timer.current = setTimeout(() => { setFlash(false); setPlaced([]); }, 750);
    }
  }

  function place(id) {
    if (status !== "play" || flash || placed.includes(id)) return;
    sfx.tap();
    commit([...placed, id]);
  }
  function removeAt(k) {
    if (status !== "play" || flash) return;
    sfx.tap();
    setPlaced(placed.filter((_, idx) => idx !== k));
  }
  function hint() {
    if (status !== "play" || flash) return;
    let k = 0;
    while (k < placed.length && letterOf(placed[k]) === target[k]) k++;
    const base = placed.slice(0, k);
    const tile = tiles.find((t) => !base.includes(t.id) && t.l === target[k]);
    if (!tile) return;
    sfx.flip();
    setHints((h) => h + 1);
    commit([...base, tile.id]);
  }
  function skip() {
    if (status !== "play") return;
    sfx.tap();
    setStatus("skipped");
  }
  function next() {
    sfx.tap();
    if (wi + 1 >= words.length) { setDone(true); return; }
    setWi(wi + 1);
    setTiles(makeScrambleTiles(words[wi + 1].term));
    setPlaced([]);
    setStatus("play");
    setFlash(false);
  }

  if (!words.length) return <GameEmpty game={game} onBack={onBack} sfx={sfx} />;

  if (done) {
    const xp = Math.max(found * 4 - Math.min(hints, found * 2), 0);
    return (
      <div>
        <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
        <CompletionScreen subject={game} title="Partie terminée !" sub={`${found}/${words.length} mots retrouvés`} xp={xp} onContinue={() => onFinish({ xp, score: found })} sfx={sfx} />
      </div>
    );
  }

  const free = tiles.filter((t) => !placed.includes(t.id));
  return (
    <div>
      <Header onBack={onBack} title={game.label} color={tc} sfx={sfx} />
      <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: "0 0 10px" }}>Mot {wi + 1}/{words.length}</p>
      <div key={wi} className="bounce-in" style={{ background: "#181822", border: `2px solid ${game.color}`, borderRadius: 18, padding: 16, marginBottom: 14 }}>
        <SubjectChip name={w.subjectName} color={w.subjectColor} />
        <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 700, fontSize: 14, color: "#C9C6DA", lineHeight: 1.5 }}>Définition : {maskDef(w.def, w.term)}</p>
      </div>
      <div className={flash ? "shake" : ""} style={{ display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "center", marginBottom: 14 }}>
        {tiles.map((_, k) => {
          const id = placed[k];
          const has = id !== undefined;
          const good = status === "won";
          return (
            <button key={k} onClick={() => has && removeAt(k)} className={has ? "press" : ""} style={{ width: 32, height: 40, borderRadius: 9, border: `2px solid ${flash ? "#E24B4A" : good ? "#639922" : has ? game.color : "#FFFFFF26"}`, background: has ? `${game.color}33` : "transparent", color: "#F2F0FA", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 18, cursor: has ? "pointer" : "default", padding: 0 }}>
              {has ? letterOf(id) : ""}
            </button>
          );
        })}
      </div>
      {status === "play" ? (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", minHeight: 46, marginBottom: 14 }}>
            {free.map((t) => (
              <button key={t.id} className="press" onClick={() => place(t.id)} style={{ width: 38, height: 44, borderRadius: 10, border: `2px solid ${game.color}`, background: "#181822", color: tc, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 19, cursor: "pointer", padding: 0, boxShadow: `0 3px 0 ${game.color}55` }}>
                {t.l}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="press" onClick={hint} style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: `2px solid ${game.color}`, background: "#181822", color: tc, fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
              <Lightbulb size={15} style={{ verticalAlign: -2 }} /> Indice
            </button>
            <button className="press" onClick={() => setPlaced(placed.slice(0, -1))} style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: "2px solid #FFFFFF26", background: "#181822", color: "#C9C6DA", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>⌫ Effacer</button>
            <button className="press" onClick={skip} style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: "2px solid #FFFFFF26", background: "#181822", color: "#9C99AE", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>Passer</button>
          </div>
        </div>
      ) : (
        <div className="pop">
          <p style={{ margin: "0 0 10px", textAlign: "center", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 16, color: status === "won" ? "#9BD470" : "#E8B88F" }}>
            {status === "won" ? `Bravo ! « ${w.term} »` : `Le mot était « ${w.term} »`}
          </p>
          <button className="press" onClick={next} style={{ width: "100%", padding: "13px 0", borderRadius: 14, border: "none", background: game.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
            {wi + 1 >= words.length ? "Terminer" : "Mot suivant"}
          </button>
        </div>
      )}
    </div>
  );
}

// ----- Salle de jeux -----
function GamesRoom({ progress, onBack, onPlay, sfx }) {
  const [filter, setFilter] = useState(null);
  return (
    <div>
      <Header onBack={onBack} title="Salle de jeux" color="#F2F0FA" progress={progress} sfx={sfx} />
      <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: "0 0 8px" }}>Quelle matière ?</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {[{ id: null, name: "Tout mélanger", color: "#D98F3B" }, ...SUBJECTS].map((s) => {
          const on = filter === s.id;
          const c = lightColor(s.color);
          return (
            <button key={String(s.id)} className="press" onClick={() => { sfx.tap(); setFilter(s.id); }} style={{ padding: "7px 12px", borderRadius: 999, border: `2px solid ${on ? c : "#FFFFFF26"}`, background: on ? `${s.color}33` : "#181822", color: on ? c : "#C9C6DA", fontFamily: "Nunito", fontWeight: 800, fontSize: 12, cursor: "pointer" }}>
              {s.name}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {GAMES.map((g, idx) => {
          const Icon = g.icon;
          const st = progress.games && progress.games[g.id];
          return (
            <button key={g.id} className="press bounce-in" onClick={() => { sfx.tap(); onPlay(g.id, filter); }} style={{ animationDelay: `${idx * 0.06}s`, background: "#181822", border: `2px solid ${g.color}`, borderRadius: 18, padding: "14px 14px", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, boxShadow: `0 3px 0 ${g.color}55` }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: g.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={24} color={g.color} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 15.5, color: "#F2F0FA" }}>
                  {g.label} <span style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 10, color: lightColor(g.color), border: `1.5px solid ${g.color}88`, borderRadius: 999, padding: "1px 7px", marginLeft: 4, verticalAlign: 2 }}>{g.tag}</span>
                </p>
                <p style={{ margin: "2px 0 0", fontFamily: "Nunito", fontSize: 11.5, color: "#A6A3B8", lineHeight: 1.35 }}>{g.desc}</p>
                {st && st.best !== undefined && <p style={{ margin: "3px 0 0", fontFamily: "Nunito", fontWeight: 800, fontSize: 10.5, color: lightColor(g.color) }}>Record : {st.best} · {st.plays} partie{st.plays > 1 ? "s" : ""}</p>}
              </div>
              <ChevronRight size={18} color={g.color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GameScreen({ gameId, subjectId, progress, onBack, onFinish, sfx }) {
  const game = GAMES.find((g) => g.id === gameId);
  const [pools] = useState(() => buildGamePools(subjectId));
  const best = progress.games && progress.games[gameId] ? progress.games[gameId].best : 0;
  const props = { pools, game, onBack, onFinish, sfx };
  if (gameId === "vf") return <VraiFauxGame {...props} />;
  if (gameId === "eclair") return <EclairGame {...props} best={best} />;
  if (gameId === "mystere") return <MystereGame {...props} />;
  return <MelangeGame {...props} />;
}

function Home({ progress, onOpenSubject, onOpenBrevet, onOpenGames, sfx }) {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontFamily: "Nunito", fontSize: 13, color: "#8B899E", margin: 0, fontWeight: 700 }}>Salut !</p>
        <h1 style={{ fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 24, margin: "2px 0 0", color: "#F2F0FA" }}>Prêt à réviser ?</h1>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 22 }}>
        <div className="bounce-in glow-pulse" style={{ flex: 1, background: "#FFF7EA", border: "2px solid #D98F3B", borderRadius: 18, padding: "10px 12px", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="flame"><Flame size={20} color="#D98F3B" fill="#D98F3B" /></span>
          <div>
            <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 16, color: "#854F0B" }}>{progress.streak}</p>
            <p style={{ margin: 0, fontFamily: "Nunito", fontSize: 11, color: "#854F0B" }}>jours de suite</p>
          </div>
        </div>
        <div className="bounce-in" style={{ animationDelay: "0.05s", flex: 1, background: "#E1F5EE", border: "2px solid #2C9C97", borderRadius: 18, padding: "10px 12px", display: "flex", alignItems: "center", gap: 8 }}>
          <Star size={20} color="#0F6E56" fill="#0F6E56" />
          <div>
            <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 16, color: "#0F6E56" }}>{progress.xp}</p>
            <p style={{ margin: 0, fontFamily: "Nunito", fontSize: 11, color: "#0F6E56" }}>points XP</p>
          </div>
        </div>
      </div>
      <button
        className="press bounce-in"
        onClick={() => { sfx.tap(); onOpenBrevet(); }}
        style={{ width: "100%", marginBottom: 14, padding: "16px", borderRadius: 20, border: "2px solid #D98F3B", background: "linear-gradient(135deg, #D98F3B 0%, #D85A30 100%)", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left", boxShadow: "0 4px 0 #854F0B" }}
      >
        <GraduationCap size={30} color="#fff" />
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 17, color: "#fff" }}>Brevet blanc</p>
          <p style={{ margin: "2px 0 0", fontFamily: "Nunito", fontWeight: 700, fontSize: 11.5, color: "#FFEFD9" }}>
            Questions aléatoires sur tous tes cours, illimité{progress.brevet && progress.brevet.best !== null && progress.brevet.best !== undefined ? ` · record ${fmtNote(progress.brevet.best)}/20` : ""}
          </p>
        </div>
        <ChevronRight size={20} color="#fff" />
      </button>
      <button
        className="press bounce-in"
        onClick={() => { sfx.tap(); onOpenGames(); }}
        style={{ width: "100%", marginBottom: 18, padding: "16px", borderRadius: 20, border: "2px solid #7C74E0", background: "linear-gradient(135deg, #7C74E0 0%, #2C9C97 100%)", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left", boxShadow: "0 4px 0 #3C3489" }}
      >
        <Gamepad2 size={30} color="#fff" />
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 17, color: "#fff" }}>Salle de jeux</p>
          <p style={{ margin: "2px 0 0", fontFamily: "Nunito", fontWeight: 700, fontSize: 11.5, color: "#EEEDFE" }}>Vrai ou Faux, chrono, mot mystère… réviser en s'amusant</p>
        </div>
        <ChevronRight size={20} color="#fff" />
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {SUBJECTS.map((s, idx) => {
          const Icon = s.icon;
          const total = s.chapters.length * MODES.length;
          const done = s.chapters.reduce((acc, c) => acc + MODES.filter((m) => progress.completed?.[c.id]?.[m.id]).length, 0);
          const rotate = idx % 2 === 0 ? "-1deg" : "1deg";
          return (
            <button
              key={s.id}
              className="press bounce-in"
              onClick={() => { sfx.tap(); onOpenSubject(s); }}
              style={{
                animationDelay: `${idx * 0.06}s`,
                gridColumn: idx === SUBJECTS.length - 1 && SUBJECTS.length % 2 === 1 ? "span 2" : undefined,
                background: s.bg, border: `2px solid ${s.color}`, borderRadius: 22, padding: "16px 12px",
                textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 10,
                boxShadow: `0 4px 0 ${s.color}55`, transform: `rotate(${rotate})`,
              }}
            >
              <Icon size={26} color={s.color} />
              <div>
                <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14.5, color: s.color, lineHeight: 1.15 }}>{s.name}</p>
                <p style={{ margin: "4px 0 0", fontFamily: "Nunito", fontSize: 11, color: s.color, opacity: 0.85 }}>{done}/{total} terminés</p>
              </div>
              <div style={{ height: 7, borderRadius: 4, background: "rgba(0,0,0,0.08)", overflow: "hidden", position: "relative" }}>
                <div style={{ width: `${(done / total) * 100}%`, height: "100%", background: s.color, borderRadius: 4, transition: "width 0.6s cubic-bezier(.34,1.56,.64,1)" }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SubjectScreen({ subject, progress, onBack, onOpenChapter, onOpenEval, sfx }) {
  const ev = progress.evals && progress.evals[subject.id];
  const evColor = subject.color === "#3C3489" ? "#A9A3F0" : subject.color;
  return (
    <div>
      <Header onBack={onBack} title={subject.name} color={subject.color} progress={progress} sfx={sfx} />
      <button
        className="press bounce-in"
        onClick={() => { sfx.tap(); onOpenEval(); }}
        style={{ width: "100%", marginBottom: 12, background: "#181822", border: `2px solid ${evColor}`, borderRadius: 16, padding: "14px 14px", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: `0 3px 0 ${evColor}55` }}
      >
        <div>
          <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 15, color: evColor }}>Évaluation aléatoire</p>
          <p style={{ margin: "3px 0 0", fontFamily: "Nunito", fontSize: 11.5, color: "#A6A3B8" }}>Questions tirées au hasard dans tous les chapitres{ev && ev.best !== null && ev.best !== undefined ? ` · record ${fmtNote(ev.best)}/20` : ""}</p>
        </div>
        <GraduationCap size={22} color={evColor} />
      </button>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {subject.chapters.map((c, idx) => {
          const done = MODES.filter((m) => progress.completed?.[c.id]?.[m.id]).length;
          return (
            <button
              key={c.id}
              className="press bounce-in"
              onClick={() => { sfx.tap(); onOpenChapter(c); }}
              style={{
                animationDelay: `${idx * 0.07}s`,
                background: "#181822", border: `2px solid ${subject.color}66`, borderRadius: 16, padding: "14px 14px",
                textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between",
                boxShadow: `0 3px 0 ${subject.color}22`,
              }}
            >
              <div>
                <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14.5, color: "#F2F0FA" }}>{c.title}</p>
                <p style={{ margin: "3px 0 0", fontFamily: "Nunito", fontSize: 11.5, color: "#A6A3B8" }}>{done}/{MODES.length} modes terminés</p>
              </div>
              <ChevronRight size={18} color={subject.color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ModeScreen({ subject, chapter, progress, onBack, onOpenMode, sfx }) {
  return (
    <div>
      <Header onBack={onBack} title={chapter.title} color={subject.color} progress={progress} sfx={sfx} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {MODES.map((m, idx) => {
          const Icon = m.icon;
          const done = progress.completed?.[chapter.id]?.[m.id];
          return (
            <button
              key={m.id}
              className="press bounce-in"
              onClick={() => { sfx.tap(); onOpenMode(m); }}
              style={{
                animationDelay: `${idx * 0.06}s`,
                gridColumn: idx === MODES.length - 1 && MODES.length % 2 === 1 ? "span 2" : undefined,
                background: done ? subject.bg : "#181822", border: `2px solid ${subject.color}`, borderRadius: 18,
                padding: "16px 12px", textAlign: "left", cursor: "pointer", position: "relative",
                boxShadow: `0 3px 0 ${subject.color}55`,
              }}
            >
              {done && <Check size={16} color={subject.color} style={{ position: "absolute", top: 10, right: 10 }} />}
              <Icon size={22} color={subject.color} />
              <p style={{ margin: "8px 0 0", fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, color: subject.color }}>{m.label}</p>
              <p style={{ margin: "3px 0 0", fontFamily: "Nunito", fontSize: 10.5, color: "#6B6980", lineHeight: 1.3 }}>{m.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CompletionScreen({ subject, title, sub, xp, onContinue, sfx }) {
  useEffect(() => { sfx.win(); }, []);
  return (
    <div style={{ position: "relative" }}>
      <Confetti />
      <div className="bounce-in" style={{ background: subject.bg, border: `2px solid ${subject.color}`, borderRadius: 20, padding: 24, textAlign: "center" }}>
        <span className="trophy-bounce"><Trophy size={40} color={subject.color} /></span>
        <h3 style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 18, color: subject.color, margin: "10px 0 4px" }}>{title}</h3>
        <p style={{ fontFamily: "Nunito", fontSize: 14, color: "#211F35" }}>{sub}</p>
        <button onClick={() => { sfx.tap(); onContinue(); }} className="press" style={{ marginTop: 10, padding: "12px 24px", borderRadius: 14, border: "none", background: subject.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
          Continuer (+{xp} XP)
        </button>
      </div>
    </div>
  );
}

function LessonMode({ subject, chapter, onBack, onComplete, sfx }) {
  const [i, setI] = useState(0);
  const [anim, setAnim] = useState(true);
  const slide = chapter.lesson[i];
  const last = i === chapter.lesson.length - 1;

  function go(next) {
    sfx.tap();
    setAnim(false);
    setTimeout(() => { setI(next); setAnim(true); }, 90);
  }

  return (
    <div>
      <Header onBack={onBack} title="Leçon" color={subject.color} sfx={sfx} />
      <div key={i} className={anim ? "bounce-in" : ""} style={{ background: subject.bg, border: `2px solid ${subject.color}`, borderRadius: 20, padding: 20, minHeight: 220, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <p style={{ fontFamily: "Nunito", fontSize: 11, fontWeight: 800, color: subject.color, margin: 0 }}>{i + 1}/{chapter.lesson.length}</p>
        <h3 style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 17, color: subject.color, margin: "8px 0" }}>{slide.title}</h3>
        {slide.diagram && <LessonDiagram type={slide.diagram} color={subject.color} />}
        <p style={{ fontFamily: "Nunito", fontSize: 14.5, lineHeight: 1.6, color: "#211F35", margin: 0 }}>{slide.text}</p>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button onClick={() => go(Math.max(0, i - 1))} disabled={i === 0} className="press" style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: `2px solid ${subject.color}`, background: "#181822", color: subject.color, fontFamily: "'Baloo 2'", fontWeight: 700, opacity: i === 0 ? 0.4 : 1, cursor: i === 0 ? "default" : "pointer" }}>
          <ChevronLeft size={16} style={{ verticalAlign: -3 }} /> Précédent
        </button>
        {!last ? (
          <button onClick={() => go(i + 1)} className="press" style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: "none", background: subject.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
            Suivant <ChevronRight size={16} style={{ verticalAlign: -3 }} />
          </button>
        ) : (
          <button onClick={() => onComplete(10)} className="press" style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: "none", background: subject.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
            Terminer (+10 XP)
          </button>
        )}
      </div>
    </div>
  );
}

function QuizMode({ subject, chapter, onBack, onComplete, sfx }) {
  const [i, setI] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [heartHit, setHeartHit] = useState(false);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [floats, setFloats] = useState([]);
  const q = chapter.quiz[i];

  function choose(idx) {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === q.a;
    if (correct) {
      sfx.correct();
      setScore((s) => s + 1);
      setFloats((f) => [...f, { id: Date.now(), text: "+1", x: "50%", y: 40 }]);
    } else {
      sfx.wrong();
      setShakeCard(true);
      setTimeout(() => setShakeCard(false), 400);
    }
    const newHearts = correct ? hearts : hearts - 1;
    if (!correct) { setHearts(newHearts); setHeartHit(true); setTimeout(() => setHeartHit(false), 350); }
    setTimeout(() => {
      if (!correct && newHearts <= 0) { setFinished("lost"); return; }
      if (i + 1 >= chapter.quiz.length) { setFinished("won"); return; }
      setI((v) => v + 1);
      setSelected(null);
    }, 700);
  }

  if (finished) {
    const xp = finished === "won" ? score * 4 : score * 2;
    return (
      <div>
        <Header onBack={onBack} title="Quiz" color={subject.color} sfx={sfx} />
        <CompletionScreen
          subject={subject}
          title={finished === "won" ? "Quiz terminé !" : "Plus de vies !"}
          sub={`${score}/${chapter.quiz.length} bonnes réponses`}
          xp={xp}
          onContinue={() => onComplete(xp)}
          sfx={sfx}
        />
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} title="Quiz" color={subject.color} sfx={sfx} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: 0 }}>Question {i + 1}/{chapter.quiz.length}</p>
        <div style={{ display: "flex", gap: 3 }} className={heartHit ? "heart-pop" : ""}>
          {[0, 1, 2].map((h) => <Heart key={h} size={16} color="#D85A30" fill={h < hearts ? "#D85A30" : "none"} />)}
        </div>
      </div>
      <div style={{ position: "relative" }}>
        {floats.map((f) => <XPFloat key={f.id} text={f.text} x={f.x} y={f.y} color="#0F6E56" />)}
        <div className={shakeCard ? "shake" : ""} style={{ background: "#181822", border: `2px solid ${subject.color}`, borderRadius: 18, padding: 18, marginBottom: 14 }}>
          <p style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 15.5, color: "#F2F0FA", margin: 0 }}>{q.q}</p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {q.choices.map((c, idx) => {
          let bg = "#181822", border = "#FFFFFF26", color = "#F2F0FA";
          let cls = "press";
          if (selected !== null) {
            if (idx === q.a) { bg = "#EAF3DE"; border = "#639922"; color = "#3B6D11"; cls += " pop"; }
            else if (idx === selected) { bg = "#FCEBEB"; border = "#E24B4A"; color = "#A32D2D"; cls += " shake"; }
          }
          return (
            <button key={idx} className={cls} onClick={() => choose(idx)} style={{ textAlign: "left", padding: "13px 14px", borderRadius: 14, border: `2px solid ${border}`, background: bg, color, fontFamily: "Nunito", fontWeight: 700, fontSize: 14, cursor: selected === null ? "pointer" : "default", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {c}
              {selected !== null && idx === q.a && <Check size={16} />}
              {selected === idx && idx !== q.a && <X size={16} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FlashcardMode({ subject, chapter, onBack, onComplete, sfx }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = chapter.flashcards[i];
  const last = i === chapter.flashcards.length - 1;

  function flip() { sfx.flip(); setFlipped((f) => !f); }
  function next() {
    if (last) { onComplete(8); return; }
    sfx.tap();
    setFlipped(false);
    setI((v) => v + 1);
  }

  return (
    <div>
      <Header onBack={onBack} title="Flashcards" color={subject.color} sfx={sfx} />
      <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: "0 0 10px" }}>Carte {i + 1}/{chapter.flashcards.length} — touche pour retourner</p>
      <div
        onClick={flip}
        className="press pop"
        key={`${i}-${flipped}`}
        style={{
          background: flipped ? subject.color : "#181822", border: `2px solid ${subject.color}`, borderRadius: 20,
          padding: 28, minHeight: 180, display: "flex", alignItems: "center", justifyContent: "center",
          textAlign: "center", cursor: "pointer", transition: "background 0.2s ease",
        }}
      >
        <p style={{ fontFamily: flipped ? "Nunito" : "'Baloo 2'", fontWeight: flipped ? 600 : 700, fontSize: flipped ? 14.5 : 19, color: flipped ? "#fff" : subject.color, margin: 0, lineHeight: 1.5 }}>
          {flipped ? card.def : card.term}
        </p>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button onClick={() => { sfx.tap(); setFlipped(false); setI((v) => Math.max(0, v - 1)); }} disabled={i === 0} className="press" style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: `2px solid ${subject.color}`, background: "#181822", color: subject.color, fontFamily: "'Baloo 2'", fontWeight: 700, opacity: i === 0 ? 0.4 : 1, cursor: i === 0 ? "default" : "pointer" }}>
          Précédent
        </button>
        <button onClick={next} className="press" style={{ flex: 1, padding: "12px 0", borderRadius: 14, border: "none", background: subject.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
          {last ? "Terminer (+8 XP)" : "Suivant"}
        </button>
      </div>
    </div>
  );
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function MiniGameMode({ subject, chapter, onBack, onComplete, sfx }) {
  const pairs = chapter.flashcards.slice(0, 5);
  const [cards] = useState(() => {
    const items = [];
    pairs.forEach((p, idx) => {
      items.push({ key: `t${idx}`, pairId: idx, label: p.term, type: "term" });
      items.push({ key: `d${idx}`, pairId: idx, label: p.def, type: "def" });
    });
    return shuffle(items);
  });
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [justMatched, setJustMatched] = useState(null);
  const [moves, setMoves] = useState(0);

  function pick(card) {
    if (matched.includes(card.pairId) || wrong) return;
    if (!selected) { sfx.tap(); setSelected(card); return; }
    if (selected.key === card.key) return;
    setMoves((m) => m + 1);
    if (selected.pairId === card.pairId && selected.type !== card.type) {
      sfx.correct();
      setJustMatched(card.pairId);
      setTimeout(() => setJustMatched(null), 350);
      setMatched((m) => [...m, card.pairId]);
      setSelected(null);
    } else {
      sfx.wrong();
      setWrong([selected.key, card.key]);
      setTimeout(() => { setWrong(null); setSelected(null); }, 550);
    }
  }

  const won = matched.length === pairs.length;

  if (won) {
    const xp = Math.max(6, 20 - moves);
    return (
      <div>
        <Header onBack={onBack} title="Mini-jeu" color={subject.color} sfx={sfx} />
        <CompletionScreen subject={subject} title="Toutes les paires trouvées !" sub={`${moves} coups joués`} xp={xp} onContinue={() => onComplete(xp)} sfx={sfx} />
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} title="Mini-jeu" color={subject.color} sfx={sfx} />
      <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: "0 0 10px" }}>
        <Shuffle size={13} style={{ verticalAlign: -2 }} /> Relie chaque terme à sa définition — {moves} coups
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {cards.map((c) => {
          const isMatched = matched.includes(c.pairId);
          const isSelected = selected?.key === c.key;
          const isWrong = wrong?.includes(c.key);
          let bg = "#181822", border = `${subject.color}77`, color = "#F2F0FA", cls = "press";
          if (isMatched) { bg = "#EAF3DE"; border = "#639922"; color = "#3B6D11"; if (justMatched === c.pairId) cls += " pop"; }
          else if (isWrong) { bg = "#FCEBEB"; border = "#E24B4A"; color = "#A32D2D"; cls += " shake"; }
          else if (isSelected) { bg = subject.bg; border = subject.color; color = subject.color; }
          return (
            <button
              key={c.key}
              className={cls}
              onClick={() => pick(c)}
              disabled={isMatched}
              style={{
                minHeight: 70, padding: "10px 8px", borderRadius: 12, border: `2px solid ${border}`, background: bg, color,
                fontFamily: c.type === "term" ? "'Baloo 2'" : "Nunito", fontWeight: c.type === "term" ? 700 : 600,
                fontSize: c.type === "term" ? 13 : 11.5, cursor: isMatched ? "default" : "pointer", lineHeight: 1.3,
                opacity: isMatched ? 0.5 : 1,
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FreeTextMode({ subject, chapter, onBack, onComplete, sfx }) {
  const [questions] = useState(() => {
    const pool = chapter.freetext && chapter.freetext.length
      ? chapter.freetext
      : chapter.flashcards.map(derivedFreeQuestion);
    return pool.length > 8 ? shuffle(pool).slice(0, 8) : pool;
  });
  const [i, setI] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState("");
  const [score, setScore] = useState(0);
  const [shakeCard, setShakeCard] = useState(false);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef(null);
  const q = questions[i];

  useEffect(() => { inputRef.current?.focus(); }, [i]);

  function goNext() {
    if (i + 1 >= questions.length) { setFinished(true); return; }
    setI((v) => v + 1);
    setValue("");
    setFeedback(null);
    setHint("");
  }

  function submit() {
    if (feedback === "wrong") { goNext(); return; }
    if (feedback || !value.trim()) return;
    const res = gradeFreeText(value, q);
    if (res.ok) {
      sfx.correct();
      setScore((s) => s + 1);
      setFeedback("correct");
      setHint("");
      setTimeout(goNext, 1000);
    } else {
      sfx.wrong();
      setShakeCard(true);
      setTimeout(() => setShakeCard(false), 400);
      setFeedback("wrong");
      setHint(res.msg || "");
    }
  }

  function addKey(ins) {
    if (feedback) return;
    setValue((v) => v + ins);
    inputRef.current?.focus();
  }

  if (finished) {
    const xp = score * 4;
    return (
      <div>
        <Header onBack={onBack} title="Saisie libre" color={subject.color} sfx={sfx} />
        <CompletionScreen subject={subject} title="Exercice terminé !" sub={`${score}/${questions.length} bonnes réponses`} xp={xp} onContinue={() => onComplete(xp)} sfx={sfx} />
      </div>
    );
  }

  const correctDisplay = q.numeric ? q.answer : (q.answers ? q.answers[0] : q.answer);
  const keys = [{ l: "x", ins: "x" }, { l: "x²", ins: "x²" }, { l: "(", ins: "(" }, { l: ")", ins: ")" }, { l: "+", ins: "+" }, { l: "−", ins: "−" }, { l: "×", ins: "×" }];

  return (
    <div>
      <Header onBack={onBack} title="Saisie libre" color={subject.color} sfx={sfx} />
      <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: "0 0 10px" }}>Question {i + 1}/{questions.length}</p>
      <div className={shakeCard ? "shake" : ""} style={{ background: "#181822", border: `2px solid ${subject.color}`, borderRadius: 18, padding: 18, marginBottom: 14 }}>
        <p style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 15.5, color: "#F2F0FA", margin: 0 }}>{q.q}</p>
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
        disabled={feedback === "correct"}
        readOnly={feedback === "wrong"}
        placeholder={q.algebra ? "Ex : 6x² + 4x + 1 (x^2 marche aussi)" : q.numeric ? "Ta réponse (ex : 5 ou 5,2)" : "Tape ta réponse..."}
        style={{
          width: "100%", boxSizing: "border-box", padding: "14px 16px", borderRadius: 14, fontFamily: "Nunito", fontSize: 15,
          border: `2px solid ${feedback === "correct" ? "#639922" : feedback === "wrong" ? "#E24B4A" : subject.color}`,
          background: "#181822", color: "#F2F0FA", outline: "none",
        }}
      />
      {q.algebra && !feedback && (
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          {keys.map((k) => (
            <button key={k.l} className="press" onClick={() => addKey(k.ins)} style={{ flex: "1 1 0", minWidth: 36, padding: "9px 0", borderRadius: 10, border: `1.5px solid ${subject.color}88`, background: "#181822", color: subject.color, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              {k.l}
            </button>
          ))}
          <button className="press" onClick={() => setValue((v) => v.slice(0, -1))} style={{ flex: "1 1 0", minWidth: 36, padding: "9px 0", borderRadius: 10, border: "1.5px solid #E24B4A88", background: "#181822", color: "#E88F8F", fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
            ⌫
          </button>
        </div>
      )}
      {feedback === "correct" && (
        <p className="pop" style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: 13, marginTop: 10, color: "#7FCB5B" }}>Bien joué !</p>
      )}
      {feedback === "wrong" && (
        <div className="pop" style={{ marginTop: 10, fontFamily: "Nunito", fontSize: 13, lineHeight: 1.5 }}>
          {hint && <p style={{ margin: "0 0 4px", fontWeight: 700, color: "#E8B88F" }}>{hint}</p>}
          <p style={{ margin: 0, fontWeight: 700, color: "#E88F8F" }}>Réponse attendue : {correctDisplay}</p>
          {q.explain && <p style={{ margin: "2px 0 0", color: "#9C99AE" }}>Étape : {q.explain}</p>}
        </div>
      )}
      <button onClick={submit} disabled={feedback === "correct"} className="press" style={{ marginTop: 14, width: "100%", padding: "13px 0", borderRadius: 14, border: "none", background: subject.color, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer", opacity: feedback === "correct" ? 0.6 : 1 }}>
        {feedback === "wrong" ? (i + 1 >= questions.length ? "Terminer" : "Suivant") : "Valider"}
      </button>
    </div>
  );
}

// ---------- Brevet blanc : questions aléatoires, refaisable à l'infini ----------
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pickOne(arr) { return arr[randInt(0, arr.length - 1)]; }
function fmtNote(n) { return String(n).replace(".", ","); }
function fmtTime(sec) { return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; }

// Question de saisie libre dérivée d'une flashcard (accepte aussi le terme sans sa parenthèse)
function derivedFreeQuestion(card) {
  const answers = [card.term];
  const bare = card.term.replace(/\s*\(.*?\)\s*/g, " ").trim();
  if (bare && bare !== card.term) answers.push(bare);
  return { q: `Quel terme correspond à cette définition : "${card.def}"`, answers };
}

// c = [terme constant, coeff de x, coeff de x²]
function fmtPoly(c) {
  let out = "";
  for (let d = c.length - 1; d >= 0; d--) {
    const v = c[d];
    if (!v) continue;
    const abs = Math.abs(v);
    const coef = d > 0 && abs === 1 ? "" : String(abs);
    const body = d === 0 ? String(abs) : d === 1 ? `${coef}x` : `${coef}x²`;
    if (!out) out = (v < 0 ? "−" : "") + body;
    else out += (v < 0 ? " − " : " + ") + body;
  }
  return out || "0";
}

function gcdInt(a, b) { return b === 0 ? Math.abs(a) : gcdInt(b, a % b); }

const MATH_GENERATORS = [
  // Pythagore
  () => {
    const [a, b, c] = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [15, 20, 25], [20, 21, 29]]);
    if (Math.random() < 0.5) {
      return { q: `Triangle ABC rectangle en A : AB = ${a} cm et AC = ${b} cm. Calcule BC (en cm).`, numeric: true, answer: c, tolerance: 0.01, explain: `BC² = AB² + AC² = ${a}² + ${b}² = ${a * a + b * b}, donc BC = ${c}` };
    }
    return { q: `Triangle ABC rectangle en A : BC = ${c} cm et AB = ${a} cm. Calcule AC (en cm).`, numeric: true, answer: b, tolerance: 0.01, explain: `AC² = BC² − AB² = ${c}² − ${a}² = ${c * c - a * a}, donc AC = ${b}` };
  },
  // PGCD / PPCM
  () => {
    const g = pickOne([2, 3, 4, 5, 6, 7, 9, 12]);
    const [p1, p2] = pickOne([[2, 3], [3, 5], [4, 5], [5, 7], [7, 8], [3, 4], [5, 6], [4, 9], [7, 9], [8, 9], [2, 5], [3, 7], [5, 8]]);
    const A = g * p1, B = g * p2;
    if (Math.random() < 0.5) {
      return { q: `Calcule le PGCD de ${A} et ${B}.`, numeric: true, answer: g, tolerance: 0.01, explain: `${A} = ${g}×${p1} et ${B} = ${g}×${p2}, avec ${p1} et ${p2} premiers entre eux` };
    }
    return { q: `Calcule le PPCM de ${A} et ${B}.`, numeric: true, answer: g * p1 * p2, tolerance: 0.01, explain: `PPCM = ${g}×${p1}×${p2} = ${g * p1 * p2}` };
  },
  // Homothétie : rapport k
  () => {
    const k = pickOne([2, 3, 0.5, 1.5, 2.5]);
    const old = pickOne([2, 4, 6, 8, 10, 12]);
    const nw = old * k;
    return { q: `Une longueur de ${old} cm devient ${nw} cm par une homothétie. Quel est le rapport k ?`, numeric: true, answer: k, tolerance: 0.001, explain: `k = nouvelle ÷ ancienne = ${nw} ÷ ${old} = ${fmtNote(k)}` };
  },
  // Distributivité simple
  () => {
    if (Math.random() < 0.7) {
      const k = pickOne([2, 3, 4, 5, 6]);
      const a = randInt(1, 4);
      const b = randInt(-6, 6) || 3;
      return { q: `Développe et réduis : ${k}(${fmtPoly([b, a])})`, algebra: "reduce", answer: fmtPoly([k * b, k * a]), explain: `On multiplie ${k} par chaque terme de la parenthèse` };
    }
    const a = randInt(1, 3);
    const b = randInt(-5, 5) || 2;
    return { q: `Développe et réduis : x(${fmtPoly([b, a])})`, algebra: "reduce", answer: fmtPoly([0, b, a]), explain: "x multiplie chaque terme de la parenthèse" };
  },
  // Double distributivité
  () => {
    const a = randInt(1, 3), c = randInt(1, 3);
    const b = randInt(-4, 5) || 2, d = randInt(-4, 5) || 3;
    return { q: `Développe et réduis : (${fmtPoly([b, a])})(${fmtPoly([d, c])})`, algebra: "reduce", answer: fmtPoly([b * d, a * d + b * c, a * c]), explain: "(a + b)(c + d) = ac + ad + bc + bd, puis on réduit" };
  },
  // Factorisation
  () => {
    const k = pickOne([2, 3, 4, 5, 6, 7]);
    let a, b;
    do { a = randInt(1, 3); b = randInt(-5, 5); } while (b === 0 || gcdInt(a, b) !== 1);
    return { q: `Factorise : ${fmtPoly([k * b, k * a])}`, algebra: "factor", answer: `${k}(${fmtPoly([b, a])})`, explain: `Facteur commun : ${k}` };
  },
  // Réduction
  () => {
    let p1, p2, sum;
    do {
      const mk = () => [randInt(-5, 6) || 1, randInt(-6, 7) || 2, randInt(-3, 4) || 1];
      p1 = mk(); p2 = mk();
      sum = [p1[0] + p2[0], p1[1] + p2[1], p1[2] + p2[2]];
    } while (sum.every((v) => v === 0));
    const s1 = fmtPoly(p1), s2 = fmtPoly(p2);
    return { q: `Réduis : ${s1}${s2.startsWith("−") ? " − " + s2.slice(1) : " + " + s2}`, algebra: "reduce", answer: fmtPoly(sum), explain: "On regroupe les x², les x et les nombres" };
  },
];

MATH_GENERATORS.push(
  () => {
    const t = randInt(0, 3);
    if (t === 0) { const L = randInt(5, 15), l = randInt(2, 9); return { q: `Un rectangle mesure ${L} cm sur ${l} cm. Calcule son périmètre (en cm).`, numeric: true, answer: 2 * L + 2 * l, tolerance: 0.01, explain: `P = 2 × ${L} + 2 × ${l}` }; }
    if (t === 1) { const L = randInt(5, 15), l = randInt(2, 9); return { q: `Un rectangle mesure ${L} cm sur ${l} cm. Calcule son aire (en cm²).`, numeric: true, answer: L * l, tolerance: 0.01, explain: `A = ${L} × ${l}` }; }
    if (t === 2) { const c = pickOne([4, 6, 8, 10, 12, 14]), h = randInt(3, 9); return { q: `Un triangle a une base de ${c} cm et une hauteur de ${h} cm. Calcule son aire (en cm²).`, numeric: true, answer: (c * h) / 2, tolerance: 0.01, explain: `A = (${c} × ${h}) ÷ 2` }; }
    const c = randInt(3, 12), h = randInt(2, 9);
    return { q: `Un parallélogramme a une base de ${c} cm et une hauteur de ${h} cm. Calcule son aire (en cm²).`, numeric: true, answer: c * h, tolerance: 0.01, explain: `A = ${c} × ${h}` };
  },
  () => {
    if (Math.random() < 0.5) { const a = randInt(2, 9), b = randInt(2, 9), c = randInt(2, 9); return { q: `Un pavé droit mesure ${a} cm, ${b} cm et ${c} cm. Calcule son volume (en cm³).`, numeric: true, answer: a * b * c, tolerance: 0.01, explain: `V = ${a} × ${b} × ${c}` }; }
    const c = randInt(2, 7);
    return { q: `Calcule le volume d'un cube d'arête ${c} cm (en cm³).`, numeric: true, answer: c ** 3, tolerance: 0.01, explain: `V = ${c} × ${c} × ${c}` };
  },
  () => {
    const t = randInt(0, 3);
    const ans = (v, explain, q) => ({ q: `${q} Réponds en fonction de π (écris pi, ex : 12pi).`, answers: [`${v}pi`, `${v} pi`], exact: true, explain });
    if (t === 0) { const R = randInt(2, 9); return ans(R * R, `A = π × R² = π × ${R}² = ${R * R}π`, `Calcule l'aire d'un disque de rayon ${R} cm (en cm²).`); }
    if (t === 1) { const R = randInt(2, 6), h = randInt(2, 9); return ans(R * R * h, `V = π × R² × h = π × ${R}² × ${h} = ${R * R * h}π`, `Calcule le volume d'un cylindre de rayon ${R} cm et de hauteur ${h} cm (en cm³).`); }
    if (t === 2) { const R = randInt(2, 6), h = pickOne([3, 6, 9]); return ans((R * R * h) / 3, `V = (π × R² × h) ÷ 3 = (π × ${R}² × ${h}) ÷ 3 = ${(R * R * h) / 3}π`, `Calcule le volume d'un cône de rayon ${R} cm et de hauteur ${h} cm (en cm³).`); }
    const R = pickOne([3, 6, 9]);
    return ans((4 * R ** 3) / 3, `V = (4 × π × R³) ÷ 3 = (4 × π × ${R}³) ÷ 3 = ${(4 * R ** 3) / 3}π`, `Calcule le volume d'une boule de rayon ${R} cm (en cm³).`);
  },
);

function makeMathQuestion() { return pickOne(MATH_GENERATORS)(); }

function buildSubjectPools() {
  return SUBJECTS.map((s) => {
    const qcm = [], free = [];
    s.chapters.forEach((c) => {
      c.quiz.forEach((q, qi) => qcm.push({ kind: "qcm", key: `${c.id}|q${qi}`, q: q.q, choices: q.choices, a: q.a }));
      if (c.freetext && c.freetext.length) {
        c.freetext.forEach((f, fi) => free.push({ kind: "free", key: `${c.id}|f${fi}`, ...f }));
      } else {
        c.flashcards.forEach((card, ci) => free.push({ kind: "free", key: `${c.id}|d${ci}`, ...derivedFreeQuestion(card) }));
      }
    });
    return { subject: s, qcm, free, hasGen: s.id === "maths" };
  });
}

// Tirage équilibré : on tourne sur les matières, ~30 % de saisie libre, on évite les questions déjà vues
function buildExam(n, seenArr, subjectId) {
  const seen = new Set(seenArr || []);
  const pools = shuffle(buildSubjectPools().filter((sp) => !subjectId || sp.subject.id === subjectId));
  const used = new Set();
  const exam = [];
  let guard = 0, idx = 0;
  const pickFrom = (list) => {
    const open = list.filter((it) => !used.has(it.key));
    const fresh = open.filter((it) => !seen.has(it.key));
    const src = fresh.length ? fresh : open;
    return src.length ? src[randInt(0, src.length - 1)] : null;
  };
  while (exam.length < n && guard < n * 30) {
    guard++;
    const sp = pools[idx % pools.length];
    idx++;
    const tryFree = () => (sp.hasGen && Math.random() < 0.6
      ? { kind: "free", key: `gen-${guard}-${Math.random()}`, ...makeMathQuestion() }
      : pickFrom(sp.free));
    const item = Math.random() < 0.3 ? (tryFree() || pickFrom(sp.qcm)) : (pickFrom(sp.qcm) || tryFree());
    if (!item) continue;
    used.add(item.key);
    exam.push({ ...item, subjectId: sp.subject.id, subjectName: sp.subject.name, color: sp.subject.color, bg: sp.subject.bg });
  }
  return exam;
}

function mentionFor(note) {
  if (note >= 16) return "Mention Très bien";
  if (note >= 14) return "Mention Bien";
  if (note >= 12) return "Mention Assez bien";
  if (note >= 10) return "Admis, sans mention";
  return "À retravailler";
}

function MathKeypad({ color, onKey, onDelete }) {
  const keys = ["x", "x²", "(", ")", "+", "−", "×"];
  return (
    <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
      {keys.map((k) => (
        <button key={k} className="press" onClick={() => onKey(k)} style={{ flex: "1 1 0", minWidth: 36, padding: "9px 0", borderRadius: 10, border: `1.5px solid ${color}88`, background: "#181822", color, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
          {k}
        </button>
      ))}
      <button className="press" onClick={onDelete} style={{ flex: "1 1 0", minWidth: 36, padding: "9px 0", borderRadius: 10, border: "1.5px solid #E24B4A88", background: "#181822", color: "#E88F8F", fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>⌫</button>
    </div>
  );
}

function BrevetBlanc({ progress, onBack, onFinish, sfx, subject }) {
  const GOLD = subject ? (subject.color === "#3C3489" ? "#A9A3F0" : subject.color) : "#D98F3B";
  const TITLE = subject ? `Évaluation · ${subject.name}` : "Brevet blanc";
  const stats = subject ? (progress.evals && progress.evals[subject.id]) : progress.brevet;
  const [phase, setPhase] = useState("setup");
  const [size, setSize] = useState(subject ? 10 : 20);
  const [exam, setExam] = useState([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [value, setValue] = useState("");
  const [choice, setChoice] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState(null);
  const [barsOn, setBarsOn] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (phase !== "run") return undefined;
    const t = setInterval(() => setSeconds((v) => v + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "result") { setBarsOn(false); return undefined; }
    const t = setTimeout(() => setBarsOn(true), 250);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => { if (phase === "run") inputRef.current?.focus(); }, [i, phase]);

  function start() {
    sfx.tap();
    setExam(buildExam(size, progress.seen, subject && subject.id));
    setI(0); setAnswers([]); setValue(""); setChoice(null); setSeconds(0); setResult(null);
    setPhase("run");
  }

  function finish(all) {
    const items = exam.map((q, idx) => {
      const ans = all[idx];
      let ok = false;
      if (ans !== null && ans !== undefined) ok = q.kind === "qcm" ? ans === q.a : gradeFreeText(String(ans), q).ok;
      return { q, ans, ok };
    });
    const score = items.filter((it) => it.ok).length;
    const note = Math.round((score / items.length) * 200) / 10;
    const bySubject = {};
    items.forEach((it) => {
      const b = bySubject[it.q.subjectId] || { name: it.q.subjectName, color: it.q.color, ok: 0, total: 0 };
      b.total += 1;
      if (it.ok) b.ok += 1;
      bySubject[it.q.subjectId] = b;
    });
    const xp = score * 3;
    setResult({ items, score, note, bySubject, xp, time: seconds });
    setPhase("result");
    onFinish({ subjectId: subject ? subject.id : null, xp, note, keys: exam.map((q) => q.key).filter((k) => k && !k.startsWith("gen-")) });
  }

  function next(skip) {
    const q = exam[i];
    const ans = skip ? null : (q.kind === "qcm" ? choice : value);
    const all = [...answers, ans];
    if (i + 1 >= exam.length) { finish(all); return; }
    sfx.tap();
    setAnswers(all);
    setI(i + 1);
    setValue("");
    setChoice(null);
  }

  const bestTxt = stats && stats.best !== null && stats.best !== undefined ? `${fmtNote(stats.best)}/20` : "—";

  if (phase === "setup") {
    return (
      <div>
        <Header onBack={onBack} title={TITLE} color={GOLD} sfx={sfx} />
        <div className="bounce-in" style={{ background: "#181822", border: `2px solid ${GOLD}`, borderRadius: 20, padding: 18, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <GraduationCap size={26} color={GOLD} />
            <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 17, color: "#F2F0FA" }}>Conditions d'examen</p>
          </div>
          <p style={{ margin: 0, fontFamily: "Nunito", fontSize: 13.5, lineHeight: 1.6, color: "#C9C6DA" }}>
            {subject ? `Questions tirées au hasard dans ${subject.name}` : "Questions tirées au hasard dans toutes les matières"}, mélange de QCM et de saisie libre. Pas de correction pendant l'épreuve : tu vois tout à la fin, avec ta note sur 20.{(!subject || subject.id === "maths") ? " Les exercices de maths sont générés à chaque fois, donc impossible de les apprendre par cœur." : ""}
          </p>
        </div>
        <p style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE", margin: "0 0 8px" }}>Longueur du brevet blanc</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
          {[{ n: 10, l: "Express" }, { n: 20, l: "Standard" }, { n: 30, l: "Complet" }].map((o) => (
            <button key={o.n} className="press" onClick={() => { sfx.tap(); setSize(o.n); }} style={{ padding: "12px 4px", borderRadius: 14, border: `2px solid ${size === o.n ? GOLD : "#FFFFFF26"}`, background: size === o.n ? `${GOLD}26` : "#181822", cursor: "pointer" }}>
              <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 18, color: size === o.n ? GOLD : "#F2F0FA" }}>{o.n}</p>
              <p style={{ margin: 0, fontFamily: "Nunito", fontSize: 10.5, color: "#9C99AE" }}>{o.l}</p>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {SUBJECTS.map((sb) => (
            <span key={sb.id} style={{ padding: "4px 10px", borderRadius: 999, background: `${sb.color}22`, border: `1.5px solid ${sb.color}88`, fontFamily: "Nunito", fontWeight: 700, fontSize: 11, color: sb.color === "#3C3489" ? "#A9A3F0" : sb.color }}>{sb.name}</span>
          ))}
        </div>
        <p style={{ fontFamily: "Nunito", fontWeight: 700, fontSize: 12, color: "#9C99AE", margin: "0 0 12px" }}>
          {subject ? "Évaluations passées" : "Brevets passés"} : {(stats && stats.count) || 0} · Meilleure note : {bestTxt}
        </p>
        <button onClick={start} className="press" style={{ width: "100%", padding: "15px 0", borderRadius: 16, border: "none", background: `linear-gradient(135deg, ${GOLD} 0%, #D85A30 100%)`, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #854F0B" }}>
          {subject ? "Lancer l'évaluation" : "Lancer le brevet blanc"}
        </button>
      </div>
    );
  }

  if (phase === "run") {
    const q = exam[i];
    const canSubmit = q.kind === "qcm" ? choice !== null : value.trim().length > 0;
    return (
      <div>
        <Header onBack={onBack} title={TITLE} color={GOLD} sfx={sfx} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: "#9C99AE" }}>Question {i + 1}/{exam.length}</p>
          <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 4, fontFamily: "Nunito", fontWeight: 800, fontSize: 12, color: GOLD }}><Clock size={13} /> {fmtTime(seconds)}</p>
        </div>
        <div style={{ height: 6, borderRadius: 4, background: "#FFFFFF14", overflow: "hidden", marginBottom: 14 }}>
          <div style={{ width: `${((i + 1) / exam.length) * 100}%`, height: "100%", background: GOLD, borderRadius: 4, transition: "width 0.4s cubic-bezier(.34,1.56,.64,1)" }} />
        </div>
        <div key={i} className="bounce-in" style={{ background: "#181822", border: `2px solid ${q.color}`, borderRadius: 18, padding: 18, marginBottom: 14 }}>
          <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 999, background: `${q.color}22`, border: `1.5px solid ${q.color}88`, fontFamily: "Nunito", fontWeight: 800, fontSize: 10.5, color: q.color === "#3C3489" ? "#A9A3F0" : q.color, marginBottom: 8 }}>{q.subjectName}</span>
          <p style={{ margin: 0, fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 15.5, color: "#F2F0FA" }}>{q.q}</p>
        </div>
        {q.kind === "qcm" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {q.choices.map((c, idx) => (
              <button key={idx} className="press" onClick={() => { sfx.tap(); setChoice(idx); }} style={{ textAlign: "left", padding: "13px 14px", borderRadius: 14, border: `2px solid ${choice === idx ? q.color : "#FFFFFF26"}`, background: choice === idx ? `${q.color}33` : "#181822", color: "#F2F0FA", fontFamily: "Nunito", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                {c}
              </button>
            ))}
          </div>
        ) : (
          <div>
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && canSubmit) next(false); }}
              placeholder={q.algebra ? "Ex : 6x² + 4x + 1 (x^2 marche aussi)" : q.numeric ? "Ta réponse (ex : 5 ou 5,2)" : "Tape ta réponse..."}
              style={{ width: "100%", boxSizing: "border-box", padding: "14px 16px", borderRadius: 14, fontFamily: "Nunito", fontSize: 15, border: `2px solid ${q.color}`, background: "#181822", color: "#F2F0FA", outline: "none" }}
            />
            {q.algebra && <MathKeypad color={q.color === "#3C3489" ? "#A9A3F0" : q.color} onKey={(k) => { setValue((v) => v + k); inputRef.current?.focus(); }} onDelete={() => setValue((v) => v.slice(0, -1))} />}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button onClick={() => next(true)} className="press" style={{ flex: 1, padding: "13px 0", borderRadius: 14, border: "2px solid #FFFFFF26", background: "#181822", color: "#9C99AE", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>Passer</button>
          <button onClick={() => next(false)} disabled={!canSubmit} className="press" style={{ flex: 2, padding: "13px 0", borderRadius: 14, border: "none", background: GOLD, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: canSubmit ? "pointer" : "default", opacity: canSubmit ? 1 : 0.5 }}>
            {i + 1 >= exam.length ? "Terminer" : "Valider"}
          </button>
        </div>
      </div>
    );
  }

  // phase === "result"
  const r = result;
  const weak = Object.values(r.bySubject).filter((b) => b.total > 0 && b.ok / b.total < 0.6);
  const missed = r.items.filter((it) => !it.ok);
  const answerShown = (it) => {
    if (it.ans === null || it.ans === undefined || it.ans === "") return "— (pas de réponse)";
    return it.q.kind === "qcm" ? it.q.choices[it.ans] : String(it.ans);
  };
  const correctShown = (q) => {
    if (q.kind === "qcm") return q.choices[q.a];
    const v = q.numeric ? q.answer : (q.answers ? q.answers[0] : q.answer);
    return typeof v === "number" ? fmtNote(v) : v;
  };
  return (
    <div style={{ position: "relative" }}>
      <Confetti />
      <Header onBack={onBack} title="Résultat" color={GOLD} sfx={sfx} />
      <div className="bounce-in" style={{ background: "#181822", border: `2px solid ${GOLD}`, borderRadius: 20, padding: 22, textAlign: "center", marginBottom: 14 }}>
        <span className="trophy-bounce"><Trophy size={38} color={GOLD} /></span>
        <p style={{ margin: "6px 0 0", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 42, color: "#F2F0FA", lineHeight: 1.1 }}>
          {fmtNote(r.note)}<span style={{ fontSize: 18, color: "#9C99AE" }}> / 20</span>
        </p>
        <p style={{ margin: "4px 0 0", fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 15, color: GOLD }}>{mentionFor(r.note)}</p>
        <p style={{ margin: "6px 0 0", fontFamily: "Nunito", fontWeight: 700, fontSize: 12, color: "#9C99AE" }}>{r.score}/{r.items.length} bonnes réponses · {fmtTime(r.time)} · +{r.xp} XP</p>
        <p style={{ margin: "8px 0 0", fontFamily: "Nunito", fontSize: 11, color: "#7B7990", lineHeight: 1.4 }}>Indicatif : le vrai brevet mélange contrôle continu et épreuves finales.</p>
      </div>
      <p style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, color: "#F2F0FA", margin: "0 0 8px" }}>Par matière</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
        {Object.values(r.bySubject).map((b) => {
          const pct = Math.round((b.ok / b.total) * 100);
          const c = b.color === "#3C3489" ? "#A9A3F0" : b.color;
          return (
            <div key={b.name}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Nunito", fontWeight: 700, fontSize: 12, color: c, marginBottom: 3 }}>
                <span>{b.name}</span><span>{b.ok}/{b.total}</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: "#FFFFFF14", overflow: "hidden" }}>
                <div style={{ width: barsOn ? `${pct}%` : "0%", height: "100%", background: c, borderRadius: 4, transition: "width 0.8s cubic-bezier(.34,1.56,.64,1)" }} />
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ background: weak.length ? "#3A1B14" : "#14261A", border: `2px solid ${weak.length ? "#D85A30" : "#639922"}`, borderRadius: 14, padding: "10px 14px", marginBottom: 14 }}>
        <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 700, fontSize: 13, color: weak.length ? "#F0A890" : "#9BD470", lineHeight: 1.5 }}>
          {weak.length ? `À retravailler en priorité : ${weak.map((b) => b.name).join(", ")} (moins de 60 % de réussite).` : "Aucune matière sous 60 % de réussite."}
        </p>
      </div>
      {missed.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <p style={{ fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 14, color: "#F2F0FA", margin: "0 0 8px" }}>Correction ({missed.length} à revoir)</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {missed.map((it, idx) => (
              <div key={idx} style={{ background: "#181822", border: "2px solid #FFFFFF1A", borderLeft: `4px solid ${it.q.color}`, borderRadius: 12, padding: "10px 12px" }}>
                <p style={{ margin: 0, fontFamily: "Nunito", fontWeight: 800, fontSize: 10.5, color: it.q.color === "#3C3489" ? "#A9A3F0" : it.q.color }}>{it.q.subjectName}</p>
                <p style={{ margin: "2px 0 6px", fontFamily: "'Baloo 2'", fontWeight: 700, fontSize: 13.5, color: "#F2F0FA" }}>{it.q.q}</p>
                <p style={{ margin: 0, fontFamily: "Nunito", fontSize: 12.5, color: "#E88F8F" }}>Ta réponse : {answerShown(it)}</p>
                <p style={{ margin: "2px 0 0", fontFamily: "Nunito", fontWeight: 700, fontSize: 12.5, color: "#9BD470" }}>Bonne réponse : {correctShown(it.q)}</p>
                {it.q.explain && <p style={{ margin: "2px 0 0", fontFamily: "Nunito", fontSize: 11.5, color: "#9C99AE" }}>{it.q.explain}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
      <button onClick={start} className="press" style={{ width: "100%", padding: "15px 0", borderRadius: 16, border: "none", background: `linear-gradient(135deg, ${GOLD} 0%, #D85A30 100%)`, color: "#fff", fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #854F0B", marginBottom: 10 }}>
        {subject ? "Nouvelle évaluation (questions différentes)" : "Nouveau brevet blanc (questions différentes)"}
      </button>
      <button onClick={() => { sfx.tap(); onBack(); }} className="press" style={{ width: "100%", padding: "13px 0", borderRadius: 14, border: "2px solid #FFFFFF26", background: "#181822", color: "#C9C6DA", fontFamily: "'Baloo 2'", fontWeight: 700, cursor: "pointer" }}>
        Retour à l'accueil
      </button>
    </div>
  );
}

export default function ReviseBrevet() {
  const sfx = useAudio();
  const [progress, setProgress] = useState({ xp: 0, streak: 0, lastVisit: null, completed: {} });
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("home");
  const [subject, setSubject] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [mode, setMode] = useState(null);
  const [game, setGame] = useState(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    window.storage.get("progress").then((r) => {
      let p = { xp: 0, streak: 0, lastVisit: null, completed: {} };
      if (r && r.value) {
        try { p = JSON.parse(r.value); } catch (e) {}
      }
      p = applyStreak(p);
      setProgress(p);
      setLoaded(true);
      saveProgress(p);
    }).catch(() => setLoaded(true));
  }, []);

  function finishBrevet({ xp, note, keys, subjectId }) {
    if (subjectId) {
      setProgress((prev) => {
        const b = (prev.evals && prev.evals[subjectId]) || { count: 0, best: null, last: null };
        const next = {
          ...prev,
          xp: prev.xp + xp,
          evals: { ...(prev.evals || {}), [subjectId]: { count: b.count + 1, best: b.best === null || b.best === undefined || note > b.best ? note : b.best, last: note } },
          seen: [...(prev.seen || []), ...keys].slice(-250),
        };
        saveProgress(next);
        return next;
      });
      return;
    }
    setProgress((prev) => {
      const b = prev.brevet || { count: 0, best: null, last: null };
      const next = {
        ...prev,
        xp: prev.xp + xp,
        brevet: { count: b.count + 1, best: b.best === null || b.best === undefined || note > b.best ? note : b.best, last: note },
        seen: [...(prev.seen || []), ...keys].slice(-250),
      };
      saveProgress(next);
      return next;
    });
  }

  function finishGame({ xp, score }) {
    const id = game.id;
    setProgress((prev) => {
      const st = (prev.games && prev.games[id]) || { plays: 0, best: 0 };
      const next = {
        ...prev,
        xp: prev.xp + xp,
        games: { ...(prev.games || {}), [id]: { plays: st.plays + 1, best: Math.max(st.best || 0, score) } },
      };
      saveProgress(next);
      return next;
    });
    setView("games");
  }

  function completeMode(xpGain) {
    setProgress((prev) => {
      const next = {
        ...prev,
        xp: prev.xp + xpGain,
        completed: {
          ...prev.completed,
          [chapter.id]: { ...(prev.completed[chapter.id] || {}), [mode.id]: true },
        },
      };
      saveProgress(next);
      return next;
    });
    setMode(null);
    setView("mode");
  }

  if (!loaded) return null;

  return (
    <div style={{ background: "#0D0D14", minHeight: "100vh", width: "100%", padding: "18px 0" }}>
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "0 18px", fontFamily: "Nunito", position: "relative" }}>
      <style>{`@import url('${FONT_URL}'); ${GLOBAL_CSS}`}</style>
      {view === "home" && (
        <Home progress={progress} onOpenSubject={(s) => { setSubject(s); setView("subject"); }} onOpenBrevet={() => setView("brevet")} onOpenGames={() => setView("games")} sfx={sfx} />
      )}
      {view === "games" && (
        <GamesRoom progress={progress} onBack={() => setView("home")} onPlay={(id, subj) => { setGame({ id, subjectId: subj }); setView("game"); }} sfx={sfx} />
      )}
      {view === "game" && game && (
        <GameScreen key={game.id + String(game.subjectId)} gameId={game.id} subjectId={game.subjectId} progress={progress} onBack={() => setView("games")} onFinish={finishGame} sfx={sfx} />
      )}
      {view === "brevet" && (
        <BrevetBlanc progress={progress} onBack={() => setView("home")} onFinish={finishBrevet} sfx={sfx} />
      )}
      {view === "eval" && subject && (
        <BrevetBlanc key={subject.id} subject={subject} progress={progress} onBack={() => setView("subject")} onFinish={finishBrevet} sfx={sfx} />
      )}
      {view === "subject" && subject && (
        <SubjectScreen subject={subject} progress={progress} onBack={() => setView("home")} onOpenChapter={(c) => { setChapter(c); setView("mode"); }} onOpenEval={() => setView("eval")} sfx={sfx} />
      )}
      {view === "mode" && subject && chapter && (
        <ModeScreen subject={subject} chapter={chapter} progress={progress} onBack={() => setView("subject")} onOpenMode={(m) => { setMode(m); setView("play"); }} sfx={sfx} />
      )}
      {view === "play" && mode?.id === "lesson" && (
        <LessonMode subject={subject} chapter={chapter} onBack={() => setView("mode")} onComplete={completeMode} sfx={sfx} />
      )}
      {view === "play" && mode?.id === "quiz" && (
        <QuizMode subject={subject} chapter={chapter} onBack={() => setView("mode")} onComplete={completeMode} sfx={sfx} />
      )}
      {view === "play" && mode?.id === "flashcards" && (
        <FlashcardMode subject={subject} chapter={chapter} onBack={() => setView("mode")} onComplete={completeMode} sfx={sfx} />
      )}
      {view === "play" && mode?.id === "minigame" && (
        <MiniGameMode subject={subject} chapter={chapter} onBack={() => setView("mode")} onComplete={completeMode} sfx={sfx} />
      )}
      {view === "play" && mode?.id === "freetext" && (
        <FreeTextMode subject={subject} chapter={chapter} onBack={() => setView("mode")} onComplete={completeMode} sfx={sfx} />
      )}
      </div>
    </div>
  );
}
