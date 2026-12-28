# BCB Clôture — site web (Next.js)

Site vitrine de BCB Clôture (installation et rénovation de clôtures et portails, Hérault),
reconstruit avec Next.js (App Router), TypeScript et Tailwind CSS, avec génération statique
(SSG) pour la performance et le SEO.

## Développement local

```bash
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # build de production (pages statiques)
npm run start   # sert le build de production
npm run lint    # vérifie le code
```

## Variables d'environnement

Copier `.env.local.example` vers `.env.local` et compléter :

```bash
cp .env.local.example .env.local
```

| Variable            | Description                                                                 |
| -------------------- | ---------------------------------------------------------------------------- |
| `SMTP_HOST`         | Serveur SMTP de la boîte mail OVH (visible dans le manager OVH, offre Zimbra). |
| `SMTP_PORT`         | Port SMTP : `465` (SSL) ou `587` (STARTTLS).                                  |
| `SMTP_USER`         | Adresse de la boîte mail, ex: `direction@bcbcloture.fr`.                      |
| `SMTP_PASS`         | Mot de passe de la boîte mail.                                                |
| `CONTACT_TO_EMAIL`  | Adresse qui reçoit les demandes de devis (ex: `direction@bcbcloture.fr`).      |
| `CONTACT_FROM_EMAIL`| Adresse d'expédition (la boîte SMTP ou un alias autorisé).                    |

Sans configuration SMTP, le formulaire de contact reste fonctionnel côté interface mais renvoie
un message d'erreur clair au lieu d'envoyer un e-mail (pas de crash serveur).

## Configurer l'envoi d'e-mails (SMTP de la boîte OVH Zimbra)

Le formulaire envoie les e-mails via le serveur SMTP de la boîte mail OVH (offre Zimbra),
avec [nodemailer](https://nodemailer.com). Aucun service externe supplémentaire n'est nécessaire.

1. Dans le manager OVH, créer l'adresse `direction@bcbcloture.fr` dans l'organisation Zimbra
   (Web Cloud > Emails > Zimbra).
2. Relever les paramètres SMTP dans les informations générales du service Zimbra
   (serveur sortant et port).
3. Copier `.env.local.example` vers `.env.local` et renseigner `SMTP_HOST`, `SMTP_PORT`,
   `SMTP_USER` et `SMTP_PASS` (en local, puis dans les variables d'environnement de
   l'hébergement en production).
4. `CONTACT_FROM_EMAIL` doit être la boîte authentifiée (`SMTP_USER`) ou un alias autorisé
   sur cette boîte, sinon le serveur SMTP refusera l'envoi.

Le formulaire de contact (`app/api/contact/route.ts`) envoie automatiquement :
- une notification interne à `CONTACT_TO_EMAIL` avec le détail de la demande ;
- un accusé de réception au client, à l'adresse e-mail qu'il a saisie.

## Interface d'administration (`/admin`)

Une interface protégée par mot de passe permet de remplacer les images du site
sans toucher à Git ni à Vercel. Chaque remplacement est **commité dans le repo**
(dans `public/images/`) via l'API GitHub, ce qui déclenche le redéploiement
automatique Vercel : le site est à jour en environ une minute.

### Configuration

1. Ajouter les variables d'environnement (en local dans `.env.local`, en production
   dans Vercel > Settings > Environment Variables) :

   | Variable         | Description                                                        |
   | ---------------- | ------------------------------------------------------------------ |
   | `ADMIN_PASSWORD` | Mot de passe d'accès à `/admin` (long et unique).                  |
   | `GITHUB_TOKEN`   | Fine-grained PAT GitHub, limités à ce repo, permission **Contents: Read and write**. |
   | `GITHUB_REPO`    | `Courtialhugo3-collab/website`.                                     |
   | `UPSTASH_REDIS_REST_URL`   | URL REST de la base Upstash Redis (rate limiting anti-flood). |
   | `UPSTASH_REDIS_REST_TOKEN` | Token REST de la base Upstash Redis.                      |

2. Pour créer le token : GitHub > Settings > Developer settings > Personal access
   tokens > Fine-grained tokens > Generate new token → sélectionne uniquement ce
   repo et la permission Contents en lecture/écriture.

### Utilisation

- Ouvre `/admin`, connecte-toi avec `ADMIN_PASSWORD` (session de 7 jours par cookie
  sécurisé httpOnly). L'admin est organisé en sous-pages avec barre de navigation :
  `/admin` (tableau de bord), `/admin/email`, `/admin/categories`, `/admin/avis`,
  `/admin/images`. Un bouton « Voir le site ↗ » ouvre le site public.
- La session est vérifiée dans le layout **et** dans chaque page (garde anti-fuite :
  sans session, aucun contenu n'est sérialisé dans le payload RSC de la réponse).
- **E-mail de confirmation** : active/désactive l'auto-réponse envoyée au client,
  modifie le sujet et le message (placeholders `{nom}` et `{dateRetour}`), et active
  le **mode absence** (vacances…) avec message dédié et date de retour. Un aperçu en
  direct montre le rendu avec un nom d'exemple. La sauvegarde committe
  `content/site-settings.json` → redéploiement Vercel (~1 minute).
- **Catégories de clôtures** : modifie le titre, le badge et l'image de chaque carte,
  réordonne-les avec les flèches ↑↓, ajoute ou supprime une catégorie (image JPEG requise
  à la création, slug généré automatiquement). Données dans `content/services.json`,
  lues par `components/ServicesGrid.tsx`.
- **Avis clients** : modifie la citation, l'auteur, le rôle et la photo de chaque avis
  (sans photo, les initiales sont affichées), réordonne, ajoute ou supprime.
  Données dans `content/testimonials.json`, lues par `components/Testimonials.tsx`.
- **Images** : pour chaque emplacement fixe restant (logo, hero, process, équipe, conseils),
  choisis un fichier (5 Mo max),
  prévisualise-le, puis clique sur **Remplacer**. Respecte le ratio et le format indiqués.
- **Logo** : emplacement optionnel en tête de liste. Tant qu'aucune image n'est uploadée,
  l'en-tête affiche le texte « BCB Clôture » ; dès qu'un **PNG** est uploadé, il remplace
  le texte. Le bouton « Supprimer l'image (revenir au texte) » ramène le logo texte
  (suppression du fichier via l'API GitHub → redéploiement).
- La page n'est pas indexée par les moteurs de recherche (`robots: noindex`).

## Sécurité

- Session admin : cookie httpOnly signé HMAC, comparaison timing-safe, garde dans le
  layout **et** dans chaque page (anti-fuite du payload RSC).
- Rate limiting : l'IP client est lue en **dernière** entrée de `X-Forwarded-For`
  (celle ajoutée par le proxy Vercel — les entrées précédentes sont forgeables).
- Formulaire de contact : honeypot, `startedAt` obligatoire et borné (2 s – 24 h),
  limites de longueur par champ, rejet des caractères de contrôle (anti-injection
  d'en-têtes e-mail, en complément du nettoyage de nodemailer).
- En-têtes HTTP de sécurité dans `next.config.js` : `X-Content-Type-Options`,
  `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS.
  CSP volontairement absente (Next.js injecte des scripts inline — à mettre en
  place par nonce dans une itération dédiée).
- `.gitignore` couvre `.env*` (avec exception pour `.env*.example`).
- Audit de sécurité externe (agent) : rapport complet dans l'historique de session ;
  packs B (session durcie avec SESSION_SECRET) et C (CAPTCHA Turnstile) non implémentés.

## Protection anti-flood (rate limiting)

Le formulaire de contact est limité à **5 soumissions par heure et par IP**, et le
login admin à **10 tentatives par heure et par IP**, via Upstash Redis
([console.upstash.com](https://console.upstash.com), offre gratuite). En cas de
dépassement, l'API répond `429`.

Le rate limiting est **fail-open** : si les variables Upstash ne sont pas configurées
ou si Redis rencontre une erreur, les requêtes sont laissées passer (l'erreur est
loguée) — un vrai client n'est jamais bloqué à cause d'une panne du service.

### Limites connues (v1)

- Formats acceptés : JPEG pour les photos, PNG pour le logo (fond transparent conseillé).
- Les emplacements d'images « fixes » restants sont définis dans `lib/image-slots.ts`.
- Les textes de sections (titres, paragraphes hors catégories/avis/e-mail) ne sont pas
  encore éditables depuis l'admin.

## Remplacer les images placeholders

Toutes les images sont pour l'instant remplacées par des blocs "Photo à ajouter" (composant
`ImagePlaceholder`) indiquant le nom de fichier attendu. Déposer les vraies photos dans
`public/images/` avec exactement ces noms, puis remplacer le composant `ImagePlaceholder`
correspondant par une balise `<Image src="/images/..." ... />` (next/image) :

| Fichier | Utilisation | Ratio |
| --- | --- | --- |
| `hero.jpg` | Grande photo du hero (pose de clôture) | 5:4 |
| `process.jpg` | Photo illustrant la pose (section "process") | 4:5 |
| `equipe.jpg` | Équipe/chantier (section "pourquoi nous") | 4:3 |
| `services/grillage-rigide.jpg` | Carte service | 4:3 |
| `services/portail-aluminium.jpg` | Carte service | 4:3 |
| `services/grillage-souple.jpg` | Carte service | 4:3 |
| `services/occultant-brande.jpg` | Carte service | 4:3 |
| `services/cloture-pvc.jpg` | Carte service | 4:3 |
| `services/cloture-aluminium.jpg` | Carte service | 4:3 |
| `temoignage.jpg` | Photo client (section avis) | 1:1 |
| `tips/choisir-cloture.jpg` | Carte conseil | 16:10 |
| `tips/preparer-terrain.jpg` | Carte conseil | 16:10 |
| `tips/entretenir-cloture.jpg` | Carte conseil | 16:10 |

**Recommandé : de vraies photos plutôt que de l'IA pour `equipe.jpg` et `temoignage.jpg`.**
Une photo de visage générée par IA peut sonner faux (mains, regard, texture de peau) et nuit à
la confiance sur une page qui parle de "votre équipe" ou d'un client réel. Pour ces deux fichiers,
privilégier une vraie photo de chantier/d'équipe si possible. Pour les 11 autres visuels (produits,
matériaux, gros plans sans visage), l'IA fonctionne bien — voir prompts ci-dessous.

## Générer les images avec l'IA

### Quel outil utiliser

**Recommandé : Midjourney (v7).** C'est aujourd'hui l'outil qui donne le rendu le plus
photoréaliste pour ce type de photo "éditorial extérieur" (lumière, matières, profondeur de
champ), et surtout il permet de garder une **cohérence visuelle** entre toutes les images via
un style de référence (`--sref`) — exactement ce qui manquait sur la V1 du site.

Alternatives valables :
- **Adobe Firefly** — qualité un peu inférieure à Midjourney mais entraîné uniquement sur du
  contenu sous licence : plus rassurant juridiquement pour des visuels utilisés commercialement
  sur le site d'une entreprise. Dispose aussi d'une "image de référence" pour la cohérence.
- **Flux 1.1 Pro** (via [fal.ai](https://fal.ai) ou [Freepik](https://freepik.com)) — très bon
  photoréalisme et respect du prompt, sans file d'attente Discord, mais la cohérence entre
  images demande de réutiliser manuellement la même seed.

### Comment garder la cohérence entre toutes les images

`--sref` n'est pas une commande de terminal : c'est un paramètre qu'on tape à la fin du texte du
prompt, soit dans la barre de prompt du site [midjourney.com](https://midjourney.com), soit dans
le bot Discord de Midjourney (`/imagine prompt: ...`) — Midjourney n'a pas de CLI.

**Les prompts sont écrits en anglais** : les modèles d'IA image (Midjourney en tête) sont
entraînés majoritairement sur des données anglophones et suivent mieux le prompt, ont un
vocabulaire photo plus précis et un rendu plus cohérent qu'en français.

1. Générer `hero.jpg` en premier, avec le prompt complet ci-dessous (préfixe + partie
   spécifique + paramètres), sans `--sref`.
2. Récupérer un lien vers cette image générée :
   - Site web : clique sur l'image → option "Use as style reference" (ajoutée automatiquement
     au prochain prompt).
   - Discord : clique sur l'image → "Copier le lien" (ou glisse l'image dans le champ de prompt)
     → tu obtiens une URL du type `https://s.mj.run/xxxxx`.
3. Coller cette URL à la fin de chaque prompt suivant, précédée de `--sref` :
   ```
   [style prefix] [prompt spécifique de l'image] --ar <ratio> --v 7 --style raw --sref https://s.mj.run/xxxxx
   ```
   Ajouter `--sw 150` (voire jusqu'à `1000`) juste après pour renforcer l'influence du style de
   référence si le rendu par défaut (`--sw 100`) ne colle pas assez au hero.
4. Pour Firefly / Ideogram : pas de flag texte, il y a directement une option "style reference" /
   "match image style" dans l'interface où glisser `hero.jpg`.

**Style prefix à répéter sur chaque prompt :**

> Professional photography, editorial outdoor lifestyle style, soft warm late-afternoon natural
> light, warm neutral tones (beige, off-white, terracotta), photorealistic rendering, shallow
> depth of field, Mediterranean aesthetic (Hérault region: garrigue scrubland, dry stone walls,
> blurred olive trees in the background), no text or logo in the image, no 3D render or
> illustration look.

### Prompts par image

Chaque ligne = **style prefix + prompt spécifique + paramètres**, à coller en un seul bloc.

| Fichier | Prompt complet (prêt à coller) |
| --- | --- |
| `hero.jpg` | *(pas de `--sref`, c'est la première image)* A tradesman installing an anthracite grey aluminum gate in front of a stone house in the south of France, warm low-angle late-afternoon light, garden with blurred olive trees in the background, wide shot slightly from a low angle, clean sharp hands operating a drill, dark work clothes. `--ar 5:4 --v 7 --style raw` |
| `process.jpg` | Vertical close-up of installing a metal fence post set in concrete, spirit level held against the post, work gloves, blurred Mediterranean garden background. `--ar 4:5 --v 7 --style raw --sref <hero-link>` |
| `equipe.jpg`* | Two tradesmen in matching workwear standing in front of a finished aluminum fence, relaxed natural posture, sunny residential garden, morning light, wide shot. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `services/grillage-rigide.jpg` | Close-up of an anthracite grey rigid mesh fence mounted on metal posts, property boundary with blurred garrigue scrubland behind, sharp focus on the mesh, no people. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `services/portail-aluminium.jpg` | Anthracite grey sliding aluminum gate with vertical slats, driveway entrance with light gravel path, blurred dry-stone facade in the background. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `services/grillage-souple.jpg` | Dark green flexible wire mesh fencing stretched between thin posts, bordering a garden with lawn and low hedges, wide shot at a slight angle. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `services/occultant-brande.jpg` | Heather privacy screening (brande) mounted on a rigid mesh fence, natural golden-brown texture, blurred terrace in the background. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `services/cloture-pvc.jpg` | Off-white PVC vertical slat fence along a garden path, smooth matte texture clearly visible, blurred greenery in the background. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `services/cloture-aluminium.jpg` | Anthracite grey aluminum fence with horizontal slats along a wooden terrace, soft reflections on the metal, blurred Mediterranean garden background. `--ar 4:3 --v 7 --style raw --sref <hero-link>` |
| `temoignage.jpg`* | Square portrait of a homeowner smiling naturally in front of their house, aluminum fence visible and blurred in the background, warm authentic expression, no distorted facial features. `--ar 1:1 --v 7 --style raw --sref <hero-link>` |
| `tips/choisir-cloture.jpg` | Overhead flat lay of fencing material samples — aluminum, PVC, wood, wire mesh — arranged on a light wooden table, tidy minimalist composition. `--ar 16:10 --v 7 --style raw --sref <hero-link>` |
| `tips/preparer-terrain.jpg` | Garden plot being prepared for fence installation, stakes and string marking the install line, groundwork tools placed nearby, morning light. `--ar 16:10 --v 7 --style raw --sref <hero-link>` |
| `tips/entretenir-cloture.jpg` | Close-up of maintaining an aluminum fence, cloth and mild cleaning product applied to a metal slat, visible water droplets, no people. `--ar 16:10 --v 7 --style raw --sref <hero-link>` |

`<hero-link>` = l'URL récupérée à l'étape 2 (ex: `https://s.mj.run/xxxxx`).

\* Pour `equipe.jpg` et `temoignage.jpg`, une vraie photo reste préférable à un visage généré par
IA (voir remarque plus haut) — ces prompts sont un dépannage si aucune photo réelle n'est
disponible avant la mise en ligne.

## À faire avant mise en ligne (checklist de suivi)

- [ ] **Nom de domaine** : acheter/transférer `bcbcloture.fr` chez un registrar (ex: OVH,
      Gandi, Namecheap...) si ce n'est pas déjà fait, et le pointer vers l'hébergement choisi.
- [ ] **Emails professionnels** : créer la boîte `direction@bcbcloture.fr` dans l'offre
      Zimbra OVH et renseigner les variables SMTP (voir section ci-dessus).
- [ ] **Images** : remplacer tous les placeholders, soit par de vraies photos de chantiers, soit
      via les prompts IA fournis ci-dessus (section "Générer les images avec l'IA").
- [ ] **Adresse postale et SIRET** : compléter `lib/site-config.ts` (champ `address` et
      `siret`, actuellement en `TODO`) — utilisés pour le référencement local (schema.org) et
      les mentions légales.
- [ ] **Chiffres clés et avis clients** : remplacer les statistiques (`components/TrustStats.tsx`)
      et les témoignages (`components/Testimonials.tsx`), actuellement des exemples, par les
      vraies données de l'entreprise.
- [ ] **Réseaux sociaux** : renseigner les vrais liens Facebook/Instagram dans
      `lib/site-config.ts` (`social`), actuellement en placeholder.
- [ ] **Hébergement / déploiement** : choisir une solution d'hébergement pour la mise en ligne
      (à définir séparément — non couvert par ce dépôt).
- [ ] **Google Search Console** : une fois le site en ligne sur `bcbcloture.fr`, vérifier la
      propriété du site dans Search Console et soumettre le sitemap (`/sitemap.xml`).

## SEO déjà en place

- Génération statique (SSG) de la page d'accueil.
- Métadonnées (title, description, Open Graph avec `og:image` — hero.jpg 1600×1200 —,
  Twitter Card) centralisées dans `lib/site-config.ts` et `app/layout.tsx`.
- Données structurées `schema.org` (`HomeAndConstructionBusiness`) dans `lib/metadata.ts` :
  `image`, `contactPoint`, `areaServed`, `priceRange`, etc. Les champs encore en `TODO`
  dans `site-config.ts` (adresse, SIRET, réseaux sociaux) sont **omises** du JSON-LD
  automatiquement — ils réapparaîtront dès que les vraies valeurs seront renseignées.
- `sitemap.xml` et `robots.txt` générés automatiquement (`app/sitemap.ts`, `app/robots.ts`) ;
  `robots.txt` référence le sitemap et interdit le crawl de `/admin` et `/api`.
- Polices Sora / Inter / IBM Plex Mono **auto-hébergées** via `next/font/local`
  (fichiers woff2 commités dans `app/fonts/`) : aucun téléchargement réseau n'est
  nécessaire au build, contrairement à `next/font/google` qui dépend de
  fonts.googleapis.com.
- Une seule balise `<h1>` par page, hiérarchie de titres cohérente, texte alternatif descriptif
  sur les visuels.
