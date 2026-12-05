/* ============================================================
   Aubaine du Kivu — interactions du site
   ============================================================ */

(function () {
  'use strict';

  /* ------------------------------------------------------------
     CONFIGURATION
     NUMÉROS WhatsApp au format international, sans « + » ni espaces.
     Les deux numéros sont disponibles pour WhatsApp.
     Local RDC : 0851306600 / 0899858093.
     ------------------------------------------------------------ */
  const CONFIG = {
    whatsapp: [
      '243851306600',  // local : 0851306600
      '243899858093'   // local : 0899858093
    ],
    currency: 'FC',
    freeDeliveryFrom: 50000
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const fmt = (n) => new Intl.NumberFormat('fr-FR').format(n) + ' ' + CONFIG.currency;
  const normaliser = (txt) => String(txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  /* ------------------------------------------------------------
     En-tête collant + menu mobile
     ------------------------------------------------------------ */
  const header = $('#header');
  const burger = $('#burger');
  const nav = $('#nav');

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger && nav) {
    burger.addEventListener('click', () => {
      const ouvert = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(ouvert));
      burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    $$('.nav__link', nav).forEach((lien) => {
      lien.addEventListener('click', () => {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------
     Apparition progressive
     ------------------------------------------------------------ */
  const elementsReveal = $$('.reveal');
  if ('IntersectionObserver' in window && elementsReveal.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elementsReveal.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i % 4, 3) * 60 + 'ms';
      observer.observe(el);
    });
  } else {
    elementsReveal.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  const toast = $('#toast');
  let toastTimer = null;
  function dire(message) {
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  /* ------------------------------------------------------------
     Panier
     ------------------------------------------------------------ */
  const CLE_PANIER = 'aubaine-panier-v1';
  let panier = [];

  try {
    const brut = localStorage.getItem(CLE_PANIER);
    if (brut) {
      const parsed = JSON.parse(brut);
      if (Array.isArray(parsed)) panier = parsed.filter((l) => l && l.id && l.qty > 0);
    }
  } catch (e) { /* stockage indisponible */ }

  const drawer = $('#drawer');
  const overlay = $('#drawer-overlay');
  const cartItems = $('#cart-items');
  const cartCount = $('#cart-count');
  const cartTotal = $('#cart-total');
  const cartOpen = $('#cart-open');
  const cartClose = $('#cart-close');
  const checkout = $('#checkout');

  const total = () => panier.reduce((somme, l) => somme + l.price * l.qty, 0);
  const quantite = () => panier.reduce((somme, l) => somme + l.qty, 0);

  function sauvegarder() {
    try { localStorage.setItem(CLE_PANIER, JSON.stringify(panier)); } catch (e) { /* ignore */ }
  }

  function rendrePanier() {
    if (!cartItems) return;

    if (!panier.length) {
      cartItems.innerHTML =
        '<div class="drawer__empty">' +
          '<p>Votre panier est vide pour le moment.</p>' +
          '<a class="btn btn--forest btn--sm" href="index.html#boutique" data-close-cart>Découvrir la boutique</a>' +
        '</div>';
    } else {
      cartItems.innerHTML = panier.map((l) => (
        '<article class="cart-item" data-id="' + l.id + '">' +
          '<img src="' + l.image + '" alt="" width="64" height="64">' +
          '<div>' +
            '<p class="cart-item__name">' + l.name + '</p>' +
            '<p class="cart-item__price">' + fmt(l.price) + '</p>' +
          '</div>' +
          '<div class="cart-item__controls">' +
            '<span class="qty">' +
              '<button type="button" data-qty="-1" aria-label="Retirer une unité">−</button>' +
              '<span>' + l.qty + '</span>' +
              '<button type="button" data-qty="1" aria-label="Ajouter une unité">+</button>' +
            '</span>' +
            '<button type="button" class="cart-item__remove" data-remove>Retirer</button>' +
          '</div>' +
        '</article>'
      )).join('');
    }

    if (cartCount) cartCount.textContent = String(quantite());
    if (cartTotal) cartTotal.textContent = fmt(total());

    if (checkout) {
      checkout.disabled = !panier.length;
      checkout.style.opacity = panier.length ? '1' : '.55';
      checkout.style.cursor = panier.length ? 'pointer' : 'not-allowed';
    }
  }

  function ajouter(produit) {
    const existant = panier.find((l) => l.id === produit.id);
    if (existant) existant.qty += 1;
    else panier.push({ ...produit, qty: 1 });
    sauvegarder();
    rendrePanier();
    dire(produit.name + ' ajouté au panier.');
  }

  let dernierFocus = null;

  function ouvrirPanier() {
    if (!drawer || !overlay) return;
    dernierFocus = document.activeElement;
    drawer.hidden = false;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-visible'));
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (cartClose) cartClose.focus();
  }

  function fermerPanier() {
    if (!drawer || !overlay) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-visible');
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) {
        overlay.hidden = true;
        drawer.hidden = true;
      }
    }, 320);
    document.body.style.overflow = '';
    if (dernierFocus && typeof dernierFocus.focus === 'function') dernierFocus.focus();
  }

  if (cartOpen) cartOpen.addEventListener('click', ouvrirPanier);
  if (cartClose) cartClose.addEventListener('click', fermerPanier);
  if (overlay) overlay.addEventListener('click', fermerPanier);

  $$('[data-open-cart]').forEach((btn) => btn.addEventListener('click', ouvrirPanier));
  $$('[data-close-cart]').forEach((btn) => btn.addEventListener('click', () => { fermerPanier(); }));

  document.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && drawer && drawer.classList.contains('is-open')) fermerPanier();
  });

  /* Ajout au panier (délégation : boutons présents et futurs) */
  document.addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('[data-add]');
    if (!bouton) return;
    evenement.preventDefault();
    ajouter({
      id: bouton.dataset.id,
      name: bouton.dataset.name,
      price: Number(bouton.dataset.price),
      image: bouton.dataset.image
    });
    ouvrirPanier();
  });

  /* Quantités et suppression dans le panier */
  if (cartItems) {
    cartItems.addEventListener('click', (evenement) => {
      const ligne = evenement.target.closest('.cart-item');
      if (!ligne) {
        if (evenement.target.closest('[data-close-cart]')) fermerPanier();
        return;
      }
      const id = ligne.dataset.id;
      const article = panier.find((l) => l.id === id);
      if (!article) return;

      const boutonQte = evenement.target.closest('[data-qty]');
      if (boutonQte) {
        article.qty += Number(boutonQte.dataset.qty);
        if (article.qty <= 0) panier = panier.filter((l) => l.id !== id);
      }

      if (evenement.target.closest('[data-remove]')) {
        panier = panier.filter((l) => l.id !== id);
      }

      sauvegarder();
      rendrePanier();
    });
  }

  /* Commande WhatsApp */
  if (checkout) {
    checkout.addEventListener('click', () => {
      if (!panier.length) {
        dire('Votre panier est vide.');
        return;
      }

      const lignes = panier.map((l) => '• ' + l.qty + ' × ' + l.name + ' — ' + fmt(l.price * l.qty));
      const message =
        'Bonjour Aubaine du Kivu, je souhaite commander :\n\n' +
        lignes.join('\n') +
        '\n\nTotal : ' + fmt(total()) +
        '\n\nMerci de me confirmer la livraison.';

      const numeros = (Array.isArray(CONFIG.whatsapp) ? CONFIG.whatsapp : [CONFIG.whatsapp])
        .map((n) => String(n || '').replace(/[^\d]/g, ''))
        .filter((n) => n.length >= 9);

      if (numeros.length) {
        // Les deux numéros sont disponibles sur la page ; la commande s'ouvre sur le premier.
        window.open('https://wa.me/' + numeros[0] + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
        return;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(message)
          .then(() => dire('Commande copiée : collez-la dans WhatsApp pour finaliser.'))
          .catch(() => dire('Commande prête : envoyez-la nous par WhatsApp ou par téléphone.'));
      } else {
        dire('Commande prête : envoyez-la nous par WhatsApp ou par téléphone.');
      }
    });
  }

  /* ------------------------------------------------------------
     Spot publicitaire : 6 séquences de 10 s jouées en continu
     ------------------------------------------------------------ */
  const pubVideo = $('#pubVideo');
  if (pubVideo) {
    let pubPlaylist = [];
    try { pubPlaylist = JSON.parse(pubVideo.dataset.playlist || '[]'); } catch (e) { pubPlaylist = []; }
    if (!pubPlaylist.length) {
      const first = pubVideo.querySelector('source');
      pubPlaylist = [first ? first.getAttribute('src') : ''].filter(Boolean);
    }
    let pubIndex = 0;
    const pubCounter = $('#pubCounter');
    const pubChapters = $('#pubChapters');
    const pubChips = $$('.video__chip', pubChapters);

    const pubAfficher = () => {
      if (pubCounter) {
        pubCounter.textContent = 'Séquence ' + (pubIndex + 1) + ' / ' + pubPlaylist.length;
      }
      pubChips.forEach((chip, i) => chip.setAttribute('aria-current', String(i === pubIndex)));
    };

    const pubCharger = (index, autoplay) => {
      if (!pubPlaylist.length) return;
      pubIndex = Math.max(0, Math.min(index, pubPlaylist.length - 1));
      const src = pubPlaylist[pubIndex];
      if (pubVideo.getAttribute('src') !== src) pubVideo.setAttribute('src', src);
      pubVideo.load();
      pubAfficher();
      if (autoplay) {
        const p = pubVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    };

    pubChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        pubCharger(Number(chip.dataset.index) || 0, !pubVideo.paused);
      });
    });

    // La séquence suivante démarre automatiquement ; on s'arrête après la 6e.
    pubVideo.addEventListener('ended', () => {
      if (pubIndex < pubPlaylist.length - 1) pubCharger(pubIndex + 1, true);
      else pubAfficher();
    });

    // Si le navigateur a déjà chargé la 1re source via <source>, on synchronise l'index.
    pubAfficher();
  }

  rendrePanier();

  /* ------------------------------------------------------------
     Filtres et recherche boutique
     ------------------------------------------------------------ */
  const cartesProduits = $$('.produit');
  const chips = $$('.chip');
  const champRecherche = $('#recherche');
  const compteur = $('#shop-count');
  const vide = $('#shop-empty');
  let filtreActif = 'tous';

  function appliquerFiltres() {
    if (!cartesProduits.length) return;
    const recherche = normaliser(champRecherche ? champRecherche.value.trim() : '');
    let visibles = 0;

    cartesProduits.forEach((carte) => {
      const categorie = carte.dataset.cat || '';
      const nom = normaliser(carte.dataset.nom || carte.textContent);
      const okCategorie = filtreActif === 'tous' || categorie === filtreActif;
      const okRecherche = !recherche || nom.includes(recherche);
      const visible = okCategorie && okRecherche;
      carte.classList.toggle('is-hidden', !visible);
      if (visible) visibles += 1;
    });

    if (compteur) compteur.textContent = visibles + (visibles > 1 ? ' produits' : ' produit');
    if (vide) vide.hidden = visibles > 0;
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      filtreActif = chip.dataset.filter || 'tous';
      appliquerFiltres();
    });
  });

  if (champRecherche) {
    let timer = null;
    champRecherche.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        appliquerFiltres();
        if (champRecherche.value.trim()) {
          const boutique = $('#boutique');
          if (boutique) boutique.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 180);
    });
  }

  /* Liens de catégories : appliquer le filtre correspondant */
  $$('[data-filter]').forEach((lien) => {
    if (lien.classList.contains('chip')) return;
    lien.addEventListener('click', () => {
      const cible = lien.dataset.filter;
      if (!cible) return;
      const chip = chips.find((c) => c.dataset.filter === cible);
      if (chip) {
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
      }
      filtreActif = cible === 'rituel' ? 'tous' : cible;
      appliquerFiltres();
    });
  });

  appliquerFiltres();

  /* ------------------------------------------------------------
     Newsletter
     ------------------------------------------------------------ */
  const newsletter = $('#newsletter-form');
  if (newsletter) {
    newsletter.addEventListener('submit', (evenement) => {
      evenement.preventDefault();
      const email = $('#email');
      const valeur = email ? email.value.trim() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valeur)) {
        dire('Veuillez saisir une adresse e-mail valide.');
        if (email) email.focus();
        return;
      }
      dire('Merci ! Votre inscription est enregistrée.');
      newsletter.reset();
    });
  }

  /* ------------------------------------------------------------
     Année du pied de page
     ------------------------------------------------------------ */
  const annee = $('#year');
  if (annee) annee.textContent = String(new Date().getFullYear());
})();
