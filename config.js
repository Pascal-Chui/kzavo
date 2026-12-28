/* KZAVO — configuration publique du site.
   Uniquement des valeurs publiques, faites pour être vues par le navigateur : l'adresse du
   projet Supabase et sa clé « publishable » (sb_publishable_… ou ancienne clé anon). Jamais de
   clé secrète, de clé service_role ni de clé OpenAI ici.
   Vide = connexion Google et IA distante désactivées : le site fonctionne comme avant. */
globalThis.KZAVO_CONFIG = {
  supabaseUrl: "",       // ex. https://<ref>.supabase.co
  publishableKey: "",    // Supabase → Project Settings → API Keys → publishable
  aiGatewayUrl: ""       // ex. https://<ref>.supabase.co/functions/v1/ai-gateway (atelier)
};
