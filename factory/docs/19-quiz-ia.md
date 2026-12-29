# 19. Quiz créés avec l'IA

## Ce que fait la page

`factory/quiz/` (« Créer un quiz avec l'IA », liée depuis la page Créer et le pied de page) :

1. Le joueur décrit son quiz au clavier ou à la voix (bouton Dicter, reconnaissance vocale du navigateur, dans la langue choisie).
2. Il choisit la forme (énigmes à 10 indices ou questions à 4 choix), le nombre de questions (5 ou 10) et la difficulté.
3. La page appelle la tâche `quiz.create` par la passerelle IA. Le quiz revient vérifié, s'affiche avec la bonne réponse en vert et est enregistré dans le navigateur (`kzavo:quizzes`, 30 au plus).
4. Jouer, copier le lien ou supprimer depuis « Mes quiz ».

## Jouer coûte zéro

Le quiz est joué par le jeu `quiz-perso` (brique `questions`), comme les autres quiz : aucun appel à l'IA pendant la partie. L'adversaire ordinateur suit la politique `ai.choose` (il attend quelques indices, puis répond juste selon sa précision).

- Lien de partage : le quiz est compressé dans l'adresse (`#quiz=…`, deflate puis base64url). Rien n'est stocké sur un serveur.
- Salle : le quiz voyage dans les réglages de la salle ; chaque téléphone reçoit les textes.

## Contrôles

- `factory/schema/quiz.js` : schéma (titre, forme, langue, 1 à 20 questions, 4 choix distincts) et règles en plus : exactement 10 indices pour une énigme, aucun indice qui contient la réponse.
- `factory/ai/core/tasks.js`, tâche `quiz.create` : la demande de l'utilisateur est un texte non fiable, encadré dans le prompt ; sortie JSON stricte ; plafond de 4 000 jetons de sortie ; refus si le contrôle échoue. Le prompt demande des faits exacts, des citations prises seulement dans des traductions du domaine public et aucune référence inventée.
- La page rappelle que l'IA peut se tromper et qu'il faut relire citations, références et dates.

## Où la création fonctionne

| Endroit | Passerelle | Coût |
|---|---|---|
| Ordinateur (`npm run dev`) | `/api/ai` du serveur local, clé dans `.env.local` | selon `KZAVO_AI_MODE` (`mock` gratuit, `live` payant) |
| Site en ligne | fonction Supabase `ai-gateway` (`config.aiGatewayUrl`) | payant, plafonné par `ai_settings` (budget par jour, requêtes par jour et par minute) |

Sans passerelle, la page l'indique et les quiz déjà enregistrés restent jouables.

## Limites

- Les quiz ne sont gardés que dans le navigateur ; un autre appareil les reçoit par lien.
- Le contenu généré n'est relu que par le joueur.
- Le quiz biblique écrit à la main (`content/bible-*.json`) cite les versets de mémoire : à relire.
