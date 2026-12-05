# Aubaine du Kivu — site vitrine & boutique

Site statique (HTML / CSS / JavaScript, sans dépendance ni build) pour les pommades
**Aubaine du Kivu** et **Zira**. Il reprend le style « soins naturels » : vert sauge,
crème, or champagne, titres en serif.

## Ouvrir le site

Double-cliquez sur `index.html`, ou lancez un petit serveur local :

```powershell
# depuis le dossier aubaine-medicament
python -m http.server 8080
# puis http://localhost:8080
```

Un serveur local est préférable : le panier et les polices fonctionnent mieux qu'en
`file://` sur certains navigateurs.

## Contenu du dossier

```
aubaine-medicament/
├─ index.html            accueil (vidéo, boutique, bienfaits, rituel, conseils, contact)
├─ medicament.html       sous-page « Médicament » (présentation + spot publicitaire 60 s)
├─ css/style.css         thème complet + responsive + impression
├─ js/app.js             panier, filtres, recherche, menu, newsletter, commande WhatsApp
├─ assets/img/
│  ├─ Rituel du Kivu, Aubaine et Zira.png  collage « Rituel du Kivu, Aubaine et Zira » (fond du héros, version originale)
│  ├─ rituel-kivu.jpg    collage « Rituel du Kivu, Aubaine et Zira » (fond du héros, version web + secours)
│  ├─ panel1..panel6.jpg les six scènes découpées du collage
│  └─ packaging-aubaine.jpg  visuel de référence du modèle
├─ assets/video/         spot publicitaire 60 s + 6 séquences de 10 s — voir plus bas
└─ README.md
```

## À personnaliser avant publication

| Élément | Où | Valeur actuelle |
|---|---|---|
| Numéros WhatsApp | `js/app.js` → `CONFIG.whatsapp` | `243851306600`, `243899858093` (`+243 851 306 600` / `+243 899 858 093`, locaux `0851306600` / `0899858093`) |
| Téléphone | `index.html` (pied de page, `tel:`) | `+243851306600` (`0851306600`) + `+243899858093` (`0899858093`) |
| E-mail | `index.html` (pied de page, `mailto:`) | `josuemitimajoseph@gmail.com` |
| Prix | `index.html` (`data-price`, `.price`) | Aubaine 75 g : 15 000 FC · Aubaine 25 g : 7 000 FC · Zira 50 g : 12 000 FC · Coffret duo : 22 000 FC |
| Note et témoignages | `index.html` section « La confiance de nos clients » | exemples à remplacer |
| Adresse | `index.html` pied de page | Bukavu, Sud-Kivu, RDC |

Pour activer la commande directe, mettez les numéros au format international sans `+`
ni espaces. **Les deux numéros sont disponibles pour WhatsApp** :

```js
const CONFIG = {
  whatsapp: ['243851306600', '243899858093'],  // locaux : 0851306600 / 0899858093
  currency: 'FC',
  freeDeliveryFrom: 50000
};
```

Si le tableau reste vide, le bouton « Commander » copie le récapitulatif de la commande
dans le presse-papiers : le client le colle dans WhatsApp.

## Fonctionnalités

- Panier persistant (`localStorage`), quantités, total en FC, tiroir accessible (Échap).
- Filtres par catégorie + recherche instantanée sans accents.
- Menu mobile, en-tête collant, apparitions au défilement (désactivées si mouvement réduit).
- Formulaire newsletter avec validation côté client.
- Mise en page responsive (4 → 3 → 2 → 1 colonnes selon les sections).
- Accessibilité : lien d'évitement, libellés ARIA, focus visible, contrastes soignés.
- Feuille d'impression (masque le panier, le menu et les appels à l'action).

## Vidéos

Le spot publicitaire est dans `index.html` (`section#pub`). Le dossier
`assets/video/` contient **six séquences de 10 s** qui sont jouées en continu pour
un spot de **60 secondes** :

```
aubaine-medicament/assets/video/
├─ aubaine-kivu-01.mp4     ← 1re séquence (utilisée aussi comme source de secours <source>)
├─ aubaine-kivu-02.mp4
├─ aubaine-kivu-03.mp4
├─ aubaine-kivu-04.mp4
├─ aubaine-kivu-05.mp4
├─ aubaine-kivu-06.mp4
└─ aubaine-kivu-pub-audiovizuel.mp4  ← copie de la 1re séquence pour la solution de secours
```

Sans JavaScript, la 1re séquence reste lisible. Avec JavaScript, la séquence
suivante démarre automatiquement à la fin de la précédente, on s’arrête après la
6e, et six puces **01…06** permettent de sauter directement à une séquence.

Fichiers source utilisés (MP4, 1280 × 720, 24 fps, 10 s chacun, triés par ordre
de génération) : `gemini_generated_video_*.mp4`, `VID-20260808-WA0161(1).mp4`.
Renommés en `aubaine-kivu-01…06.mp4` dans `assets/video/`.

Pour une vidéo hébergée ailleurs, remplacez les chemins `src` par des URLs
complètes (MP4). Le poster affiche « Rituel du Kivu, Aubaine et Zira ».

## Mise en ligne

**Netlify / Vercel / Cloudflare Pages** : glissez le dossier `aubaine-medicament`
dans l'interface, ou pointez le projet vers ce dossier. Aucune commande de build,
le dossier est déjà prêt à servir.

**GitHub Pages** : poussez le contenu du dossier dans le dépôt, puis activez Pages
sur la branche principale.

**Hébergement classique** : envoyez `index.html`, `css/`, `js/` et `assets/` par FTP.

## Crédits et mentions

Les visuels proviennent des images fournies par la marque. Les pommades sont des
produits cosmétiques à base de plantes : elles ne remplacent pas un avis médical.
La mention figure déjà dans le pied de page ; complétez-la avec vos mentions légales
et votre politique de livraison avant l'ouverture au public.
