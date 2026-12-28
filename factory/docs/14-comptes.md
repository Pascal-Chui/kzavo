# Comptes joueurs : connexion avec Google

Un compte KZAVO se crée en un clic avec Google (Supabase Auth). Il sert à deux publics :

- **les créateurs de jeux** (« la personne qui lance les jeux ») : leurs jeux de l'atelier sont gardés en ligne et, avec le rôle `creator`, ils peuvent utiliser l'IA distante dans les limites des quotas ;
- **les joueurs** qui veulent garder leurs points : chaque partie terminée sur la page de jeu est enregistrée dans leur compte.

Sans compte, tout continue de fonctionner comme avant, sur l'appareil.

## Ce qui est en place

| Élément | Fichier | Rôle |
|---|---|---|
| Configuration publique | `config.js` (racine) | adresse du projet Supabase, clé **publique** (publishable), URL de la passerelle IA. Vide = connexion désactivée |
| Connexion et données du compte | `auth.js` (racine) | Google OAuth en flux PKCE, session, profil (nom, avatar), points, jeux créés. SDK Supabase chargé à la demande, version figée, intégrité vérifiée (SRI) |
| Site | `account.js`, fenêtre « Ton espace » | bouton « Continuer avec Google », nom et avatar, déconnexion |
| Page de jeu | `factory/play/` | fin de partie : points enregistrés si connecté, sinon invitation à se connecter |
| Atelier | `factory/studio/` | « Enregistrer dans mon compte », liste des jeux du compte (revalidés), jeton transmis à la passerelle IA |
| Base | `supabase/migrations/20261228000000_accounts.sql` | `profiles`, `game_results`, `user_games`, vue `player_stats` ; RLS « chacun chez soi » |
| Auth Supabase | `supabase/config.toml` | Google activé, adresses de retour autorisées, comptes anonymes désactivés |

### Données gardées

- `profiles` : nom et avatar Google, langue, rôle (`player`, `creator`, `admin`). Créé automatiquement à la première connexion. L'utilisateur peut changer son nom et sa langue, **jamais son rôle**.
- `game_results` : jeu, issue (victoire, défaite, égalité, fin), points, difficulté, nombre de joueurs, date. Limité à 120 parties par heure et par compte.
- `user_games` : brouillons de l'atelier (`kzavo-draft/1`, 200 Ko au plus), privés ; `submitted` / `published` réservés à la relecture.
- `player_stats` : par jeu, parties jouées, victoires, meilleur score, total, dernière partie (calculée avec les droits de l'utilisateur : seulement ses lignes).

L'adresse e-mail reste dans `auth.users` ; elle n'est ni recopiée ni affichée.

## Mise en route

**État (27/12/2026)** : étapes 1 à 6 faites pour le projet `ionglsluvsozvqclcmax` (région Canada, plan gratuit). Il reste à publier le site (fusion de la pull request).

### Étapes

1. **Projet Supabase KZAVO.** Le compte Supabase connecté ne contient aujourd'hui que `VibeState-prod`, sans rapport avec KZAVO : créer un projet dédié (le plan gratuit suffit pour commencer), puis `supabase link --project-ref <ref>`.
2. **Google Cloud Console** → APIs & Services :
   - écran de consentement OAuth : application **External**, nom « KZAVO », logo, adresse de contact ;
   - Credentials → Create credentials → **OAuth client ID** → type **Web application** ;
   - Authorized JavaScript origins : `https://pascal-chui.github.io` ;
   - Authorized redirect URIs : `https://<ref>.supabase.co/auth/v1/callback` ;
   - copier l'identifiant client et le secret.
3. **Supabase → Authentication → Sign In / Providers → Google** : activer, coller l'identifiant et le secret (ou `supabase config push` avec `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` et `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` dans l'environnement).
4. **Supabase → Authentication → URL Configuration** : Site URL `https://pascal-chui.github.io/kzavo/`, Redirect URLs `https://pascal-chui.github.io/kzavo/**` (et `http://127.0.0.1:8787/**` pour les essais locaux).
5. **Base** : `supabase db push` (crée les tables de la passerelle IA et des comptes).
6. **`config.js`** : remplir `supabaseUrl` et `publishableKey` (Project Settings → API Keys → publishable). Ce sont des valeurs publiques, faites pour le navigateur ; la sécurité repose sur les règles RLS. **Jamais** la clé `service_role` / secrète.
7. Publier sur GitHub Pages : le bouton « Continuer avec Google » apparaît dans « Ton espace ».

### Donner le rôle de créateur

```sql
update public.profiles set role = 'creator' where id = '<uuid de l''utilisateur>';
```

Un créateur peut utiliser l'IA distante de l'atelier (quotas par minute et par jour, budget global, arrêt automatique au plafond : voir [12-deploiement.md](12-deploiement.md)) dès que la passerelle est activée. `ai_allowlist` reste disponible pour des quotas individuels.

## Sécurité

- Flux PKCE : le code de retour est échangé par le SDK, puis retiré de l'adresse ; la route du site (`#creer`…) est restaurée.
- La clé publique ne donne accès qu'à ce que les règles RLS autorisent : chacun ne lit et n'écrit que ses lignes ; le rôle ne se modifie que côté service.
- Le jeton de session n'est transmis qu'au SDK et à la passerelle IA de KZAVO (`window.kzavoSession`).
- Le SDK est chargé depuis jsDelivr avec une empreinte SHA-384 : un fichier modifié serait refusé par le navigateur. Pour changer de version, recalculer l'empreinte (`openssl dgst -sha384 -binary supabase.js | openssl base64 -A`).
- Les avatars ne sont affichés que s'ils sont en `https://`.

## Limites et suite prévue

- **Les points sont déclarés par le navigateur.** Ils suffisent pour garder sa progression, pas pour un classement public : un joueur averti pourrait envoyer un faux score. Avant un classement, vérifier côté serveur : le moteur étant déterministe (graine + liste d'actions), une Edge Function peut rejouer la partie et recalculer le résultat avant de l'enregistrer.
- Le classement du site reste fictif tant que cette vérification n'existe pas.
- Pas encore de page « Mes statistiques » : les données sont prêtes (`KZAVO_AUTH.stats()`, vue `player_stats`).
- La progression enregistrée sur l'appareil avant la connexion (favoris, concepts) n'est pas encore fusionnée avec le compte.
