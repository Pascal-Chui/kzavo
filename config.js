/* KZAVO — configuration publique du site.
   Uniquement des valeurs publiques, faites pour être vues par le navigateur : l'adresse du
   projet Supabase et sa clé « publishable » (sb_publishable_… ou ancienne clé anon). Jamais de
   clé secrète, de clé service_role ni de clé OpenAI ici.
   Vide = connexion Google et IA distante désactivées : le site fonctionne comme avant. */
globalThis.KZAVO_CONFIG = {
  supabaseUrl: "https://ionglsluvsozvqclcmax.supabase.co",
  publishableKey: "sb_publishable_QNHlvsL2YhRzLMC5c0Q8MA_XxWD1fHJ",
  // Passerelle IA (création de quiz, atelier). Tant que la fonction n'est pas déployée et
  // activée, la page de création l'indique et le reste du site fonctionne normalement.
  aiGatewayUrl: "https://ionglsluvsozvqclcmax.supabase.co/functions/v1/ai-gateway",
  // Salles entre plusieurs téléphones (Supabase Realtime, canal « broadcast », offre gratuite).
  realtimeRooms: true
};
