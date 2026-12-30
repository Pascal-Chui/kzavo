// Schéma versionné du format de jeu kzavo-game/1 (source unique).
// schema/kzavo-game-1.schema.json en est une copie générée (npm run schemas) pour les outils externes.

export const gameSchema = {
  "$id": "https://pascal-chui.github.io/kzavo/factory/schema/kzavo-game-1.schema.json",
  "title": "kzavo-game/1",
  "description": "Configuration déclarative d'un jeu KZAVO. Aucun texte affiché : seulement des identifiants. Voir docs/05-format-configuration.md.",
  "type": "object",
  "additionalProperties": false,
  "required": ["format", "id", "version", "players", "components"],
  "properties": {
    "format": { "const": "kzavo-game/1" },
    "id": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,47}$" },
    "version": { "type": "integer", "minimum": 1, "maximum": 100000 },
    "category": { "type": "array", "maxItems": 6, "uniqueItems": true, "items": { "$ref": "#/$defs/slug" } },
    "players": {
      "type": "object",
      "additionalProperties": false,
      "required": ["min", "max"],
      "properties": {
        "min": { "type": "integer", "minimum": 1, "maximum": 32 },
        "max": { "type": "integer", "minimum": 1, "maximum": 32 }
      }
    },
    "modes": { "type": "array", "uniqueItems": true, "items": { "enum": ["solo", "local", "online"] } },
    "components": { "type": "array", "minItems": 1, "maxItems": 32, "items": { "$ref": "#/$defs/entry" } },
    "rules": { "type": "array", "maxItems": 16, "items": { "$ref": "#/$defs/entry" } },
    "ai": { "$ref": "#/$defs/ai" },
    "difficulty": {
      "type": "object",
      "additionalProperties": false,
      "required": ["levels"],
      "properties": {
        "default": { "$ref": "#/$defs/slug" },
        "levels": {
          "type": "object",
          "minProperties": 1,
          "maxProperties": 8,
          "propertyNames": { "$ref": "#/$defs/slug" },
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "ai": { "$ref": "#/$defs/ai" },
              "components": { "$ref": "#/$defs/patches" },
              "rules": { "$ref": "#/$defs/patches" }
            }
          }
        }
      }
    },
    "stages": {
      "type": "array",
      "minItems": 1,
      "maxItems": 200,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "properties": {
          "tier": { "$ref": "#/$defs/slug" },
          "seed": { "type": "integer", "minimum": 0 },
          "ai": { "$ref": "#/$defs/ai" },
          "components": { "$ref": "#/$defs/patches" },
          "rules": { "$ref": "#/$defs/patches" }
        }
      }
    }
  },
  "$defs": {
    "slug": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,31}$" },
    "moduleId": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9_-]{0,31}$" },
    "entry": {
      "type": "object",
      "additionalProperties": false,
      "required": ["id", "type"],
      "properties": {
        "id": { "$ref": "#/$defs/moduleId" },
        "type": { "type": "string", "pattern": "^(rule\\.)?[a-z][a-z0-9-]{0,31}$" },
        "options": { "type": "object" },
        "settings": { "type": "array", "maxItems": 8, "uniqueItems": true, "items": { "type": "string", "pattern": "^[A-Za-z][A-Za-z0-9]{0,31}$" } }
      }
    },
    "ai": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "strategy": { "enum": ["random", "greedy", "minimax", "skill", "rule", "mcts"] },
        "depth": { "type": "integer", "minimum": 1, "maximum": 12 },
        "accuracy": { "type": "number", "minimum": 0, "maximum": 1 },
        "playouts": { "type": "integer", "minimum": 1, "maximum": 2000 },
        "holdAt": { "type": "integer", "minimum": 1, "maximum": 1000 }
      }
    },
    "patches": {
      "type": "object",
      "propertyNames": { "$ref": "#/$defs/moduleId" },
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "required": ["options"],
        "properties": { "options": { "type": "object" } }
      }
    }
  }
};
