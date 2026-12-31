// Commandes, déroulement du temps et résultats. Les règles du réseau sont dans moteur.js, les scènes dans dessin.js.
{
  const $ = s => document.querySelector(s);
  const ORDRES = { fifo: "Premier arrivé", priority: "Alarmes d'abord", slicing: "Deux tuyaux séparés", wfq: "Partage équitable" };
  const BUDGET = 6, CIBLE_MS = 100, DEPART = { reseau: "5G-like", messages: 5, places: 50, debit: 1, ordre: "priority" };
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const pour100 = v => `${v.toLocaleString("fr-FR", { maximumFractionDigits: v < 10 ? 1 : 0 })} %`;
  const pluriel = (n, mot) => `${nombre(n)} ${mot}${n > 1 ? "s" : ""}`;

  const etat = {
    usine: { vue: "usine", reglage: { ...DEPART }, incident: 0, machine: 1 },
    defi: { vue: "defi", reglage: { ...DEPART, ordre: "manuel" }, incident: 0, machine: 1, manche: 1 },
  };
  const essais = [];
  let s = etat.usine, aRedessiner = true;
  $("#ordres").innerHTML = Object.entries(ORDRES).map(([v, n]) => `<label><input type="radio" name="ordre" value="${v}"><span>${n}</span></label>`).join("");

  // ---------- déroulement ----------
  const incident = () => INCIDENTS[s.incident], reseau = () => MESURES.reseaux[s.reglage.reseau];
  const nouveauRejeu = (reglage = s.reglage) => new Rejeu({ incident: incident(), ...reglage });
  function preparerIncident() {
    s.rejeu = nouveauRejeu();
    s.t = incident().debut_ms - 25;
    s.rejeu.jusqua(s.t);
    s.phase = "pret";
    s.horloge ??= 0;
    afficher();
  }
  function lancer() {
    preparerIncident();
    s.phase = "joue";
    afficher();
    $("#scene").scrollIntoView({ block: "nearest" });
    if (calme.matches) terminer();
  }
  function terminer() {
    if (s.phase === "pret") preparerIncident();
    s.rejeu.jusqua(Infinity);
    s.t = Math.max(s.t, s.rejeu.t);
    s.phase = "fini";
    if (s.vue === "usine") ranger();
    afficher();
    $("#annonce").textContent = `Incident terminé. ${$("#resultat").innerText}`;
  }
  const finAlarmes = () => s.t > incident().debut_ms + 45 && !s.rejeu.files[1].length && !s.rejeu.enCours.some(p => p?.alarme);
  // Le temps est très ralenti pendant que la rafale arrive, puis un peu moins pendant que la file se vide.
  const vitesse = () => (s.t < incident().debut_ms + s.reglage.messages * 10 + 20 ? .014 : .075);

  // ---------- affichage ----------
  const bocal = () => (s.vue === "usine" ? "Taille du bocal" : "Lampes par tableau");
  const debordees = r => r.perdus[1] - r.radio[1];
  const reussi = r => debordees(r) === 0 && r.pire < CIBLE_MS;

  function afficher() {
    const r = s.reglage, defi = s.vue === "defi", libre = !defi || s.manche === 2;
    document.body.dataset.vue = s.vue;
    document.body.dataset.phase = s.phase;
    document.querySelectorAll("nav button").forEach(b => (b.dataset.vue === s.vue ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
    const visible = { usine: !defi, defi, manche2: defi && s.manche === 2, libre: true, reglable: libre };
    document.querySelectorAll("[data-si]").forEach(e => { e.hidden = !visible[e.dataset.si]; });
    $("#titre").textContent = !defi ? "Cassez une machine. Où finissent ses alarmes ?" : s.manche === 1 ? "Vous tenez le standard. Sauvez les alarmes." : "Six crédits pour refaire le standard.";
    $("#mission").textContent = !defi
      ? `Chaque capsule rouge est un vrai message du simulateur. Votre mission : aucune alarme par terre, et la dernière reçue en moins de ${CIBLE_MS} ms.`
      : s.manche === 1 ? "Une lampe allumée est un message qui attend. Quand le tableau est plein, l'appel est perdu. Basculez le levier pendant l'incident (flèches ↑ et ↓)."
        : "Doubler les lampes coûte 1 crédit, retirer un message par capteur 1 crédit, doubler le débit 4 crédits. Perdez le moins d'alarmes, puis faites attendre la dernière le moins possible.";
    $("#lancer").textContent = s.phase === "joue" ? "Recommencer" : defi ? "Prendre mon poste" : "Casser une machine";
    $("#nomPlaces").textContent = bocal();
    $("#places").value = PLACES.indexOf(r.places);
    $("#oPlaces").textContent = pluriel(r.places, defi ? "lampe" : "place");
    $("#places").setAttribute("aria-valuetext", $("#oPlaces").textContent);
    $("#messages").value = $("#oMessages").textContent = r.messages;
    for (const n of ["reseau", "debit", "ordre"]) document.querySelectorAll(`[name=${n}]`).forEach(i => { i.checked = i.value === String(r[n]); });
    document.querySelectorAll("[data-levier]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.levier === s.rejeu.levier));
    if (visible.manche2) {
      const pris = cout(r);
      $("#credits").innerHTML = `<b>Crédits restants : ${BUDGET - pris}</b>${Array.from({ length: BUDGET }, (_, i) => `<i class="${i < BUDGET - pris ? "" : "pris"}"></i>`).join("")}`;
    }
    $("#resultat").innerHTML = s.phase === "fini" ? resultat() : s.phase === "joue" ? enDirect() : avant();
    $("#scene").setAttribute("aria-label", defi ? `Standard téléphonique : ${pluriel(r.places, "lampe")} par tableau.` : `Usine : trois machines reliées par des tubes à un bocal de ${pluriel(r.places, "place")}, puis à la salle de contrôle.`);
    afficherEssais();
    aRedessiner = true;
  }
  function avant() {
    const n = reseau(), total = n.touches * s.reglage.messages, duree = s.reglage.messages === 1 ? "au même instant" : `en ${s.reglage.messages * 10 - 10} ms`;
    return `<p><b>Incident ${s.incident + 1} sur ${INCIDENTS.length}.</b> L'usine compte ${n.capteurs} capteurs. ${n.touches} vont crier ensemble : ${pluriel(total, "alarme")} ${duree}.</p><p class="note">Le trafic ordinaire continue pendant ce temps.</p>`;
  }
  const enDirect = () => `<p>Alarmes perdues</p><div class="chiffre" id="direct">0</div><p class="note">Le temps est ralenti environ 70 fois pendant l'alerte, puis 13 fois.</p>`;

  function resultat() {
    const r = s.rejeu, g = s.reglage, radio = r.radio[1];
    const tete = `<div class="chiffre">${pour100(r.tauxPerdu)}</div><p>des alarmes perdues : ${nombre(r.perdus[1])} sur ${nombre(r.arrives[1])}${radio ? `, dont ${radio} par la radio` : ""}. La dernière alarme reçue arrive ${Math.round(r.pire)} ms après son envoi.</p>`;
    return tete + (s.vue === "usine" ? conseil(r, g) : s.manche === 1 ? bilanLevier(r, g) : bilanBudget(r, g));
  }
  function conseil(r, g) {
    const besoin = reseau().places[`${g.messages}x${g.debit}`], places = g.ordre === "fifo" ? 2 * g.places : g.places;
    let t;
    if (reussi(r)) t = `<p class="reussi"><b>Mission réussie.</b> Assez de place, et peu de messages : voilà ce qui protège une alarme.</p>`;
    else if (debordees(r) > 0) t = g.ordre === "slicing" || g.ordre === "wfq" || places < besoin
      ? `<p><b>Le bocal est trop petit.</b> Pour cette rafale, la formule de files d'attente demande environ ${nombre(besoin)} places quand les alarmes passent en premier ; il y en a ${nombre(places)}. Changer l'ordre de passage n'y suffit pas.</p>`
      : `<p><b>Ça déborde encore un peu.</b> Agrandissez le bocal, ou demandez moins de messages par capteur.</p>`;
    else t = `<p><b>Plus rien ne tombe, mais la dernière alarme attend trop.</b> ${g.messages > 1 ? "Un grand bocal garde tout, il ne va pas plus vite. Demandez moins de messages par capteur." : g.debit === 1 ? "Doublez le débit du tube de sortie." : "Faites passer les alarmes en premier."}</p>`;
    const moyenne = MESURES.pertes[[g.reseau, g.ordre, g.places, g.messages, g.debit].join("|")];
    return t + (moyenne == null ? "" : `<p class="note">En moyenne, sur 8 simulations de 20 s, le projet mesure ${pour100(moyenne)} de pertes avec ce réglage.</p>`);
  }
  function barres(lignes) {
    return `<div class="barres">${lignes.map(([nom, v], i) => `<${i ? "span" : "b"}>${nom}</${i ? "span" : "b"}><i style="width:${Math.min(100, v)}%"></i><span>${pour100(v)}</span>`).join("")}</div>`;
  }
  function bilanLevier(r, g) {
    const autres = ["priority", "wfq", "fifo"].map(o => [ORDRES[o], nouveauRejeu({ ...g, ordre: o }).jusqua(Infinity).tauxPerdu]);
    return `${barres([["Vous", r.tauxPerdu], ...autres])}<p><b>Personne ne sauve les alarmes avec un levier.</b> Elles se bousculent entre elles, et il n'y a que ${g.places} lampes. Il faut changer le standard lui-même.</p><button class="bouton principal" type="button" id="manche2">Passer à la manche 2</button>`;
  }
  function bilanBudget(r, g) {
    const m = meilleurPlan(incident(), g.reseau, BUDGET), moi = { debordes: debordees(r), pire: r.pire }, egal = moi.debordes === m.debordes && moi.pire < m.pire + 3;
    return egal ? `<p class="reussi"><b>Meilleur plan possible.</b> Avec ${BUDGET} crédits, on ne peut pas faire mieux sur cet incident.</p><button class="bouton" type="button" id="manche1">Rejouer la manche 1</button>`
      : `<p>${moi.debordes ? `<b>${pluriel(moi.debordes, "alarme")} sans place.</b>` : "<b>Aucune alarme sans place, bravo.</b>"} Un autre plan à ${BUDGET} crédits ou moins ${m.debordes < moi.debordes ? `n'en laisse ${m.debordes ? `que ${m.debordes}` : "aucune"}, et la dernière arrive` : "fait arriver la dernière alarme"} en ${Math.round(m.pire)} ms.</p><button class="bouton" type="button" id="solution">Montrer ce plan</button>`;
  }

  // ---------- essais ----------
  function ranger() {
    const r = s.rejeu, g = s.reglage, cle = [s.incident, ...Object.values(g)].join("|"), i = essais.findIndex(e => e.cle === cle);
    if (i >= 0) essais.splice(i, 1);
    essais.unshift({ cle, incident: s.incident, reglage: { ...g }, perdu: r.tauxPerdu, pire: r.pire, bon: reussi(r) });
    essais.length = Math.min(essais.length, 8);
  }
  function afficherEssais() {
    $("#essais").innerHTML = essais.map((e, i) => {
      const cote = 16 + Math.sqrt(e.reglage.places) * 1.15, g = e.reglage;
      return `<button type="button" class="essai${e.bon ? " bon" : ""}" data-essai="${i}" title="Reprendre ce réglage"><b>${e.bon ? "✓ " : ""}${pour100(e.perdu)}</b>${Math.round(e.pire)} ms, ${g.reseau.slice(0, -5)}${g.debit === 2 ? " ×2" : ""}<br>${nombre(g.places)} pl., ${g.messages} msg<br>${ORDRES[g.ordre]}<span class="pot" style="width:${cote * 1.35}px;height:${cote}px"><i style="height:${Math.min(100, Math.max(4, 100 - e.perdu))}%"></i></span></button>`;
    }).join("") || "<p>Chaque incident terminé laisse ici un bocal, rempli de la part d'alarmes sauvées. Touchez-le pour reprendre ses réglages.</p>";
  }

  // ---------- commandes ----------
  function regler(changement) {
    const futur = { ...s.reglage, ...changement };
    if (s.vue === "defi" && s.manche === 2 && cout(futur) > BUDGET) {
      afficher();
      $("#annonce").textContent = "Pas assez de crédits pour ce réglage.";
      $("#credits b").textContent = `Pas assez de crédits (il en reste ${BUDGET - cout(s.reglage)})`;
      return;
    }
    s.reglage = futur;
    preparerIncident();
  }
  function changerManche(n) {
    s.manche = n;
    s.reglage = { ...DEPART, ordre: "manuel", reseau: s.reglage.reseau };
    preparerIncident();
    scrollTo({ top: 0 });
  }
  function levier(v) { s.rejeu.levier = v; document.querySelectorAll("[data-levier]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.levier === v)); aRedessiner = true; }
  function vue(v) {
    if (s.phase === "joue") preparerIncident();
    s = etat[v];
    if (!s.rejeu) preparerIncident(); else afficher();
    history.replaceState(null, "", v === "defi" ? "#defi" : location.pathname + location.search);
  }

  $("#commandes").addEventListener("submit", e => e.preventDefault());
  $("#commandes").addEventListener("input", e => {
    const { id, name, value } = e.target;
    if (id === "places") regler({ places: PLACES[value] });
    else if (id === "messages") regler({ messages: +value });
    else if (name) regler({ [name]: name === "debit" ? +value : value });
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.vue) vue(b.dataset.vue);
    else if (b.dataset.levier) levier(+b.dataset.levier);
    else if (b.dataset.essai) { const x = essais[b.dataset.essai]; s.incident = x.incident; s.reglage = { ...x.reglage }; preparerIncident(); $("#scene").scrollIntoView({ block: "nearest" }); }
    else if (b.id === "lancer") lancer();
    else if (b.id === "fin") terminer();
    else if (b.id === "autre") { s.incident = (s.incident + 1) % INCIDENTS.length; preparerIncident(); }
    else if (b.id === "manche2") changerManche(2);
    else if (b.id === "manche1") changerManche(1);
    else if (b.id === "solution") { const { places, messages, debit } = meilleurPlan(incident(), s.reglage.reseau, BUDGET); regler({ places, messages, debit }); terminer(); }
  });
  addEventListener("keydown", e => {
    if (s.vue !== "defi" || !["ArrowUp", "ArrowDown"].includes(e.key) || e.target.matches("input")) return;
    e.preventDefault();
    levier(e.key === "ArrowUp" ? 1 : 0);
  });

  // toucher une machine, tirer la poignée du bocal, basculer le levier dessiné
  const scene = $("#scene");
  const position = e => { const r = scene.getBoundingClientRect(), k = (r.width < 700 ? 600 : 1200) / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const machineSous = ([x, y]) => zones.machines.findIndex(m => Math.abs(x - m.x) < 62 && y < m.y + 6 && y > m.y - 140);
  const surPoignee = ([x, y]) => s.vue === "usine" && s.phase !== "joue" && Math.hypot(x - zones.poignee.x, y - zones.poignee.y) < 30;
  const surLevier = ([x, y]) => (etroit ? x < 160 && y > 438 : x > 936 && y < 280);
  let tire = null;
  scene.addEventListener("pointerdown", e => { if (surPoignee(position(e))) { tire = { ...zones.poignee }; scene.setPointerCapture(e.pointerId); e.preventDefault(); } });
  scene.addEventListener("touchstart", e => { if (surPoignee(position(e.touches[0]))) e.preventDefault(); }, { passive: false });
  scene.addEventListener("pointermove", e => {
    const p = position(e);
    scene.style.cursor = tire || surPoignee(p) ? "nwse-resize" : (s.vue === "usine" ? machineSous(p) >= 0 : surLevier(p)) ? "pointer" : "";
    if (!tire) return;
    const largeur = q => { const f = formeBocal(s.reglage.ordre === "fifo" ? 2 * q : q); return f.colonnes * caseBocal(f) + 20; };
    const voulu = p[0] - tire.bx, q = PLACES.reduce((a, b) => (Math.abs(largeur(b) - voulu) < Math.abs(largeur(a) - voulu) ? b : a));
    if (q !== s.reglage.places) regler({ places: q });
  });
  let aTire = false;
  for (const n of ["pointerup", "pointercancel"]) scene.addEventListener(n, () => { aTire = !!tire; tire = null; });
  scene.addEventListener("click", e => {
    if (aTire) { aTire = false; return; }
    const p = position(e), m = machineSous(p);
    if (s.vue === "usine" && m >= 0) { s.machine = m; lancer(); }
    if (s.vue === "defi" && surLevier(p)) levier(1 - s.rejeu.levier);
  });
  addEventListener("resize", () => { aRedessiner = true; });

  // ---------- horloge ----------
  let avantImage = 0;
  function image(maintenant) {
    const ecoule = Math.min(60, maintenant - avantImage);
    avantImage = maintenant;
    if (s.phase === "joue") {
      s.t += ecoule * vitesse();
      s.rejeu.jusqua(s.t);
      const direct = $("#direct"), n = nombre(s.rejeu.perdus[1]);
      if (direct && direct.textContent !== n) direct.textContent = n;
      if (finAlarmes()) terminer();
      aRedessiner = true;
    } else if (s.vue === "usine" && !calme.matches) aRedessiner = true;   // les machines tournent
    if (!calme.matches) s.horloge += ecoule * .06;
    if (aRedessiner) { preparer(scene); (s.vue === "usine" ? dessinerUsine : dessinerStandard)(s); aRedessiner = false; }
    requestAnimationFrame(image);
  }
  vue(location.hash === "#defi" ? "defi" : "usine");
  requestAnimationFrame(image);
}
