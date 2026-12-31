// Les deux scènes. Elles ne calculent rien : elles montrent l'état d'un Rejeu à l'instant s.t.
const PALETTE = { mur: "#2a7a75", murHaut: "#1f625e", laiton: "#c9973f", reflet: "#e9c67c", alarme: "#e02d1c", ordinaire: "#fff6dc" };
const hasard = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const nombre = n => n.toLocaleString("fr-FR");

let c, L, H, etroit, police;   // contexte, largeur et hauteur du dessin, écran étroit, police de la page
function preparer(canvas) {
  const largeur = canvas.clientWidth, densite = Math.min(devicePixelRatio || 1, 2);
  etroit = largeur < 700;
  L = etroit ? 600 : 1200;
  H = etroit ? 660 : 440;
  const l = Math.round(largeur * densite), h = Math.round(largeur * H / L * densite);
  if (canvas.width !== l || canvas.height !== h) { canvas.width = l; canvas.height = h; canvas.style.height = `${h / densite}px`; }
  c = canvas.getContext("2d");
  c.setTransform(l / L, 0, 0, l / L, 0, 0);
  c.lineCap = c.lineJoin = "round";
  police = getComputedStyle(document.body).fontFamily;
}
const boite = (x, y, l, h, couleur, r = 0) => { c.fillStyle = couleur; c.beginPath(); c.roundRect(x, y, l, h, r); c.fill(); };
const disque = (x, y, r, couleur) => { c.fillStyle = couleur; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const chemin = points => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
const trait = (points, couleur, epaisseur) => { chemin(points); c.strokeStyle = couleur; c.lineWidth = epaisseur; c.stroke(); };
const forme = (points, couleur) => { chemin(points); c.closePath(); c.fillStyle = couleur; c.fill(); };
const tube = points => { trait(points, PALETTE.laiton, 14); trait(points, PALETTE.reflet, 5); };
const texte = (t, x, y, taille, couleur, cote = "left", graisse = "bold") => {
  c.font = `${graisse} ${etroit ? taille * 1.35 : taille}px ${police}`; c.fillStyle = couleur; c.textAlign = cote; c.fillText(t, x, y);
};
function surChemin(points, u) {   // position à la fraction u (0 à 1) d'un chemin
  const longueurs = points.slice(1).map((q, i) => Math.hypot(q[0] - points[i][0], q[1] - points[i][1]));
  let reste = u * longueurs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < longueurs.length; i++) {
    if (reste <= longueurs[i] || i === longueurs.length - 1) {
      const f = longueurs[i] ? reste / longueurs[i] : 0;
      return [0, 1].map(k => points[i][k] + (points[i + 1][k] - points[i][k]) * f);
    }
    reste -= longueurs[i];
  }
}

// ---------- L'usine ----------
const VOL = 22;   // durée du trajet dans un tube, en ms simulées
const formeBocal = n => { const colonnes = Math.max(10, Math.ceil(Math.sqrt(n * (etroit ? 2 : 1.9)))); return { colonnes, rangs: Math.ceil(n / colonnes) }; };
const caseBocal = f => Math.min(etroit ? 7.4 : 7.6, (etroit ? 240 : 212) / f.rangs, (etroit ? 370 : 470) / f.colonnes);
const zones = { machines: [], poignee: null };   // ce que l'on peut toucher

function presse(x, y, t) {
  boite(x - 50, y - 96, 100, 96, "#e2a72e", 8); boite(x - 50, y - 96, 100, 16, "#f2c45c", 8);
  boite(x - 26, y - 70, 52, 44, "#5b3d12", 4); boite(x - 18, y - 70, 36, 16 + 10 * Math.abs(Math.sin(t / 60)), "#cfd6d3", 2);
  boite(x - 34, y - 14, 68, 14, "#7b5417");
}
function pompe(x, y, t) {
  boite(x - 52, y - 60, 104, 60, "#d9603f", 10); disque(x - 12, y - 74, 30, "#e87d5b"); disque(x - 12, y - 74, 19, "#7c2d1a");
  trait([[x - 12, y - 74], [x - 12 + 15 * Math.cos(t / 40), y - 74 + 15 * Math.sin(t / 40)]], "#ffd9c8", 5);
  boite(x + 24, y - 92, 22, 34, "#b84a2c", 4);
}
function robot(x, y, t) {
  boite(x - 42, y - 24, 84, 24, "#3d4f8f", 5); disque(x - 8, y - 32, 16, "#5a70c0");
  const a = -1.1 + .25 * Math.sin(t / 80), coude = [x - 8 + 58 * Math.cos(a), y - 32 + 58 * Math.sin(a)];
  trait([[x - 8, y - 32], coude], "#5a70c0", 14); trait([coude, [coude[0] + 22, coude[1] + 22]], "#8296e0", 10);
}
function sirene(x, y, t, active) {
  boite(x - 9, y - 126, 18, 14, "#fff"); disque(x, y - 126, 12 + (active ? 3 * Math.sin(t / 9) : 0), "#ff3a26");
  forme([[x + 20, y - 130], [x + 34, y - 138], [x + 34, y - 114]], "#ffd34d");
}

function dessinerUsine(s) {
  const r = s.rejeu, t = s.t, sol = H - 56, tuyau = etroit ? 64 : 62, bx = etroit ? 200 : 500, enCours = s.phase === "joue";
  boite(0, 0, L, H, PALETTE.mur); boite(0, 0, L, H * .12, PALETTE.murHaut);
  for (let i = 0; i < L / 120; i++) boite(i * 120 + 58, 0, 5, sol, "#24706b");
  boite(0, sol, L, 56, "#8d4a34");
  for (let i = 0; i < L / 60 + 1; i++) trait([[i * 60, sol], [i * 60 - 24, H]], "#7a3e2b", 3);
  boite(0, sol - 5, L, 6, "#6b3424");

  // machines et tubes d'arrivée
  zones.machines = (etroit ? [[70, 300], [70, 470], [70, sol]] : [[90, sol], [215, sol], [340, sol]]).map(([x, y]) => ({ x, y }));
  if (etroit) zones.machines.slice(0, 2).forEach(m => boite(0, m.y, 140, 9, "#174b48"));
  zones.machines.forEach((m, i) => {
    const cassee = s.phase !== "pret" && i === s.machine, x = m.x + (cassee && enCours ? Math.sin(t * 1.6) * 2.5 : 0);
    tube([[m.x + 36, m.y - 80], [m.x + 36, tuyau], [bx + 40, tuyau]]);
    [presse, pompe, robot][i](x, m.y, s.horloge + i * 90);
    if (cassee) sirene(x, m.y, t, enCours);
  });

  // bocal : chaque case est une place de mémoire
  const commun = r.ordre === "fifo", places = commun ? 2 * r.places : r.places, f = formeBocal(places), k = caseBocal(f);
  const bl = f.colonnes * k + 14, bh = f.rangs * k + 10;
  const by = etroit ? 100 + f.rangs * k + 22 : Math.min(322, Math.max(106, 210 - bh / 2) + bh), haut = by - bh;
  tube([[bx + 40, tuyau], [bx + 40, haut - 14]]);
  boite(bx - 6, haut, bl + 12, bh + 8, "#cfeee855", 10); boite(bx - 10, by + 4, bl + 20, 12, PALETTE.laiton, 5);
  const file = commun ? [...r.files[0], ...r.files[1]].sort((a, b) => a.id - b.id) : r.files[1];
  file.forEach((p, i) => boite(bx + 7 + (i % f.colonnes) * k, by - (Math.floor(i / f.colonnes) + 1) * k, k * .82, k * .8, p.alarme ? PALETTE.alarme : PALETTE.ordinaire, k * .32));
  c.strokeStyle = "#e9fffb"; c.lineWidth = 3; c.beginPath(); c.roundRect(bx - 6, haut, bl + 12, bh + 8, 10); c.stroke();
  texte(`${nombre(file.length)} / ${nombre(places)} places`, bx + 66, haut - 12, 17, file.length >= places * .97 ? "#ffd34d" : "#fff");

  // tube de sortie et salle de contrôle
  const sx = etroit ? Math.min(bx + bl - 14, 430) : bx + bl - 14, sy = sol - 60, cx = etroit ? L - 74 : L - 120, cl = etroit ? 120 : 164;
  const sortie = [[sx, by + 18], [sx, sy], [cx - 46, sy]];
  if (s.reglage.debit === 2) trait(sortie, PALETTE.laiton, 26);
  tube(sortie);
  boite(cx - 52, sol - 150, cl, 150, "#f3e7c6", 6); boite(cx - 52, sol - 150, cl, 30, "#17504d", 6); texte("Contrôle", cx - 42, sol - 129, 16, "#fff");
  const recents = r.journal.slice(-60).filter(e => e.sorte === "transmis" && t - e.t < VOL);
  disque(cx + 8, sol - 79, 14, "#2b1b14"); boite(cx - 10, sol - 58, 36, 58, "#c9973f", 10); disque(cx + 8, sol - 71, 12, "#a66e4a");
  boite(cx - 46, sol - 34, cl - 14, 34, "#17504d", 3); disque(cx + 42, sol - 44, 8, recents.some(e => e.p.alarme && t - e.t > VOL - 8) ? "#ff3a26" : "#7d9b95");
  for (const e of recents) { const [x, y] = surChemin(sortie, (t - e.t) / VOL); boite(x - 7, y - 4, 14, 9, e.p.alarme ? PALETTE.alarme : PALETTE.ordinaire, 4); }

  // messages en route vers le bocal
  for (let i = r.suivant; i < r.arrivees.length && r.arrivees[i].t < t + VOL; i++) {
    const p = r.arrivees[i], m = zones.machines[p.alarme ? s.machine : i % 3], u = 1 - (p.t - t) / VOL + (p.alarme ? (hasard(i) - .5) * .5 : 0);
    if (u <= 0 || u >= 1) continue;
    const [x, y] = surChemin([[m.x + 36, m.y - 80], [m.x + 36, tuyau], [bx + 40, tuyau], [bx + 40, haut]], u);
    boite(x - 5 + (hasard(i) - .5) * 9, y - 4 + (hasard(i + 9) - .5) * 7, 11, 8, p.alarme ? PALETTE.alarme : PALETTE.ordinaire, 4);
  }

  // alarmes débordées : elles tombent en tas
  const tombees = r.journal.filter(e => e.sorte === "deborde" && e.p.alarme);
  const tx = etroit ? 330 : Math.min(bx + Math.max(bl, 170) + 70, 900), demi = etroit ? 100 : 120;
  tombees.forEach((e, i) => {
    const ecart = hasard(i) + hasard(i + 500) - 1, hauteur = Math.sqrt(tombees.length) * 3.2 * (1 - Math.abs(ecart)), chute = Math.min(1, (t - e.t) / 26);
    const x0 = bx + bl, x1 = tx + ecart * demi, y1 = sol + 20 - hasard(i + 77) * hauteur;
    c.save(); c.translate(x0 + (x1 - x0) * chute, haut + (y1 - haut) * chute * chute - 60 * chute * (1 - chute)); c.rotate(hasard(i + 3) * 3 + chute * 3);
    boite(-6, -4, 12, 8, hasard(i + 8) > .5 ? PALETTE.alarme : "#c22a1d", 4); c.restore();
  });
  if (tombees.length) texte(`${nombre(tombees.length)} alarmes par terre`, tx, H - 10, 17, "#fff", "center");

  // poignée pour agrandir le bocal
  zones.poignee = { x: bx + bl + 6, y: haut, bx, by };
  if (!enCours) { disque(zones.poignee.x, haut, etroit ? 15 : 11, "#ffd34d"); trait([[zones.poignee.x - 4, haut + 4], [zones.poignee.x + 4, haut - 4]], "#17302f", 3); }
  if (s.phase === "pret") texte("Touchez une machine pour la casser", etroit ? 300 : 215, etroit ? H - 14 : sol + 36, 17, "#fff", "center");
}

// ---------- Le standard ----------
function tableau([x, y, l, h], nom, file, places, allumee, eteinte) {
  boite(x - 6, y - 4, l + 12, h + 12, "#3d2114", 14); boite(x, y, l, h, "#1b1a1a", 10); boite(x + 14, y + 12, l - 28, 34, "#efe3c4", 4);
  texte(nom, x + 26, y + 36, 18, "#241711"); texte(`${nombre(file.length)} / ${nombre(places)}`, x + l - 26, y + 36, 18, "#241711", "right");
  const lu = l - 32, hu = h - 70;
  let colonnes = Math.ceil(Math.sqrt(places * lu / hu));
  while (lu / colonnes * Math.ceil(places / colonnes) > hu) colonnes++;
  const k = Math.min(lu / colonnes, 44), r = k * .34;
  colonnes = Math.floor(lu / k + 1e-6);
  for (let i = 0; i < places; i++) {
    const cx = x + 16 + (i % colonnes + .5) * k, cy = y + 58 + (Math.floor(i / colonnes) + .5) * k, on = i < file.length;
    if (k > 14) disque(cx, cy, r * 1.28, "#8e6f3a");
    disque(cx, cy, r, on ? allumee : eteinte);
    if (on && k > 11) disque(cx - r * .25, cy - r * .3, r * .35, "#ffffffcc");
  }
}
function dessinerStandard(s) {
  const r = s.rejeu;
  boite(0, 0, L, H, "#6b3f28");
  for (let i = 0; i < H / 28 + 1; i++) trait([[0, i * 28 + hasard(i) * 10], [L * .4, i * 28 + hasard(i + 5) * 14], [L, i * 28 + hasard(i + 9) * 10]], i % 2 ? "#74462d" : "#623822", 7);
  tableau(etroit ? [20, 20, 560, 240] : [28, 26, 600, H - 52], "Alarmes", r.files[1], r.places, "#ff3b22", "#4a1914");
  tableau(etroit ? [20, 272, 560, 150] : [646, 26, 250, H - 52], "Ordinaire", r.files[0], r.places, "#ffe9ae", "#4a4437");
  const cx = etroit ? 92 : 1048, cy = etroit ? 540 : 154, ky = cy + (r.levier ? -52 : 52);
  boite(cx - (etroit ? 66 : 112), etroit ? 438 : 26, etroit ? 132 : 224, etroit ? 204 : 252, "#d8cba9", 12);
  boite(cx - 13, cy - 72, 26, 144, "#241711", 13); trait([[cx, cy], [cx, ky]], "#b9b9b4", 12);
  disque(cx, ky, 24, r.levier ? "#c22a1d" : "#f6ecd0"); disque(cx - 7, ky - 8, 7, "#ffffff99");
  if (!etroit) { texte("Alarmes", cx, 56, 17, "#241711", "center"); texte("Ordinaire", cx, cy + 108, 17, "#241711", "center"); }
  const dx = etroit ? 200 : 936, dy = etroit ? 438 : 294, l = etroit ? 84 : 56, h = etroit ? 112 : 70;
  boite(dx, dy, etroit ? 380 : 224, etroit ? 204 : 128, "#d8cba9", 12); texte("Alarmes perdues", dx + (etroit ? 190 : 112), dy + (etroit ? 44 : 30), 17, "#241711", "center");
  [...String(r.perdus[1]).padStart(3, "0")].forEach((d, i) => {
    const x = dx + (etroit ? 52 : 22) + i * (l + 8), y = dy + (etroit ? 66 : 44);
    boite(x, y, l, h, "#1b1a1a", 6); boite(x, y + h / 2 - 1, l, 2, "#555");
    c.font = `bold ${etroit ? 80 : 50}px ${police}`; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(d, x + l / 2, y + h * .76);
  });
}
