# À faire — KZAVO

Liste des tâches reportées. Cocher (`[x]`) quand c'est fait, avec la date.

## 1. Mettre l'IA OpenAI en ligne (passerelle Supabase)

Sans ça, l'atelier fonctionne déjà en ligne (analyse locale gratuite), mais sans l'aide d'OpenAI. Aucun serveur à garder allumé chez soi : la passerelle tourne chez Supabase (projet `kzavo`, référence `ionglsluvsozvqclcmax`). Ouvre des appels **payants** : plafonnés par le budget quotidien (1 $ par défaut, table `ai_settings`).

Commandes détaillées : [factory/docs/12-deploiement.md](../factory/docs/12-deploiement.md), section 3.

- [ ] Déployer la fonction : `cd factory && npm run edge && cd .. && supabase functions deploy ai-gateway`
- [ ] Mettre la clé OpenAI dans les secrets Supabase (saisie par soi-même, jamais dans une conversation ni un fichier versionné) ; `KZAVO_AI_MODE=mock`, `KZAVO_ALLOWED_ORIGINS=https://pascal-chui.github.io`, `KZAVO_AI_MAX_CLASS=complex`
- [ ] Essayer en mode simulé, puis `KZAVO_AI_MODE=live`
- [ ] Allumer les deux interrupteurs : secret `KZAVO_AI_GATEWAY_ENABLED=true` et `update public.ai_settings set enabled = true where id;`
- [ ] Renseigner `aiGatewayUrl: "https://ionglsluvsozvqclcmax.supabase.co/functions/v1/ai-gateway"` dans [config.js](../config.js)
- [ ] Vérifier les prix des modèles sur la grille officielle d'OpenAI (prix actuels venus de comparateurs) ou les fixer dans `OPENAI_PRICING`

## 2. Comptes Google

- [ ] Fusionner la pull request #5 (sinon le bouton Google n'apparaît pas sur le site public)
- [ ] Faire une vraie connexion avec son compte Google (en local : `cd factory && npm run dev`, puis http://127.0.0.1:8787/)
- [ ] Google Cloud → Google Auth Platform → Audience → **Publish app** (en mode « Testing », seuls les testeurs déclarés peuvent se connecter)
- [ ] Se donner le rôle créateur, après la première connexion :
  `update public.profiles set role = 'creator' where id = (select id from auth.users where email = '<adresse>');`

## 3. Plus tard

- [ ] Vérifier les scores côté serveur (rejouer graine + actions) avant tout classement public — voir [factory/docs/14-comptes.md](../factory/docs/14-comptes.md)
- [ ] Page « Mes statistiques » (données prêtes : vue `player_stats`)
- [ ] Choisir une licence et ajouter un fichier `LICENSE` (les briques déclarent `LicenseRef-KZAVO` en attendant)
