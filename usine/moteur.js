// Rejoue un incident enregistré par simulation/export_web.py avec les mêmes règles que network_sim.py.
// tests/test_web.py compare ce fichier au simulateur Python.
const TAILLES = [100, 250, 500, 1000];
const INCIDENTS = [];
let MESURES = null;
function ajouterIncident(d) { INCIDENTS.push(d); }
function ajouterMesures(d) { MESURES = d; }

function lireArrivees(incident, reseau, messages) {
  const plat = incident.arrivees[reseau][messages], paquets = [];
  let t = 0;
  for (let i = 0; i < plat.length; i += 3) {
    t += plat[i];
    const code = plat[i + 1];
    paquets.push({ id: i / 3, t: t / 1000, octets: TAILLES[code & 3], alarme: code >> 2 & 1, radio: code >> 3 & 1, gigue: plat[i + 2] / 10 });
  }
  return paquets;
}

class Rejeu {
  // ordre : fifo, priority, slicing, wfq, ou manuel (la personne tient le levier)
  constructor({ incident, reseau, messages = 5, ordre = "priority", places = 50, debit = 1 }) {
    Object.assign(this, { ordre, places, part: 0.5 });
    const r = MESURES.reseaux[reseau];
    this.bitsParMs = r.debit * debit * 1000;
    this.delai = r.delai;
    this.arrivees = lireArrivees(incident, reseau, messages);
    this.suivant = 0;
    this.t = 0;
    this.files = [[], []];                                     // 0 : ordinaire, 1 : alarmes
    this.enCours = ordre === "slicing" ? [null, null] : [null];
    this.compteur = [0, 0];                                    // WFQ : service déjà reçu par chaque classe
    this.virtuel = 0;
    this.levier = 1;
    this.directe = [-1, -1];
    this.arrives = [0, 0];
    this.perdus = [0, 0];
    this.radio = [0, 0];
    this.pire = 0;                                             // latence de la dernière alarme reçue
    this.journal = [];
  }

  accepte(p) {
    if (p.radio) return false;
    const [ordinaire, alarmes] = this.files, occupe = this.enCours[0] ? 1 : 0;
    if (this.ordre === "fifo") return ordinaire.length + alarmes.length + occupe < 2 * this.places;   // file commune
    // Un message servi dès son arrivée compte encore parmi ceux qui attendent pour les messages du même
    // instant : c'est la règle du simulateur.
    const attente = this.files[p.alarme].length + (this.directe[p.alarme] === p.t ? 1 : 0);
    if (this.ordre === "wfq" || this.ordre === "manuel") return attente < this.places;
    if (this.ordre === "slicing") return this.files[p.alarme].length + (this.enCours[p.alarme] ? 1 : 0) < this.places;
    return (p.alarme ? attente : ordinaire.length + alarmes.length) + occupe < this.places;
  }

  classeSuivante(serveur) {
    const [ordinaire, alarmes] = this.files;
    if (this.ordre === "slicing") return this.files[serveur].length ? serveur : -1;
    if (!ordinaire.length && !alarmes.length) return -1;
    if (!ordinaire.length) return 1;
    if (!alarmes.length) return 0;
    if (this.ordre === "fifo") return alarmes[0].id < ordinaire[0].id ? 1 : 0;
    if (this.ordre === "wfq") return this.compteur[1] <= this.compteur[0] ? 1 : 0;
    return this.ordre === "manuel" ? this.levier : 1;
  }

  demarre(serveur) {
    const c = this.classeSuivante(serveur);
    if (c < 0) return;
    const p = this.files[c].shift();
    p.fin = this.t + p.octets * 8 / (this.bitsParMs * (this.ordre === "slicing" ? this.part : 1));
    this.virtuel = this.compteur[c];
    this.enCours[serveur] = p;
  }

  termine(serveur) {
    const p = this.enCours[serveur];
    this.t = p.fin;
    this.enCours[serveur] = null;
    this.compteur[p.alarme] += p.octets / this.part;
    if (p.alarme) this.pire = Math.max(this.pire, p.fin - p.t + this.delai + p.gigue);
    this.journal.push({ t: this.t, sorte: "transmis", p });
    this.demarre(serveur);
  }

  arrive(p) {
    this.t = p.t;
    this.suivant++;
    this.arrives[p.alarme]++;
    if (!this.accepte(p)) {
      this.perdus[p.alarme]++;
      if (p.radio) this.radio[p.alarme]++;
      this.journal.push({ t: p.t, sorte: p.radio ? "radio" : "deborde", p });
      return;
    }
    if (!this.files[p.alarme].length) this.compteur[p.alarme] = Math.max(this.compteur[p.alarme], this.virtuel);
    this.files[p.alarme].push(p);
    const serveur = this.ordre === "slicing" ? p.alarme : 0;
    if (!this.enCours[serveur]) {
      this.demarre(serveur);
      this.directe[p.alarme] = p.t;
    }
  }

  // Avance jusqu'à l'instant donné (ms), ou jusqu'à la fin avec Infinity.
  jusqua(instant) {
    for (;;) {
      let s = 0;
      this.enCours.forEach((p, i) => { if (p && (!this.enCours[s] || p.fin < this.enCours[s].fin)) s = i; });
      const fin = this.enCours[s] ? this.enCours[s].fin : Infinity, p = this.arrivees[this.suivant], debut = p ? p.t : Infinity;
      const prochain = Math.min(fin, debut);
      if (prochain === Infinity || prochain > instant) break;
      if (fin <= debut) this.termine(s); else this.arrive(p);
    }
    if (instant < Infinity) this.t = instant;
    return this;
  }

  get tauxPerdu() { return 100 * this.perdus[1] / this.arrives[1]; }
}

// Défi, manche 2 : ce que coûte un plan, et le meilleur plan possible avec un budget.
const PLACES = [50, 100, 200, 400, 800, 1600];
const PRIX_DEBIT = 4;
const cout = p => PLACES.indexOf(p.places) + (5 - p.messages) + (p.debit === 2 ? PRIX_DEBIT : 0);
// Moins d'alarmes débordées d'abord (la radio ne dépend pas du plan) ; à égalité, faire attendre moins la dernière.
const mieux = (a, b) => a.debordes - b.debordes || a.pire - b.pire;
function meilleurPlan(incident, reseau, budget) {
  const plans = [];
  for (const places of PLACES) for (const messages of [1, 2, 3, 4, 5]) for (const debit of [1, 2]) {
    const plan = { places, messages, debit };
    if (cout(plan) > budget) continue;
    const r = new Rejeu({ incident, reseau, ordre: "manuel", ...plan }).jusqua(Infinity);
    plans.push({ ...plan, debordes: r.perdus[1] - r.radio[1], pire: r.pire });
  }
  return plans.sort(mieux)[0];
}
if (typeof module !== "undefined") module.exports = { Rejeu, INCIDENTS, ajouterIncident, ajouterMesures, meilleurPlan, mieux, cout };
