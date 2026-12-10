// Famille « esthétique », DA « La palette » (Kazura, refonte du 10/12/2026 au soir, remplace « La matière »).
// Script classique : il écrit toute la page à partir de window.FICHE. Le site est une palette de fards ouverte :
// le miroir (photo de l'accueil) et un godet de couleur par famille de soins ; chaque partie prend la couleur de son godet.
// Toujours animé (le réglage « réduire les animations » du système n'est jamais lu) ; ?calme=1 coupe le mouvement,
// ?sansbonjour saute l'ouverture. Mouvements plus courts sous 900 px (voir palette.css).
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var Q = location.search;
  var CALME = /[?&]calme=1/.test(Q);
  var TEL_ETROIT = window.matchMedia('(max-width: 900px)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, '').replace(/^33/, '0'); }
  function minus(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function liste(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }
  function sansAccent(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function fin(s) { return String(s).replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|min)\b/g, '$1 $2'); }
  // un titre découpé en mots qui montent un à un (un mot ne se coupe jamais)
  function mots(html) {
    var out = [], i = 0;
    fin(html).split(/[ \t\n\r]+/).forEach(function (w) { if (w) out.push('<span class="m"><span style="--i:' + (i++) + '">' + w + '</span></span>'); });
    return out.join(' ');
  }
  function num(i) { return 'N° ' + (i < 9 ? '0' : '') + (i + 1); }

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre institut', ville = F.ville || '', metier = F.metier || 'Esthéticienne';
  var prenom = F.prenom || '';
  var mt = sansAccent(metier);
  var domicile = !!F.domicile || /domicile/.test(mt);
  var estInstitut = /institut/.test(mt);
  var specCils = /cil|sourcil|regard/.test(mt);
  var communes = F.communes || [];
  var horaires = F.horaires || [];
  var tel = chiffres(F.mobile || F.fixe);
  var telTxt = F.mobile || F.fixe || '';
  var mail = F.mail || '';
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var VSLOTS = F.vosSlots || [];
  var auj = new Date();
  var nous = domicile ? 'je' : 'on';

  /* ================= les soins, famille par famille ================= */
  function dur(m) { if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); }
  var FAM = {
    visage: { t: 'Soins du visage', c: 'Visage', court: 'soins du visage',
      intro: 'Chaque soin commence par un diagnostic de peau. Viennent ensuite le nettoyage, le gommage, le masque et le modelage, avec des produits choisis pour votre type de peau.', l: [
      { k: 'v-decouverte', t: 'Soin découverte', d: 'Un premier soin pour connaître votre peau : nettoyage, gommage doux, masque et modelage.', m: 45, a: 'un soin découverte' },
      { k: 'v-hydra', t: 'Soin hydratant', d: 'Pour les peaux sèches qui tiraillent : textures riches et masque crème.', m: 60, a: 'un soin hydratant' },
      { k: 'v-purif', t: 'Soin purifiant', d: 'Pour les peaux mixtes à grasses : nettoyage en profondeur, vapeur, extraction douce, masque à l’argile.', m: 60, a: 'un soin purifiant' },
      { k: 'v-eclat', t: 'Soin éclat', d: 'Pour un teint terne ou fatigué, avant une fête ou au changement de saison.', m: 50, a: 'un soin éclat' },
      { k: 'v-modelage', t: 'Modelage du visage et de la nuque', d: 'Un modelage du visage, de la nuque et des épaules, sans masque.', m: 30, a: 'un modelage du visage' }] },
    cils: { t: 'Cils et sourcils', c: 'Regard', court: 'cils et sourcils',
      intro: 'La forme des sourcils se dessine avec vous, selon votre visage. Pour les cils : teinture, rehaussement ou extensions, effet naturel ou plus marqué.', l: [
      { k: 'c-restruct', t: 'Restructuration des sourcils', d: 'La forme dessinée ensemble, puis épilée à la pince et à la cire.', m: 20, a: 'une restructuration des sourcils' },
      { k: 'c-teinture', t: 'Teinture des cils ou des sourcils', d: 'Une couleur qui densifie le regard, sans mascara.', m: 20, a: 'une teinture des cils ou des sourcils' },
      { k: 'c-rehauss', t: 'Rehaussement de cils', d: 'Vos cils naturels recourbés et teintés, pour six à huit semaines.', m: 60, a: 'un rehaussement de cils' },
      { k: 'c-ext', t: 'Extensions de cils, pose complète', d: 'Une pose cil à cil, effet naturel ou plus intense.', m: 120, a: 'une pose d’extensions de cils' },
      { k: 'c-rempl', t: 'Remplissage des extensions', d: 'Toutes les trois semaines environ.', m: 60, a: 'un remplissage des extensions' }] },
    mariee: { t: 'Maquillage et mariée', c: 'Maquillage', court: 'maquillage',
      intro: 'Maquillage de jour, de soirée ou de mariée. Pour un mariage, un essai est prévu quelques semaines avant, avec les photos de la robe et de la coiffure.', l: [
      { k: 'm-jour', t: 'Maquillage jour ou soirée', d: 'Pour une fête, une photo, un rendez-vous important.', m: 45, a: 'un maquillage' },
      { k: 'm-essai', t: 'Essai maquillage de mariée', d: 'Le teint, les yeux, la bouche : tout est essayé et noté pour le jour J.', m: 60, a: 'un essai maquillage de mariée' },
      { k: 'm-mariee', t: 'Maquillage de la mariée, le jour J', d: 'Le maquillage choisi à l’essai, posé pour tenir jusqu’au soir.', m: 60, a: 'le maquillage de mariée du jour J' },
      { k: 'm-proches', t: 'Maquillage des proches', d: 'Mère, témoins, demoiselles d’honneur, le même jour.', m: 40, a: 'un maquillage pour des proches' },
      { k: 'm-cours', t: 'Cours d’automaquillage', d: 'Les gestes et les produits qui vous vont, pour vous maquiller seule.', m: 60, a: 'un cours d’automaquillage' }] },
    epilation: { t: 'Épilations', c: 'Épilation', court: 'épilations', tableau: true,
      intro: 'À la cire tiède ou chaude selon la zone et votre peau. Un soin apaisant est posé après chaque épilation.', l: [
      { k: 'e-sourcils', t: 'Sourcils', m: 15, a: 'une épilation des sourcils' },
      { k: 'e-levre', t: 'Lèvre ou menton', m: 10, a: 'une épilation de la lèvre ou du menton' },
      { k: 'e-aisselles', t: 'Aisselles', m: 10, a: 'une épilation des aisselles' },
      { k: 'e-bras', t: 'Bras', m: 20, a: 'une épilation des bras' },
      { k: 'e-maillot', t: 'Maillot simple', m: 15, a: 'une épilation du maillot simple' },
      { k: 'e-echancre', t: 'Maillot échancré', m: 20, a: 'une épilation du maillot échancré' },
      { k: 'e-integral', t: 'Maillot intégral', m: 30, a: 'une épilation du maillot intégral' },
      { k: 'e-demi', t: 'Demi-jambes', m: 20, a: 'une épilation des demi-jambes' },
      { k: 'e-jambes', t: 'Jambes entières', m: 40, a: 'une épilation des jambes entières' }] },
    corps: { t: 'Soins du corps', c: 'Corps', court: 'soins du corps',
      intro: 'Gommage, modelage à l’huile, enveloppement : pour une peau douce et un corps détendu.', l: [
      { k: 'k-gommage', t: 'Gommage du corps', d: 'Un grain fin retire les peaux mortes, puis une huile nourrit la peau.', m: 30, a: 'un gommage du corps' },
      { k: 'k-modelage', t: 'Modelage relaxant', d: 'Un modelage à l’huile tiède, du dos aux pieds.', m: 60, a: 'un modelage relaxant' },
      { k: 'k-envel', t: 'Enveloppement', d: 'Un masque crème ou argile sur tout le corps, puis une pause au chaud.', m: 45, a: 'un enveloppement' },
      { k: 'k-dos', t: 'Soin du dos', d: 'Nettoyage, gommage et masque, là où l’on ne peut pas le faire soi-même.', m: 45, a: 'un soin du dos' },
      { k: 'k-jambes', t: 'Jambes légères', d: 'Un modelage des chevilles aux cuisses, puis une crème fraîche.', m: 30, a: 'un soin jambes légères' }] },
    mains: { t: 'Mains et pieds', c: 'Mains et pieds', court: 'mains et pieds',
      intro: 'Beauté des mains et des pieds, vernis classique ou semi-permanent. Le soin des pieds est esthétique : il ne remplace pas un pédicure podologue.', l: [
      { k: 'p-mains', t: 'Beauté des mains', d: 'Limage, cuticules, gommage, modelage, et un vernis si vous le souhaitez.', m: 45, a: 'une beauté des mains' },
      { k: 'p-pieds', t: 'Beauté des pieds', d: 'Bain tiède, limage, cuticules, râpe douce et crème.', m: 60, a: 'une beauté des pieds' },
      { k: 'p-paraf', t: 'Soin des mains à la paraffine', d: 'Les mains enveloppées de paraffine tiède : la peau ressort souple.', m: 20, a: 'un soin à la paraffine' },
      { k: 'p-vernis', t: 'Pose de vernis', d: 'Sur des ongles limés et préparés.', m: 15, a: 'une pose de vernis' },
      { k: 'p-semi', t: 'Vernis semi-permanent', d: 'Séché sous lampe, il tient deux à trois semaines.', m: 45, a: 'un vernis semi-permanent' }] }
  };
  var ORDRE = ['visage', 'cils', 'mariee', 'epilation', 'corps', 'mains'];
  var ALIAS = { maquillage: 'mariee', makeup: 'mariee', sourcils: 'cils', regard: 'cils', extensions: 'cils', epil: 'epilation', cire: 'epilation', pieds: 'mains', manucure: 'mains', ongles: 'mains' };
  var fams = (F.prestations || []).map(function (k) { k = String(k).toLowerCase(); return ALIAS[k] || k; }).filter(function (k) { return FAM[k]; });
  if (!fams.length) fams = domicile ? ['visage', 'epilation', 'cils', 'mains', 'mariee'] : ['visage', 'epilation', 'cils', 'corps', 'mains'];
  if (specCils && fams.indexOf('cils') < 0) fams.push('cils');
  fams = ORDRE.filter(function (k) { return fams.indexOf(k) >= 0; });
  var SOIN = {};
  fams.forEach(function (f) { FAM[f].l.forEach(function (s) { s.fam = f; SOIN[s.k] = s; }); });
  function couleur(f) { return 'var(--' + f + ')'; }
  function texte(f) { return 'var(--' + f + '-t)'; }

  /* ================= les photos ================= */
  var AUX_VOS = {};
  VSLOTS.forEach(function (s, i) { if (VOS[i]) AUX_VOS[s] = VOS[i]; });
  function src(slot) {
    if (AUX_VOS[slot]) return { f: AUX_VOS[slot].f, vos: true, jeu: '' };
    var k = PH[slot]; if (!k) return null;
    return { f: '../_commun/photos/' + k + '-800.webp', vos: false, jeu: ' srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="(max-width: 900px) 92vw, 46vw"' };
  }
  function cadre(slot, cls, alt, tot) {
    var s = src(slot); if (!s) return '';
    return '<figure class="ph rv-ph ' + (cls || '') + '"><span class="ph-i"><img src="' + s.f + '"' + s.jeu + ' alt="' + e(alt || '') + '"' + (tot ? '' : ' loading="lazy"') + ' decoding="async"></span>' +
      (s.vos ? '' : '<figcaption>Photo d’illustration</figcaption>') + '</figure>';
  }

  /* ================= horaires : ouvert maintenant, calculé à la minute ================= */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function lireHoraires(lignes) {
    var sem = [[], [], [], [], [], [], []], connus = [false, false, false, false, false, false, false], lu = false;
    lignes.forEach(function (l) {
      var k = l.indexOf(':'); if (k < 0) return;
      var j = sansAccent(l.slice(0, k)), h = sansAccent(l.slice(k + 1));
      var re = /(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/g, m, tr = [];
      while ((m = re.exec(j))) tr.push({ d: JOURS.indexOf(m[1]), i: m.index });
      if (!tr.length) return;
      var jours = [];
      if (tr.length === 2 && / au /.test(j.slice(tr[0].i, tr[1].i + 1))) {
        for (var d = tr[0].d, n = 0; n < 7; n++) { jours.push(d); if (d === tr[1].d) break; d = (d + 1) % 7; }
      } else jours = tr.map(function (t) { return t.d; });
      var iv = [], rh = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/g;
      while ((m = rh.exec(h))) iv.push([+m[1] * 60 + (+m[2] || 0), +m[3] * 60 + (+m[4] || 0)]);
      jours.forEach(function (d) { connus[d] = true; sem[d] = sem[d].concat(iv).sort(function (a, b) { return a[0] - b[0]; }); });
      lu = true;
    });
    return lu ? { sem: sem, connus: connus } : null;
  }
  var HR = lireHoraires(horaires);
  function hFr(m) { var h = Math.floor(m / 60), x = m % 60; return h + ' h' + (x ? ' ' + (x < 10 ? '0' : '') + x : ''); }
  function etat() {
    if (!HR || domicile) return null;
    var now = new Date(), d = now.getDay(), mn = now.getHours() * 60 + now.getMinutes(), a = HR.sem[d];
    for (var i = 0; i < a.length; i++) if (mn >= a[i][0] && mn < a[i][1]) return { ouvert: true, txt: 'Ouvert en ce moment, jusqu’à ' + hFr(a[i][1]) };
    for (var k = 0; k < 8; k++) {
      var dd = (d + k) % 7, ivs = HR.sem[dd];
      for (var j = 0; j < ivs.length; j++) if (k > 0 || ivs[j][0] > mn) return { ouvert: false, txt: 'Fermé pour le moment, ouvre ' + (k === 0 ? 'à ' : k === 1 ? 'demain à ' : JOURS[dd] + ' à ') + hFr(ivs[j][0]) };
    }
    return { ouvert: false, txt: 'Fermé pour le moment' };
  }
  function etatHtml() {
    var x = etat();
    if (x) return '<p class="etat rv' + (x.ouvert ? ' ouvert' : '') + '">' + x.txt + '</p>';
    return '<p class="etat rv">' + (domicile ? 'Sur rendez-vous, chez vous, à ' + e(ville) + ' et autour' : 'Sur rendez-vous, à ' + e(ville)) + '</p>';
  }
  function tableHoraires() {
    if (!horaires.length) return '<dl class="hor vide">' + ['Lundi', 'Mardi au vendredi', 'Samedi', 'Dimanche'].map(function (j) { return '<div><dt>' + j + '</dt><dd>' + ici('à préciser') + '</dd></div>'; }).join('') + '</dl>';
    var d = new Date().getDay();
    return '<dl class="hor">' + horaires.map(function (l) {
      var k = l.indexOf(':'), j = k < 0 ? l : l.slice(0, k), h = k < 0 ? '' : l.slice(k + 1), r = lireHoraires([l]), a = r && r.connus[d];
      return '<div' + (a ? ' class="auj"' : '') + '><dt>' + e(j.trim()) + (a ? ' <small>aujourd’hui</small>' : '') + '</dt><dd>' + fin(e(h.trim())) + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* ================= les parties ================= */
  var nomLieu = domicile ? 'À domicile' : estInstitut ? 'L’institut' : 'Le salon';
  // les godets : une famille chacun ; un nombre impair est complété par le godet du bon cadeau
  var GODETS = fams.map(function (f) { return { id: f, t: FAM[f].c, c: couleur(f), ct: texte(f) }; });
  if (GODETS.length % 2) GODETS.push({ id: 'cadeau', t: 'Offrir', c: 'var(--cadeau)', ct: 'var(--encre)' });
  var MENU = [['accueil', 'Accueil'], [fams[0], 'Les soins'], ['lieu', nomLieu], ['cadeau', 'Bons cadeaux'], ['rdv', 'Rendez-vous']];
  MENU.forEach(function (m, i) { m[2] = i === 3 ? 'var(--cadeau)' : couleur(fams[(i < 3 ? i : i - 1) % fams.length]); });
  var telLien = tel ? 'href="tel:' + tel + '"' : 'href="#rdv" data-lien="rdv"';
  function lien(id, t, cls) { return '<a class="' + (cls || '') + '" href="#' + id + '" data-lien="' + id + '">' + t + '</a>'; }
  function bt(id, t, cls) { return '<a class="bt ' + (cls || '') + '" href="#' + id + '" data-lien="' + id + '">' + t + '</a>'; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  var metierCourt = maj(minus(metier));
  var ouQui = domicile ? metierCourt.replace(/\s*à domicile/i, '') + ' à domicile, ' + ville : metierCourt + ', ' + ville;
  var accroche = F.accroche || (maj(liste(fams.map(function (f) { return FAM[f].court; }))) + (domicile ? ', chez vous, à ' + ville + ' et autour.' : ' à ' + ville + ', sur rendez-vous.'));
  var marque = F.logo ? '<img src="' + e(F.logo) + '" alt="' + e(nom) + '">' : '<span class="marque-n">' + e(nom) + '</span><span class="marque-m">' + e(ouQui) + '</span>';

  /* ---------- l'en-tête ---------- */
  var tete = '<p class="apercu"><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></p>' +
    '<header class="tete" id="tete"><div class="tete-l"><a class="marque" href="#accueil" data-lien="accueil">' + marque + '</a>' +
    '<nav class="nav" aria-label="Pages">' + MENU.map(function (m) { return lien(m[0], m[1], 'nav-l'); }).join('') + '</nav>' +
    bt('rdv', 'Prendre rendez-vous', 'plein petit tete-rdv') +
    '<button class="menu-b" type="button" aria-expanded="false" aria-controls="menu-tel">Menu</button></div></header>' +
    '<div class="menu-tel" id="menu-tel" aria-hidden="true"><nav aria-label="Pages">' + MENU.map(function (m) { return '<a class="mt-l" href="#' + m[0] + '" data-lien="' + m[0] + '"><i style="--c:' + (m[2] || 'var(--creme)') + '"></i>' + m[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="mt-b">' + (tel ? '<a class="bt plein" ' + telLien + '>Appeler le ' + e(telTxt) + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></div>';

  /* ---------- l'accueil : le texte et la palette ouverte ---------- */
  var s0 = src('miroir');
  var miroir = s0 ? '<figure class="miroir"><img src="' + s0.f + '"' + s0.jeu.replace('46vw', '30vw') + ' alt="' + e(s0.vos ? 'Photo de ' + nom : 'Portrait, soin du visage') + '" decoding="async" fetchpriority="high">' + (s0.vos ? '' : '<figcaption>Photo d’illustration</figcaption>') + '</figure>' : '<div class="miroir"></div>';
  var godets = '<div class="godets n' + GODETS.length + '">' + GODETS.map(function (g, i) {
    return '<a class="godet" href="#' + g.id + '" data-lien="' + g.id + '" style="--c:' + g.c + ';--g:' + i + '"><span class="godet-c"></span><span class="godet-l"><span>' + g.t + '</span><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b></span></a>';
  }).join('') + '</div>';
  var citation = F.description ? '<p class="acc-p rv"><span class="it">« ' + e(F.description) + ' »</span>' + (prenom ? ' ' + e(prenom) : '') + '</p>' : '';
  var accueil = '<section class="partie accueil" id="accueil" data-partie="accueil"><div class="acc-t">' +
    '<p class="quoi lab rv">' + e(ouQui) + '</p>' +
    '<h1 class="nom t">' + mots(e(nom)) + '</h1>' +
    '<p class="acc-p rv">' + fin(e(accroche)) + '</p>' + citation +
    '<div class="acc-b rv">' + bt(fams[0], 'Voir les soins', 'plein') + bt('rdv', 'Prendre rendez-vous', 'creux') + '</div>' + etatHtml() + '</div>' +
    '<div class="palette" aria-label="La carte des soins">' + miroir + godets + '</div></section>';

  /* ---------- une partie par famille de soins ---------- */
  function partie(f, i) {
    var x = FAM[f];
    var soins = x.tableau
      ? '<ul class="soins tab">' + x.l.map(function (s) { return '<li class="rv"><span class="s-n">' + s.t + '</span><span class="s-d">' + fin(dur(s.m)) + '</span><span class="s-p">' + ici('votre tarif') + '</span><button type="button" class="aj" data-ajout="' + s.k + '" aria-label="Ajouter ' + e(s.a) + ' au rendez-vous">Ajouter</button></li>'; }).join('') + '</ul>'
      : '<ul class="soins">' + x.l.map(function (s) {
        return '<li class="rv"><div class="s-h"><span class="s-n">' + s.t + '</span><span class="s-p">' + ici('votre tarif') + '</span><span class="s-d">' + fin('Environ ' + dur(s.m)) + '</span></div><p>' + fin(s.d) + '</p>' +
          '<button type="button" class="aj" data-ajout="' + s.k + '" aria-label="Ajouter ' + e(s.a) + ' au rendez-vous">Ajouter au rendez-vous</button></li>';
      }).join('') + '</ul>';
    var deuxLignes = x.c.indexOf(' ') > 0;
    return '<section class="partie chap' + (i % 2 ? ' inv' : '') + '" id="' + f + '" data-partie="' + f + '" style="--c:' + couleur(f) + ';--ct:' + texte(f) + '">' +
      '<div class="chap-tete lab rv"><span>' + num(i) + '</span><span>' + x.l.length + ' soins</span></div>' +
      '<h2 class="gros t' + (deuxLignes ? ' long' : '') + '" style="--n:' + x.c.length + '">' + mots(x.c) + '</h2>' +
      '<div class="chap-g"><div class="photos">' + cadre(f + '1', '', x.t) + cadre(f + '2', '', x.t) + '</div>' +
      '<div class="col"><p class="intro rv">' + fin(x.intro) + '</p>' + soins +
      '<p class="note rv">Durées indicatives. ' + ici('Vos tarifs') + ' prendront place en face de chaque soin.</p></div></div></section>';
  }

  /* ---------- le lieu ---------- */
  var adresse = F.adresse ? e(F.adresse) + '<br>' + e((F.cp ? F.cp + ' ' : '') + ville) : ici('Ici, votre adresse') + '<br>' + e(ville);
  var itin = F.adresse ? '<a class="lien" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(F.adresse + ' ' + (F.cp || '') + ' ' + ville) + '" target="_blank" rel="noopener">Ouvrir l’itinéraire</a>' : '';
  var titreLieu = domicile ? 'Chez vous, à ' + e(ville) + ' et autour' : F.adresse ? e(F.adresse) : 'À ' + e(ville);
  var lieuTxt = domicile
    ? '<div class="l-col rv"><p class="lab">Où je me déplace</p><p class="l-g">' + (communes.length ? e(ville) + ', ' + e(liste(communes)) : e(ville) + ' et ' + ici('les communes autour, à préciser')) + '</p></div>' +
      '<div class="l-col rv"><p class="lab">Ce que j’apporte</p><p>La table de soin, les produits, la cire et son chauffe-cire.</p><p class="lab" style="margin-top:18px">Ce que vous préparez</p><p>Une pièce chauffée, un peu de place autour de la table, une prise électrique.</p></div>'
    : '<div class="l-col rv"><p class="lab">Pour venir</p><p class="l-g">' + (F.adresse ? e((F.cp ? F.cp + ' ' : '') + ville) : adresse) + '</p>' + (itin ? '<p>' + itin + '</p>' : '') + '</div>' +
      '<div class="l-col rv"><p class="lab">Les horaires</p>' + tableHoraires() + '</div>';
  var galerie = VOS.length >= 4 ? '<div class="galerie">' + VOS.map(function (v) { return '<figure class="ph rv-ph" style="flex-grow:' + Math.round(v.l / v.h * 100) + ';--fb:' + Math.round(v.l / v.h * 220) + 'px"><span class="ph-i" style="aspect-ratio:' + v.l + '/' + v.h + '"><img src="' + v.f + '" alt="Photo de ' + e(nom) + '" loading="lazy" decoding="async"></span></figure>'; }).join('') + '</div>' : '';
  var lieu = '<section class="partie lieu" id="lieu" data-partie="lieu">' +
    '<div class="l-tete"><h2 class="titre2 t rv">' + fin(titreLieu) + '</h2>' + (domicile ? '' : etatHtml()) + '</div>' +
    '<div class="l-grille">' + lieuTxt +
    '<div class="l-col rv"><p class="lab">Appeler ou écrire</p><p class="l-g">' + (tel ? '<a class="lien" ' + telLien + '>' + e(telTxt) + '</a>' : ici('Ici, votre téléphone')) + '</p>' +
    (mail ? '<p><a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    (F.instagram ? '<p><a class="lien" href="https://www.instagram.com/' + e(String(F.instagram).replace(/^@/, '')) + '/" target="_blank" rel="noopener">Instagram : @' + e(String(F.instagram).replace(/^@/, '')) + '</a></p>' : '') + '</div></div>' +
    '<div class="l-photos">' + cadre('lieu1', '', domicile ? 'Un soin' : 'L’institut') + cadre('lieu2', '', 'Un soin') + cadre('lieu3', '', 'Un détail') + '</div>' +
    (galerie ? '<div class="l-gal"><p class="lab rv" style="margin-bottom:16px;color:var(--doux)">En photos</p>' + galerie + '</div>' : '') + '</section>';

  /* ---------- le bon cadeau ---------- */
  var mois = auj.getMonth();
  var occ = mois >= 10 ? 'Noël' : mois === 1 ? 'La Saint-Valentin' : (mois === 4 || mois === 5) ? 'La fête des mères' : 'Un anniversaire';
  var OCC = [occ, 'Un anniversaire', 'Un merci', 'Pour le plaisir'].filter(function (x, i, a) { return a.indexOf(x) === i; });
  var optSoins = fams.map(function (f) { return '<optgroup label="' + FAM[f].t + '">' + FAM[f].l.map(function (s) { return '<option value="' + s.k + '">' + s.t + '</option>'; }).join('') + '</optgroup>'; }).join('');
  var bon = '<div class="bon-place rv"><div class="bon" aria-label="Aperçu du bon cadeau"><div class="bon-c"><p class="bon-num"></p><p class="bon-fam"></p></div>' +
    '<div class="bon-d"><div><p class="bon-n">' + e(nom) + '</p><p class="bon-t">Bon cadeau</p></div>' +
    '<div><p class="bon-p"></p><p class="bon-s"></p><p class="bon-m"></p></div>' +
    '<p class="bon-pied"><span class="bon-de"></span><span>' + e(ville) + '</span></p></div></div></div>';
  var cadeau = '<section class="partie cadeau" id="cadeau" data-partie="cadeau"><div class="cad-g"><div>' +
    '<h2 class="titre2 t rv">Offrir un soin</h2>' +
    '<p class="intro rv">Choisissez le soin, ou laissez-lui le choix. Le bon se remplit à mesure ; la demande part par SMS' + (mail ? ' ou par e-mail' : '') + ', et ' + nous + (domicile ? ' vous dis' : ' vous dit') + ' comment le régler et le recevoir.</p>' +
    '<form class="form" id="f-cadeau" autocomplete="off" novalidate>' +
    '<div class="deux"><label class="champ rv"><span>Pour</span><input name="pour" maxlength="30" placeholder="Son prénom"></label>' +
    '<label class="champ rv"><span>De la part de</span><input name="de" maxlength="30" placeholder="Votre prénom"></label></div>' +
    '<label class="champ rv"><span>Le soin</span><select name="soin"><option value="">Au choix de la personne</option>' + optSoins + '</select></label>' +
    '<fieldset class="rv"><legend>L’occasion</legend><div class="choix">' + OCC.map(function (o, i) { return '<label class="opt"><input type="radio" name="occ" value="' + e(o) + '"' + (i === 0 ? ' checked' : '') + '><span>' + o + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<label class="champ rv"><span>Un mot sur le bon (facultatif)</span><input name="mot" maxlength="70" placeholder="Joyeux Noël"></label>' +
    '<div class="envoi rv">' + (tel ? '<a class="bt plein" id="cad-sms" href="#">Demander par SMS</a>' : '') + (mail ? '<a class="bt creux" id="cad-mail" href="#">Par e-mail</a>' : '') + (!tel && !mail ? '<p class="note">' + ici('Ici, votre téléphone et votre e-mail') + '</p>' : '') + '</div>' +
    '<p class="note rv">' + ici('Ici, la durée de validité du bon') + '.</p>' +
    '</form></div>' + bon + '</div></section>';

  /* ---------- le rendez-vous ---------- */
  var MOMENTS = ['Le matin', 'À midi', 'L’après-midi', 'En fin de journée'];
  function prochainsJours() {
    var out = [], d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + 1);
    for (var n = 0; out.length < 10 && n < 21; n++) {
      var j = d.getDay(), ok = HR ? HR.sem[j].length > 0 : j !== 0;
      if (ok) out.push({ v: JOURS[j] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()], c: JC[j], n: d.getDate() });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  var JP = prochainsJours();
  var QR = [
    ['Faut-il venir maquillée ?', 'Pour un soin du visage, venez la peau nue si vous le pouvez. Pour un maquillage, une peau propre et hydratée suffit.'],
    ['Combien de temps avant une épilation ?', 'Laissez pousser le poil deux à trois semaines. Évitez le soleil et les gommages juste avant et juste après.'],
    ['Et si ma peau réagit facilement ?', 'Dites-le en prenant rendez-vous : les produits, la température de la cire et le temps de pose sont adaptés.'],
    ['Puis-je annuler ou décaler ?', 'Oui. Prévenez le plus tôt possible par message, pour que le créneau serve à quelqu’un d’autre.']
  ];
  var rdv = '<section class="partie rdv" id="rdv" data-partie="rdv"><div class="rdv-g"><div>' +
    '<h2 class="titre2 t rv">Demander un créneau</h2>' +
    '<p class="intro rv">Cochez vos soins, deux ou trois jours qui vous arrangent et un moment de la journée. ' + maj(nous) + (domicile ? ' vous réponds' : ' vous répond') + ' pour fixer l’heure.</p>' +
    '<form class="form" id="f-rdv" autocomplete="off" novalidate>' +
    '<fieldset class="rv"><legend>Vos soins</legend>' + fams.map(function (f) {
      return '<div class="rs-f" style="--oc:' + couleur(f) + ';--ot:' + texte(f) + '"><p class="rs-t"><i aria-hidden="true"></i>' + FAM[f].c + '</p><div class="choix">' + FAM[f].l.map(function (s) { return '<label class="opt"><input type="checkbox" name="soin" value="' + s.k + '"><span>' + s.t + '</span></label>'; }).join('') + '</div></div>';
    }).join('') + '</fieldset>' +
    '<p class="total rv" id="rdv-total" aria-live="polite">Aucun soin choisi pour l’instant.</p>' +
    '<fieldset class="rv"><legend>Les jours qui vous arrangent</legend><div class="jours">' + JP.map(function (j) { return '<label class="jour"><input type="checkbox" name="jour" value="' + e(j.v) + '"><span><small>' + j.c + '</small><b>' + j.n + '</b></span></label>'; }).join('') + '</div></fieldset>' +
    '<fieldset class="rv"><legend>Le moment</legend><div class="choix">' + MOMENTS.map(function (m, i) { return '<label class="opt"><input type="radio" name="moment" value="' + e(m) + '"' + (i === 0 ? ' checked' : '') + '><span>' + m + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<div class="deux"><label class="champ rv"><span>Votre prénom</span><input name="prenom" maxlength="40" autocomplete="given-name"></label>' +
    '<label class="champ rv"><span>Première visite ?</span><select name="premiere"><option value="">Je préfère ne pas le dire</option><option>Oui, c’est la première fois</option><option>Non, je suis déjà venue</option></select></label></div>' +
    (domicile ? '<label class="champ rv"><span>Votre commune</span><input name="commune" maxlength="50"></label>' : '') +
    '<label class="champ rv"><span>Un mot (facultatif)</span><textarea name="mot" rows="2" maxlength="300" placeholder="Une question, une peau sensible, une date à ne pas manquer"></textarea></label>' +
    '<div class="apercu-msg rv"><p class="lab">Votre message</p><p id="rdv-msg"></p></div>' +
    '<div class="envoi rv">' + (tel ? '<a class="bt plein" id="rdv-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt creux" id="rdv-mail" href="#">Par e-mail</a>' : '') +
    (tel ? '<a class="bt creux" ' + telLien + '>Appeler</a>' : '') + (!tel && !mail ? '<p class="note">' + ici('Ici, votre téléphone et votre e-mail') + '</p>' : '') + '</div>' +
    '</form></div>' +
    '<div class="faq"><p class="lab rv">Avant de venir</p>' + QR.map(function (q) { return '<details class="rv"><summary>' + fin(q[0]) + '</summary><div class="rep"><p>' + fin(q[1]) + '</p></div></details>'; }).join('') + '</div>' +
    '</div></section>';

  /* ---------- le pied ---------- */
  var credits = F.credits || [];
  var pied = '<footer class="pied" id="pied"><p class="pied-nom">' + e(nom) + '</p>' +
    '<div class="pied-g"><div><p class="lab">Les pages</p><p class="pied-l">' + MENU.map(function (m) { return lien(m[0], m[1]); }).join('') + '</p></div>' +
    '<div><p class="lab">Et toutes celles que vous voudrez</p><p>Par exemple : les soins de saison, la marque de produits, les conseils, l’équipe, les questions fréquentes.</p></div>' +
    '<div><p class="lab">Contact</p><p>' + (tel ? '<a class="lien" ' + telLien + '>' + e(telTxt) + '</a><br>' : '') + (mail ? '<a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a><br>' : '') + e(ouQui) + '</p></div></div>' +
    (credits.length ? '<p class="pied-c">Photos d’illustration (Pexels), à remplacer par les vôtres : ' + e(credits.join(', ')) + '.</p>' : '') +
    '<div class="pied-bas"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a><p>Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';

  /* ---------- l'ouverture : la palette fermée, le nom sur le couvercle ---------- */
  var OUV = H.classList.contains('ouverture') && !CALME;
  var ouv = OUV ? '<div class="ouv" aria-hidden="true"><div class="ouv-b"><p class="ouv-n">' + e(nom) + '</p><span class="ouv-g">' + GODETS.map(function (g) { return '<i style="background:' + g.c + '"></i>'; }).join('') + '</span></div></div>' : '';

  document.body.insertAdjacentHTML('afterbegin', ouv + tete + '<main id="haut">' + accueil + fams.map(partie).join('') + lieu + cadeau + rdv + '</main>' + pied);

  /* ================= le défilement doux ================= */
  var lenis = null;
  if (window.Lenis && !CALME && !TEL_ETROIT) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  var secs = $$('[data-partie]');
  var actif = '', teteDefile = null;
  function surDefile() {
    var y = lenis ? lenis.scroll : scrollY, c = innerHeight * 0.4, cle = secs[0].id;
    for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top <= c) cle = secs[i].id;
    if (cle !== actif) {
      actif = cle;
      $$('.nav-l').forEach(function (a) { var id = a.getAttribute('data-lien'); a.classList.toggle('on', id === cle || (id === fams[0] && fams.indexOf(cle) >= 0)); });
    }
    var d = y > 30; if (d !== teteDefile) { teteDefile = d; H.classList.toggle('defile', d); }
  }
  if (lenis) lenis.on('scroll', surDefile); addEventListener('scroll', surDefile, { passive: true }); surDefile();

  function aller(id) {
    var el = document.getElementById(id); if (!el) return;
    fermerMenu();
    var dec = id === 'accueil' ? 0 : -($('.tete').offsetHeight - 8);
    if (lenis) lenis.scrollTo(id === 'accueil' ? 0 : el, { offset: dec, duration: 1.1 });
    else window.scrollTo({ top: id === 'accueil' ? 0 : el.getBoundingClientRect().top + scrollY + dec, behavior: CALME ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-lien]');
    if (a) { ev.preventDefault(); aller(a.getAttribute('data-lien')); }
  });

  /* ---------- le menu du téléphone ---------- */
  var mb = $('.menu-b'), mtel = $('#menu-tel');
  function fermerMenu() { if (H.classList.contains('menu-ouvert')) { H.classList.remove('menu-ouvert'); mb.setAttribute('aria-expanded', 'false'); mtel.setAttribute('aria-hidden', 'true'); mb.textContent = 'Menu'; lenis && lenis.start(); } }
  mb.addEventListener('click', function () {
    if (!H.classList.contains('menu-ouvert')) { H.classList.add('menu-ouvert'); mb.setAttribute('aria-expanded', 'true'); mtel.setAttribute('aria-hidden', 'false'); mb.textContent = 'Fermer'; lenis && lenis.stop(); }
    else fermerMenu();
  });
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- les apparitions ---------- */
  function observer() {
    if (!('IntersectionObserver' in window)) { $$('.rv, .t, .rv-ph, .palette').forEach(function (el) { el.classList.add('vu'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    $$('.rv, .nom, .gros, .rv-ph, .palette').forEach(function (el) { io.observe(el); });
  }

  /* ---------- la FAQ : la réponse glisse ---------- */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), r = $('.rep', d);
    s.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (CALME) { d.open = !d.open; return; }
      if (!d.open) { d.open = true; var h = r.scrollHeight; r.style.height = '0px'; r.offsetHeight; r.style.height = h + 'px'; }
      else { r.style.height = r.scrollHeight + 'px'; r.offsetHeight; r.style.height = '0px'; d.classList.add('ferme'); }
    });
    r.addEventListener('transitionend', function () { if (d.classList.contains('ferme')) { d.open = false; d.classList.remove('ferme'); } r.style.height = ''; });
  });

  /* ================= le bon cadeau : il se remplit en direct ================= */
  var fc = $('#f-cadeau');
  function lireCadeau() {
    var d = new FormData(fc), s = SOIN[d.get('soin')];
    return { pour: (d.get('pour') || '').trim(), de: (d.get('de') || '').trim(), s: s, occasion: d.get('occ') || '', mot: (d.get('mot') || '').trim() };
  }
  function majCadeau() {
    var c = lireCadeau(), bonEl = $('.bon'), f = c.s ? c.s.fam : null, i = f ? fams.indexOf(f) : -1;
    bonEl.style.setProperty('--bc', f ? couleur(f) : 'var(--cadeau)');
    bonEl.style.setProperty('--bt', f ? texte(f) : 'var(--encre)');
    $('.bon-num').textContent = f ? num(i) : 'Au choix';
    $('.bon-fam').textContent = f ? FAM[f].c : 'Tous les soins';
    $('.bon-p').textContent = c.pour ? 'Pour ' + c.pour : 'Pour une personne qui compte';
    $('.bon-s').textContent = c.s ? fin(c.s.t + ', environ ' + dur(c.s.m)) : 'Un soin de son choix';
    $('.bon-m').textContent = c.mot ? fin('« ' + c.mot + ' »') : (c.occasion && c.occasion !== 'Pour le plaisir' ? c.occasion : '');
    $('.bon-de').textContent = c.de ? 'De la part de ' + c.de : 'Bon à offrir';
    var txt = 'Bonjour, je souhaite offrir un bon cadeau : ' + (c.s ? c.s.a : 'un soin au choix de la personne') + (c.pour ? ', pour ' + c.pour : '') + (c.de ? ', de la part de ' + c.de : '') + (c.occasion && c.occasion !== 'Pour le plaisir' ? ' (' + minus(c.occasion) + ')' : '') + '.' + (c.mot ? ' Le mot sur le bon : « ' + c.mot + ' ».' : '') + ' Comment fait-on pour le régler et le recevoir ?';
    var s = $('#cad-sms'); if (s) s.href = 'sms:' + tel + '?&body=' + encodeURIComponent(txt);
    var m = $('#cad-mail'); if (m) m.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Un bon cadeau') + '&body=' + encodeURIComponent(txt);
  }
  fc.addEventListener('input', majCadeau); fc.addEventListener('change', majCadeau); majCadeau();

  /* ================= le rendez-vous ================= */
  var fr = $('#f-rdv');
  function majRdv() {
    var d = new FormData(fr), ss = d.getAll('soin').map(function (k) { return SOIN[k]; }).filter(Boolean);
    var tot = ss.reduce(function (a, s) { return a + s.m; }, 0);
    var NB = ['', 'Un soin choisi', 'Deux soins choisis', 'Trois soins choisis', 'Quatre soins choisis', 'Cinq soins choisis'];
    $('#rdv-total').textContent = ss.length ? fin((NB[ss.length] || ss.length + ' soins choisis') + ', environ ' + dur(tot) + '.') : 'Aucun soin choisi pour l’instant.';
    var jours = d.getAll('jour'), moment = d.get('moment') || '', pr = (d.get('prenom') || '').trim(), prem = d.get('premiere') || '', mot = (d.get('mot') || '').trim(), com = (d.get('commune') || '').trim();
    var txt = 'Bonjour, je souhaite prendre rendez-vous' + (ss.length ? ' pour ' + liste(ss.map(function (s) { return s.a; })) + ' (environ ' + dur(tot) + ')' : '') + '.' +
      (jours.length ? ' Plutôt ' + liste(jours) + ', ' + minus(moment) + '.' : ' ' + maj(minus(moment)) + ', de préférence.') +
      (com ? ' À ' + com + '.' : '') + (/Oui/.test(prem) ? ' Ce serait ma première visite.' : '') + (mot ? ' ' + mot : '') + (pr ? ' ' + pr + '.' : '');
    $('#rdv-msg').textContent = txt;
    var s = $('#rdv-sms'); if (s) s.href = 'sms:' + tel + '?&body=' + encodeURIComponent(txt);
    var m = $('#rdv-mail'); if (m) m.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(txt);
  }
  function majBoutons(k, on) { $$('[data-ajout="' + k + '"]').forEach(function (x) { x.classList.toggle('pris', on); x.textContent = on ? 'Ajouté au rendez-vous' : (x.closest('.tab') ? 'Ajouter' : 'Ajouter au rendez-vous'); }); }
  fr.addEventListener('input', majRdv); fr.addEventListener('change', function (ev) { majRdv(); if (ev.target.name === 'soin') majBoutons(ev.target.value, ev.target.checked); }); majRdv();
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ajout]'); if (!b) return;
    var k = b.getAttribute('data-ajout'), c = fr.querySelector('input[name="soin"][value="' + k + '"]');
    if (c) { c.checked = !c.checked; majRdv(); majBoutons(k, c.checked); }
  });

  /* ================= l'ouverture : la palette fermée, puis elle s'ouvre ================= */
  function ouvrir() {
    var mini = TEL_ETROIT ? 380 : 650, maxi = TEL_ETROIT ? 1100 : 1500, t0 = performance.now();
    if (lenis) lenis.stop();
    var im = $('.miroir img');
    var pret = Promise.all([
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      im && im.decode ? im.decode().catch(function () {}) : Promise.resolve()
    ]);
    var fini = false;
    function partir() {
      if (fini) return; fini = true;
      H.classList.add('ouvre'); observer();
      setTimeout(function () { H.classList.remove('ouverture', 'ouvre'); var o = $('.ouv'); if (o) o.remove(); if (lenis) lenis.start(); }, TEL_ETROIT ? 380 : 620);
    }
    pret.then(function () { setTimeout(partir, Math.max(0, mini - (performance.now() - t0))); });
    setTimeout(partir, maxi);
  }
  if (OUV) ouvrir(); else { H.classList.remove('ouverture'); observer(); }
})();
