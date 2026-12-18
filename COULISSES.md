# Coulisses Légendes Fortuna — notes techniques

Site : https://pkt27h9krj-cloud.github.io/l-gende-Fortuna/ (GitHub Pages, dépôt `pkt27h9krj-cloud/l-gende-Fortuna`, branche `main`).
Publication : connecteur GitHub, fichier par fichier (`push-files`, UTF-8 uniquement, 16 Mio max par envoi).
Aucun datacenter chez le créateur : tout vit sur GitHub Pages, gratuit.

## Zone de test (point 4) — /test/

- Adresse : https://pkt27h9krj-cloud.github.io/l-gende-Fortuna/test/ (non référencée, `noindex`, bandeau 🧪 ZONE DE TEST).
- Principe : toute nouvelle version de l'accueil arrive d'abord dans `test/index.html`, elle est testée là, puis promue sur `index.html` (le lien principal que les joueurs utilisent).
- Léger : `test/index.html` réutilise les jeux du site principal (`../games/...`), pas de copie des 53 Mo. Si un jeu change, on publie d'abord sa copie candidate dans `test/games/<jeu>.html` et on pointe le GAMES de la page de test dessus, puis promotion.
- Régénération : `python3 test/generer-test.py` reconstruit `test/index.html` depuis l'`index.html` candidat (chemins `../games/`, pas de service worker pour ne pas polluer le cache du vrai jeu, bandeau test).
- ⚠️ Sauvegardes : `localStorage` est par origine, et `/test/` est sur la même origine que le jeu principal → mêmes sauvegardes des deux côtés. Tester dans /test/ peut donc toucher la vraie progression du testeur. Le signaler avant tout test destructeur ; utiliser le code de sauvegarde ci-dessous avant.
- Les statistiques ne comptent pas les visites de /test/.

## Sauvegarde des joueurs (point 2)

- Aujourd'hui, sans compte ni serveur : **code de sauvegarde unifié** dans Profil → « 💾 Sauvegarde unifiée ». Il contient toute la progression des 4 jeux + profil (toutes les clés `localStorage` sauf les réglages de notification propres à l'appareil), format `LF-SAVE-1.<données>.<somme de contrôle>`. Restauration validée avant écriture : code abîmé = aucun changement. Ce n'est **pas** un compte en ligne : qui perd son code et son téléphone perd sa progression.
- Vrai serveur de sauvegarde, plan pour le jour de la vente (chiffré, à revérifier au moment venu) :
  - Option A : Supabase gratuit (Postgres + authentification e-mail/Apple) — 0 € jusqu'à ~50 000 utilisateurs actifs/mois, projet mis en pause après 1 semaine d'inactivité sur le plan gratuit (à surveiller), puis ~25 $/mois le plan Pro.
  - Option B : Firebase gratuit (Spark) — authentification + Firestore, quotas quotidiens gratuits, puis facturation à l'usage (Blaze) quelques €/mois à petite échelle.
  - Dans les deux cas : un compte à créer par le créateur (avec sa mère pour la vente), mentions légales/confidentialité, et le code de sauvegarde actuel reste le filet de secours hors-ligne.

## Musiques Street Racing (point 3) — qualité intouchable

- Preuve du 2026-12-18, SHA-256 identiques au bit près entre trois sources :
  - `music1` : `1eebf1ddb3a9f9bb2b765c10aa2c0a020d505d0ba01c72d27c8cb3616e47db5a` (5 655 031 octets)
  - `music2` : `fcb15f458a1bda7dc70c5f65f846cbb5bfafbbf643b9abb1eeba386b9ac242c6` (5 588 994 octets)
  - sources comparées : morceaux encodés `games/music*-*.txt` décodés = `games/music*.mp3` = originaux `assets/audio/music*-original.mp3`. Aucune recompression, jamais.
- Limite du connecteur GitHub : il ne pousse que du texte UTF-8, les mp3 binaires sont refusés (« not UTF-8 »). Les mp3 directs ne sont donc pas encore sur GitHub Pages (404 vérifié le 2026-12-18).
- Le jeu essaie d'abord le mp3 direct en streaming (`HEAD music1.mp3`), et retombe proprement sur les morceaux encodés si absent. Le jour où les mp3 seront déposés dans le dépôt (par l'interface web GitHub, glisser-déposer), le streaming s'activera tout seul, sans changement de code.
- Poids réel sur le réseau : GitHub Pages compresse les morceaux en gzip → ~5,63 Mo + ~5,60 Mo transférés, soit pratiquement le poids des mp3 (5,66 + 5,59 Mo). Le gain du direct sera surtout le démarrage immédiat en streaming et moins de mémoire, pas les octets. Le service worker met maintenant les morceaux en cache : les écoutes suivantes ne retéléchargent rien.

## Statistiques et tableau de bord du souverain (point 5)

- Page : https://pkt27h9krj-cloud.github.io/l-gende-Fortuna/empire/ (non reliée depuis le jeu, `noindex`, fond sombre, VoiceOver).
- Événements anonymes agrégés, aucun cookie, aucune donnée personnelle, aucun identifiant : visites de l'arcade (par jour, 7 derniers jours), ouvertures par jeu, difficultés choisies (Galaxie Attack, Flammes), tranches de progression (niveau casino, éliminations Galaxie, XP Flammes, cristaux Street Racing), comptées au plus une fois par jour et par appareil.
- Compteur : service gratuit sans compte `countapi.mileshilliard.com`. Limite honnête : les compteurs sont publics pour qui connaît leurs clés (visibles dans le code source), donc lisibles et gonflables par un curieux déterminé. Ce n'est pas un coffre-fort et aucun faux mot de passe n'est vendu comme protection.
- Ne pas se compter soi-même : ouvrir le jeu une fois avec `?me=1` à la fin de l'adresse sur son iPhone.
- Vrai tableau privé, plan exact si le créateur veut : créer un compte gratuit GoatCounter (goatcounter.com, e-mail + nom de site, sans cookies ni données personnelles, gratuit pour usage raisonnable) ou Cloudflare Web Analytics (compte Cloudflare gratuit, beacon sans cookies) ; Muse branche ensuite le script fourni et les chiffres vivent derrière sa connexion. Rien n'a été créé à son nom.

## Cache / service worker

- `sw.js` v2 : réseau d'abord pour le code et les pages (fini l'ancienne version ressortie en premier), cache seulement en secours hors-ligne ; musiques en cache d'abord (fichiers immuables).
