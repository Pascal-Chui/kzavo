// Fichier généré par factory/scripts/library.mjs : ne pas modifier à la main.
// Manifestes de la bibliothèque de composants (source : library/components/*.json).
export const manifests = [
 {
  "format": "kzavo-component/1",
  "id": "kzavo.board",
  "type": "board",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.board",
  "docs": "docs/05-format-configuration.md",
  "source": "components/board.js",
  "features": [
   "board.grid",
   "pawns",
   "movement.pieces",
   "capture",
   "random.layout",
   "ai.opponent"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "move",
    "undo"
   ],
   "events": [
    "board.moved"
   ],
   "api": [
    "count",
    "finished",
    "hasMoves",
    "inCheck",
    "outcome",
    "piece",
    "size"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rows": {
     "type": "integer",
     "minimum": 1,
     "maximum": 20
    },
    "cols": {
     "type": "integer",
     "minimum": 1,
     "maximum": 20
    },
    "layout": {
     "type": "array",
     "items": {
      "type": "string"
     }
    },
    "legend": {
     "type": "object"
    },
    "floor": {
     "type": [
      "array",
      "null"
     ],
     "items": {
      "type": "string"
     }
    },
    "floorLegend": {
     "type": "object"
    },
    "generator": {
     "type": [
      "object",
      "null"
     ]
    },
    "forward": {
     "type": "object"
    },
    "pieces": {
     "type": "object"
    },
    "mustCapture": {
     "type": "boolean"
    },
    "chain": {
     "type": "boolean"
    },
    "maxCapture": {
     "type": "boolean"
    },
    "lateRemoval": {
     "type": "boolean"
    },
    "royalCheck": {
     "type": "boolean"
    },
    "castling": {
     "type": [
      "object",
      "null"
     ]
    },
    "enPassant": {
     "type": "array",
     "items": {
      "type": "string"
     }
    },
    "quietLimit": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "resetQuiet": {
     "type": "array",
     "items": {
      "type": "string"
     }
    },
    "drawIfOnly": {
     "type": "array",
     "items": {
      "type": "string"
     }
    },
    "repetition": {
     "type": "integer",
     "minimum": 0,
     "maximum": 10
    },
    "deadMaterial": {
     "type": [
      "object",
      "null"
     ]
    },
    "blocked": {
     "enum": [
      "lose",
      "draw"
     ]
    },
    "goal": {
     "type": [
      "object",
      "null"
     ]
    },
    "moveLimit": {
     "type": "integer",
     "minimum": 0,
     "maximum": 10000
    },
    "undo": {
     "type": "boolean"
    },
    "endTurnOnMove": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.ai-opponent",
  "type": "@ai-opponent",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.ai-opponent",
  "docs": "docs/09-ia-hybride.md",
  "source": "components/ai.js",
  "features": [
   "ai.opponent"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "chooseAction"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/games.test.js",
   "tests/ai.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.confirm",
  "type": "@confirm",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.confirm",
  "docs": "docs/18-ecran-et-mot-de-passe.md",
  "source": "ui/confirm.js",
  "features": [
   "save"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "askConfirm",
    "inProgress"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/ecran.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.difficulty",
  "type": "@difficulty",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.difficulty",
  "docs": "docs/05-format-configuration.md",
  "source": "factory/factory.js",
  "features": [
   "difficulty"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "resolveConfig"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/factory.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.events",
  "type": "@events",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.events",
  "docs": "docs/03-architecture.md",
  "source": "engine/engine.js",
  "features": [
   "events"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [
    "game.start",
    "turn.start",
    "turn.end",
    "action",
    "clock"
   ],
   "api": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/engine.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.generators",
  "type": "@generators",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.generators",
  "docs": "docs/08-vague-2.md",
  "source": "generators/index.js",
  "features": [
   "generators",
   "questions.generated",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "arith",
    "minefield",
    "numberChoices",
    "scramble",
    "secretCode",
    "sequence",
    "slidingPuzzle",
    "wordSearch"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.players",
  "type": "@players",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.players",
  "docs": "docs/03-architecture.md",
  "source": "factory/factory.js",
  "features": [
   "players"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "normalizePlayers"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/factory.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.presenter",
  "type": "@presenter",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.presenter",
  "docs": "docs/18-ecran-et-mot-de-passe.md",
  "source": "ui/presenter.js",
  "features": [
   "teams",
   "timer"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "keyName",
    "listenPresenter",
    "pickAction"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/mot-de-passe.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.save",
  "type": "@save",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.save",
  "docs": "docs/03-architecture.md",
  "source": "engine/engine.js",
  "features": [
   "save"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "save",
    "restore",
    "hash"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/engine.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.settings-panel",
  "type": "@settings-panel",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.settings-panel",
  "docs": "docs/18-ecran-et-mot-de-passe.md",
  "source": "ui/settings-panel.js",
  "features": [
   "players",
   "teams",
   "difficulty",
   "words",
   "timer"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "renderField",
    "summarize",
    "numberValue",
    "teamsValue"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/ecran.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.stage-fit",
  "type": "@stage-fit",
  "kind": "capability",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.stage-fit",
  "docs": "docs/18-ecran-et-mot-de-passe.md",
  "source": "ui/fit.js",
  "features": [
   "realtime"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "fitBoard",
    "shrinkWidths",
    "stageHeight",
    "viewportHeight",
    "watchResize"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/ecran.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.cards",
  "type": "cards",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.cards",
  "docs": "docs/05-format-configuration.md",
  "source": "components/cards.js",
  "features": [
   "cards.deck",
   "cards.hand"
  ],
  "inputs": {
   "events": [
    "turn.start"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "draw",
    "play"
   ],
   "events": [
    "cards.drawn",
    "cards.played",
    "cards.reshuffled"
   ],
   "api": [
    "canDraw",
    "card",
    "drawCount",
    "drawnThisTurn",
    "give",
    "hand",
    "handSize",
    "takeAll",
    "top"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "deck": {
     "type": [
      "string",
      "object"
     ]
    },
    "copies": {
     "type": "number"
    },
    "shuffle": {
     "type": "boolean"
    },
    "deal": {
     "type": [
      "integer",
      "object"
     ]
    },
    "flipToDiscard": {
     "type": "number"
    },
    "reshuffleDiscard": {
     "type": "boolean"
    },
    "drawAction": {
     "type": "boolean"
    },
    "playAction": {
     "type": "boolean"
    },
    "maxDrawsPerTurn": {},
    "endTurnOnPlay": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/catalogue.test.js",
   "tests/components.test.js",
   "tests/games.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.dice",
  "type": "dice",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.dice",
  "docs": "docs/05-format-configuration.md",
  "source": "components/dice.js",
  "features": [
   "dice"
  ],
  "inputs": {
   "events": [
    "turn.start"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "roll"
   ],
   "events": [
    "dice.rolled"
   ],
   "api": [
    "rolls",
    "sum",
    "values"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "count": {
     "type": "integer",
     "minimum": 1,
     "maximum": 10
    },
    "sides": {
     "type": "integer",
     "minimum": 2,
     "maximum": 100
    },
    "maxRolls": {
     "type": [
      "integer",
      "null"
     ],
     "minimum": 1
    },
    "allowKeep": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/components.test.js",
   "tests/engine.test.js",
   "tests/games.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.entry",
  "type": "entry",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.entry",
  "docs": "docs/05-format-configuration.md",
  "source": "components/entry.js",
  "features": [
   "entry.keyboard"
  ],
  "inputs": {
   "events": [
    "turn.start"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "erase",
    "key",
    "submit"
   ],
   "events": [
    "entry.submitted"
   ],
   "api": [
    "clear",
    "draft"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "keys": {
     "type": [
      "string",
      "array"
     ]
    },
    "words": {
     "type": "string"
    },
    "length": {},
    "maxLength": {},
    "autoSubmit": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.grid",
  "type": "grid",
  "kind": "component",
  "version": "1.1.0",
  "status": "stable",
  "summary": "lib.grid",
  "docs": "docs/05-format-configuration.md",
  "source": "components/grid.js",
  "features": [
   "board.grid",
   "gravity",
   "pawns",
   "alignment",
   "cards.memory"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "fill",
     "type": "cards",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "place"
   ],
   "events": [
    "grid.placed"
   ],
   "api": [
    "cells",
    "countBy",
    "findLine",
    "get",
    "isEmpty",
    "isFull",
    "lineThreats",
    "set",
    "size"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rows": {
     "type": "integer",
     "minimum": 1,
     "maximum": 50
    },
    "cols": {
     "type": "integer",
     "minimum": 1,
     "maximum": 50
    },
    "gravity": {
     "enum": [
      null,
      "down"
     ]
    },
    "allowPlace": {
     "type": "boolean"
    },
    "endTurnOnPlace": {
     "type": "boolean"
    },
    "fill": {},
    "lineLength": {},
    "initial": {
     "type": "array",
     "items": {
      "type": "object"
     }
    },
    "style": {
     "enum": [
      "marks",
      "stones"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "cards",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/catalogue.test.js",
   "tests/components.test.js",
   "tests/engine.test.js",
   "tests/factory.test.js",
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.inventory",
  "type": "inventory",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.inventory",
  "docs": "docs/05-format-configuration.md",
  "source": "components/inventory.js",
  "features": [
   "inventory"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [
    "inventory.changed"
   ],
   "api": [
    "add",
    "all",
    "get",
    "items"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "items": {
     "type": "array",
     "minItems": 1,
     "maxItems": 8,
     "items": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9-]*$"
     }
    },
    "initial": {
     "type": "object"
    },
    "max": {
     "type": [
      "integer",
      "null"
     ],
     "minimum": 1
    },
    "hidden": {
     "type": "boolean"
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    },
    "scoreItem": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/track.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-27"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.pause",
  "type": "pause",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.pause",
  "docs": "docs/18-ecran-et-mot-de-passe.md",
  "source": "components/pause.js",
  "features": [
   "timer",
   "realtime"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "pause",
    "resume"
   ],
   "events": [
    "pause.end",
    "pause.start"
   ],
   "api": [
    "frozenAt",
    "paused",
    "total"
   ],
   "policies": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {}
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/mot-de-passe.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.puzzle",
  "type": "puzzle",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.puzzle",
  "docs": "docs/05-format-configuration.md",
  "source": "components/puzzle.js",
  "features": [
   "generators",
   "difficulty",
   "score"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "hint",
    "set"
   ],
   "events": [
    "puzzle.mistake",
    "puzzle.solved"
   ],
   "api": [
    "finished",
    "outcome",
    "won"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "generator": {
     "type": "object",
     "required": [
      "kind"
     ],
     "properties": {
      "kind": {
       "enum": [
        "sudoku",
        "cages",
        "nonogram",
        "deduction"
       ]
      }
     }
    },
    "content": {
     "type": [
      "object",
      "string",
      "null"
     ],
     "description": "contenu en ligne ou référence $content:<id>"
    },
    "mistakes": {
     "type": [
      "integer",
      "null"
     ],
     "minimum": 0
    },
    "hints": {
     "type": "integer",
     "minimum": 0,
     "maximum": 9
    },
    "points": {
     "type": "integer",
     "minimum": 0,
     "maximum": 10000
    },
    "score": {
     "type": "string"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague4.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.questions",
  "type": "questions",
  "kind": "component",
  "version": "1.3.0",
  "status": "stable",
  "summary": "lib.questions",
  "docs": "docs/05-format-configuration.md",
  "source": "components/questions.js",
  "features": [
   "questions.bank",
   "questions.generated",
   "questions.clues",
   "simultaneous"
  ],
  "inputs": {
   "events": [
    "timer.expired"
   ],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    },
    {
     "option": "timer",
     "type": "timer",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "answer"
   ],
   "events": [
    "questions.answered",
    "questions.exhausted",
    "questions.next"
   ],
   "api": [
    "done",
    "index",
    "total"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "string",
      "object",
      "array"
     ],
     "description": "contenu en ligne ou référence $content:<id>"
    },
    "count": {},
    "shuffle": {
     "type": "boolean"
    },
    "shuffleChoices": {
     "type": "boolean"
    },
    "mode": {
     "type": "string"
    },
    "points": {
     "type": "number"
    },
    "speedBonus": {
     "type": "number"
    },
    "score": {
     "type": "string"
    },
    "timer": {},
    "generator": {},
    "clueMs": {
     "type": "number"
    },
    "labels": {
     "type": [
      "array",
      "null"
     ],
     "items": {
      "type": "string"
     },
     "description": "clés de traduction communes des propositions (Vrai / Faux)"
    },
    "clueScoring": {
     "type": "boolean",
     "description": "points dégressifs selon les indices révélés"
    },
    "avoid": {
     "type": "array",
     "items": {
      "type": "string"
     },
     "default": []
    }
   }
  },
  "dependencies": [
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   },
   {
    "type": "timer",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/factory.test.js",
   "tests/games.test.js",
   "tests/vague2.test.js",
   "tests/vague4.test.js",
   "tests/bible.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.realtime",
  "type": "realtime",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.realtime",
  "docs": "docs/05-format-configuration.md",
  "source": "components/realtime.js",
  "features": [
   "realtime",
   "difficulty",
   "players"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "chance",
    "delay",
    "misses",
    "ready",
    "tick"
   ],
   "policies": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "tick": {
     "type": "number",
     "minimum": 16,
     "maximum": 1000
    },
    "reaction": {
     "type": "array",
     "items": {
      "type": "number",
      "minimum": 0,
      "maximum": 60000
     },
     "minItems": 2,
     "maxItems": 2
    },
    "miss": {
     "type": "number",
     "minimum": 0,
     "maximum": 1
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 100
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.anagram",
  "type": "rule.anagram",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.anagram",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/anagram.js",
  "features": [
   "anagram",
   "words"
  ],
  "inputs": {
   "events": [
    "entry.submitted",
    "timer.expired",
    "turn.start"
   ],
   "modules": [
    {
     "option": "words",
     "type": "words",
     "required": true
    },
    {
     "option": "entry",
     "type": "entry",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": false
    },
    {
     "option": "timer",
     "type": "timer",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "pass"
   ],
   "events": [
    "anagram.wrong"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose",
    "entry.check",
    "entry.keys"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "words": {
     "type": "string"
    },
    "entry": {
     "type": "string"
    },
    "score": {
     "type": "string"
    },
    "timer": {
     "type": "string"
    },
    "points": {
     "type": "number"
    },
    "speedBonus": {
     "type": "number"
    }
   }
  },
  "dependencies": [
   {
    "type": "words",
    "range": "^1.0.0"
   },
   {
    "type": "entry",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   },
   {
    "type": "timer",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.blocks",
  "type": "rule.blocks",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.blocks",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/blocks.js",
  "features": [
   "board.grid",
   "score",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "place"
   ],
   "events": [
    "blocks.placed"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "size": {
     "type": "integer",
     "minimum": 5,
     "maximum": 10
    },
    "tray": {
     "type": "integer",
     "minimum": 1,
     "maximum": 5
    },
    "shapes": {
     "enum": [
      "easy",
      "standard"
     ]
    },
    "target": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000000
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.clue-rounds",
  "type": "rule.clue-rounds",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.clue-rounds",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/clue-rounds.js",
  "features": [
   "clue-rounds",
   "words",
   "teams"
  ],
  "inputs": {
   "events": [
    "turn.end",
    "turn.start"
   ],
   "modules": [
    {
     "option": "words",
     "type": "words",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": true
    },
    {
     "option": "timer",
     "type": "timer",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "found",
    "skip",
    "start"
   ],
   "events": [
    "clues.started"
   ],
   "api": [
    "finished"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "words": {
     "type": "string"
    },
    "score": {
     "type": "string"
    },
    "skipPenalty": {
     "type": "number"
    },
    "holder": {
     "type": "string"
    },
    "timer": {
     "type": "string"
    },
    "perTurn": {
     "type": "integer",
     "minimum": 1,
     "maximum": 50
    }
   }
  },
  "dependencies": [
   {
    "type": "words",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0"
   },
   {
    "type": "timer",
    "range": "^1.0.0",
    "optional": true
   },
   {
    "type": "teams",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.code-breaker",
  "type": "rule.code-breaker",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.code-breaker",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/code-breaker.js",
  "features": [
   "code-breaker",
   "random.layout"
  ],
  "inputs": {
   "events": [
    "entry.submitted"
   ],
   "modules": [
    {
     "option": "entry",
     "type": "entry",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose",
    "entry.keys"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "entry": {
     "type": "string"
    },
    "colors": {
     "type": "array"
    },
    "length": {
     "type": "number"
    },
    "repeats": {
     "type": "boolean"
    },
    "maxTries": {
     "type": "number"
    }
   }
  },
  "dependencies": [
   {
    "type": "entry",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.combine",
  "type": "rule.combine",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.combine",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/combine.js",
  "features": [
   "turns",
   "generators",
   "timer",
   "score"
  ],
  "inputs": {
   "events": [
    "timer.expired"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "combine",
    "pass",
    "submit",
    "undo"
   ],
   "events": [
    "combine.submitted"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "generator": {
     "type": "object",
     "required": [
      "kind"
     ],
     "properties": {
      "kind": {
       "enum": [
        "countdown",
        "target"
       ]
      }
     }
    },
    "rounds": {
     "type": "integer",
     "minimum": 1,
     "maximum": 20
    },
    "useAll": {
     "type": "boolean"
    },
    "points": {
     "type": "array",
     "items": {
      "type": "array",
      "items": {
       "type": "integer",
       "minimum": 0
      },
      "minItems": 2,
      "maxItems": 2
     }
    },
    "score": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague4.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 4
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.dots",
  "type": "rule.dots",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.dots",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/dots.js",
  "features": [
   "board.grid",
   "score"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "trace"
   ],
   "events": [
    "dots.traced"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rows": {
     "type": "integer",
     "minimum": 1,
     "maximum": 8
    },
    "cols": {
     "type": "integer",
     "minimum": 1,
     "maximum": 8
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 4
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.flank",
  "type": "rule.flank",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.flank",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/flank.js",
  "features": [
   "capture",
   "board.grid",
   "pawns",
   "score"
  ],
  "inputs": {
   "events": [
    "grid.placed",
    "turn.start"
   ],
   "modules": [
    {
     "option": "grid",
     "type": "grid",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [
    "flank.flipped"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "grid.allow"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "grid": {
     "type": "string"
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "grid",
    "range": "^1.1.0"
   },
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 2
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.fleet",
  "type": "rule.fleet",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.fleet",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/fleet.js",
  "features": [
   "board.grid",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "fire",
    "ready",
    "shuffle"
   ],
   "events": [
    "fleet.shot"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "size": {
     "type": "integer",
     "minimum": 5,
     "maximum": 12
    },
    "ships": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 1,
      "maximum": 12
     },
     "minItems": 1
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 2
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.flow",
  "type": "rule.flow",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.flow",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/flow.js",
  "features": [
   "generators",
   "difficulty",
   "score"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "step"
   ],
   "events": [
    "flow.solved"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "size": {
     "type": "integer",
     "minimum": 4,
     "maximum": 10
    },
    "minLen": {
     "type": "integer",
     "minimum": 2,
     "maximum": 10
    },
    "maxLen": {
     "type": "integer",
     "minimum": 2,
     "maximum": 40
    },
    "minPaths": {
     "type": "integer",
     "minimum": 1,
     "maximum": 20
    },
    "points": {
     "type": "integer",
     "minimum": 0,
     "maximum": 10000
    },
    "score": {
     "type": "string"
    },
    "puzzle": {
     "type": [
      "object",
      "null"
     ],
     "properties": {
      "ends": {
       "type": "array"
      },
      "solution": {
       "type": "array"
      }
     }
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague4.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.groups",
  "type": "rule.groups",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.groups",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/groups.js",
  "features": [
   "words",
   "score",
   "difficulty"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "clear",
    "shuffle",
    "submit",
    "toggle"
   ],
   "events": [
    "groups.found"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "array",
      "string"
     ],
     "description": "contenu en ligne ou référence $content:<id>"
    },
    "groups": {
     "type": "integer",
     "minimum": 2,
     "maximum": 6
    },
    "size": {
     "type": "integer",
     "minimum": 2,
     "maximum": 6
    },
    "levels": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 1,
      "maximum": 3
     }
    },
    "mistakes": {
     "type": "integer",
     "minimum": 1,
     "maximum": 9
    },
    "points": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "score": {
     "type": "string"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague4.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.hangman",
  "type": "rule.hangman",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.hangman",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/hangman.js",
  "features": [
   "hangman",
   "words"
  ],
  "inputs": {
   "events": [
    "entry.submitted"
   ],
   "modules": [
    {
     "option": "words",
     "type": "words",
     "required": true
    },
    {
     "option": "entry",
     "type": "entry",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [
    "hangman.word"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose",
    "entry.keys"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "words": {
     "type": "string"
    },
    "entry": {
     "type": "string"
    },
    "score": {
     "type": "string"
    },
    "maxErrors": {
     "type": "number"
    },
    "rounds": {
     "type": "number"
    },
    "bonus": {
     "type": "number"
    }
   }
  },
  "dependencies": [
   {
    "type": "words",
    "range": "^1.0.0"
   },
   {
    "type": "entry",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.heaps",
  "type": "rule.heaps",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.heaps",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/heaps.js",
  "features": [
   "turns",
   "pawns"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "take"
   ],
   "events": [
    "heaps.taken"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "heaps": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 1,
      "maximum": 20
     },
     "minItems": 1,
     "maxItems": 6
    },
    "maxTake": {
     "type": "integer",
     "minimum": 0,
     "maximum": 20
    },
    "misere": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 4
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.higher-lower",
  "type": "rule.higher-lower",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.higher-lower",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/higher-lower.js",
  "features": [
   "higher-lower",
   "random.layout"
  ],
  "inputs": {
   "events": [
    "entry.submitted"
   ],
   "modules": [
    {
     "option": "entry",
     "type": "entry",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose",
    "entry.check"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "entry": {
     "type": "string"
    },
    "min": {
     "type": "number"
    },
    "max": {
     "type": "number"
    },
    "maxTries": {
     "type": "number"
    }
   }
  },
  "dependencies": [
   {
    "type": "entry",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.ladder",
  "type": "rule.ladder",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.ladder",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/ladder.js",
  "features": [
   "score",
   "difficulty"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "answer",
    "joker",
    "stop"
   ],
   "events": [
    "ladder.over"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "array",
      "string"
     ],
     "description": "contenu en ligne ou référence $content:<id>"
    },
    "steps": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 1,
      "maximum": 3
     }
    },
    "prizes": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 0
     }
    },
    "safe": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 0
     }
    },
    "jokers": {
     "type": "array",
     "items": {
      "enum": [
       "half",
       "skip"
      ]
     }
    },
    "score": {
     "type": "string"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague4.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.match",
  "type": "rule.match",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.match",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/match.js",
  "features": [
   "alignment",
   "board.grid",
   "score",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "swap"
   ],
   "events": [
    "match.cleared"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rows": {
     "type": "integer",
     "minimum": 4,
     "maximum": 10
    },
    "cols": {
     "type": "integer",
     "minimum": 4,
     "maximum": 10
    },
    "kinds": {
     "type": "integer",
     "minimum": 3,
     "maximum": 7
    },
    "moves": {
     "type": "integer",
     "minimum": 1,
     "maximum": 500
    },
    "target": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000000
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.minesweeper",
  "type": "rule.minesweeper",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.minesweeper",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/minesweeper.js",
  "features": [
   "minesweeper",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "flag",
    "mode",
    "reveal"
   ],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rows": {
     "type": "number"
    },
    "cols": {
     "type": "number"
    },
    "mines": {
     "type": "number"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.mystery-word",
  "type": "rule.mystery-word",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.mystery-word",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/mystery-word.js",
  "features": [
   "mystery-word",
   "words"
  ],
  "inputs": {
   "events": [
    "entry.submitted"
   ],
   "modules": [
    {
     "option": "words",
     "type": "words",
     "required": true
    },
    {
     "option": "entry",
     "type": "entry",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose",
    "entry.keys"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "words": {
     "type": "string"
    },
    "entry": {
     "type": "string"
    },
    "maxTries": {
     "type": "number"
    }
   }
  },
  "dependencies": [
   {
    "type": "words",
    "range": "^1.0.0"
   },
   {
    "type": "entry",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.pairs",
  "type": "rule.pairs",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.pairs",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/pairs.js",
  "features": [
   "cards.memory"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "grid",
     "type": "grid",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [
    "flip"
   ],
   "events": [
    "pairs.flipped",
    "pairs.matched",
    "pairs.missed"
   ],
   "api": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "grid": {
     "type": "string"
    },
    "score": {
     "type": "string"
    },
    "matchBy": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "grid",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0"
   },
   {
    "type": "cards",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/factory.test.js",
   "tests/games.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.push-your-luck",
  "type": "rule.push-your-luck",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.push-your-luck",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/push-your-luck.js",
  "features": [
   "push-your-luck"
  ],
  "inputs": {
   "events": [
    "dice.rolled",
    "turn.start"
   ],
   "modules": [
    {
     "option": "dice",
     "type": "dice",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [
    "hold"
   ],
   "events": [
    "luck.bust",
    "luck.held"
   ],
   "api": [],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "dice": {
     "type": "string"
    },
    "score": {
     "type": "string"
    },
    "bustOn": {
     "type": "array"
    },
    "holdAt": {
     "type": "number"
    },
    "target": {
     "type": "number"
    }
   }
  },
  "dependencies": [
   {
    "type": "dice",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0"
   },
   {
    "type": "turns",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.reflex",
  "type": "rule.reflex",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.reflex",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/reflex.js",
  "features": [
   "realtime",
   "score",
   "simultaneous",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "tap"
   ],
   "events": [
    "reflex.round"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rounds": {
     "type": "integer",
     "minimum": 1,
     "maximum": 50
    },
    "wait": {
     "type": "array",
     "items": {
      "type": "number",
      "minimum": 0,
      "maximum": 60000
     },
     "minItems": 2,
     "maxItems": 2
    },
    "window": {
     "type": "number",
     "minimum": 100,
     "maximum": 10000
    },
    "pause": {
     "type": "number",
     "minimum": 0,
     "maximum": 10000
    },
    "decoys": {
     "type": "number",
     "minimum": 0,
     "maximum": 0.99
    },
    "points": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "bonus": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "penalty": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "score": {
     "type": "string"
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 8
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.secret-role",
  "type": "rule.secret-role",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.secret-role",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/secret-role.js",
  "features": [
   "hidden-role",
   "words"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "words",
     "type": "words",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [
    "seen",
    "vote"
   ],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "words": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "words",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.sequence",
  "type": "rule.sequence",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.sequence",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/sequence.js",
  "features": [
   "realtime",
   "turns",
   "score",
   "generators",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock",
    "turn.start"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "press"
   ],
   "events": [
    "sequence.pressed"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "pads": {
     "type": "integer",
     "minimum": 3,
     "maximum": 6
    },
    "start": {
     "type": "integer",
     "minimum": 1,
     "maximum": 20
    },
    "show": {
     "type": "number",
     "minimum": 100,
     "maximum": 5000
    },
    "gap": {
     "type": "number",
     "minimum": 0,
     "maximum": 5000
    },
    "lives": {
     "type": "integer",
     "minimum": 1,
     "maximum": 10
    },
    "points": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "score": {
     "type": "string"
    },
    "realtime": {
     "type": "string"
    },
    "turns": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "realtime",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 4
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.shedding",
  "type": "rule.shedding",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.shedding",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/shedding.js",
  "features": [
   "shedding",
   "win.emptyHand"
  ],
  "inputs": {
   "events": [
    "cards.played"
   ],
   "modules": [
    {
     "option": "cards",
     "type": "cards",
     "required": true
    }
   ]
  },
  "outputs": {
   "actions": [
    "pass"
   ],
   "events": [
    "shedding.passed"
   ],
   "api": [],
   "policies": [
    "ai.choose",
    "cards.canPlay",
    "cards.playVariants"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "cards": {
     "type": "string"
    },
    "wildRank": {
     "type": "string"
    },
    "suits": {
     "type": "array"
    }
   }
  },
  "dependencies": [
   {
    "type": "cards",
    "range": "^1.0.0"
   },
   {
    "type": "turns",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/games.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.slap",
  "type": "rule.slap",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.slap",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/slap.js",
  "features": [
   "realtime",
   "simultaneous",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "flip",
    "slap"
   ],
   "events": [
    "slap.missed",
    "slap.taken"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "penalty": {
     "type": "integer",
     "minimum": 0,
     "maximum": 5
    },
    "claimMs": {
     "type": "number",
     "minimum": 0,
     "maximum": 5000
    },
    "sandwich": {
     "type": "boolean"
    },
    "maxFlips": {
     "type": "integer",
     "minimum": 21,
     "maximum": 5000
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 6
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.sliding",
  "type": "rule.sliding",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.sliding",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/sliding.js",
  "features": [
   "sliding",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "move"
   ],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "size": {
     "type": "number"
    },
    "moves": {
     "type": "number"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.snake",
  "type": "rule.snake",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.snake",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/snake.js",
  "features": [
   "realtime",
   "score",
   "simultaneous",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "turn"
   ],
   "events": [
    "snake.died"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "size": {
     "type": "integer",
     "minimum": 8,
     "maximum": 30
    },
    "speed": {
     "type": "number",
     "minimum": 40,
     "maximum": 2000
    },
    "minSpeed": {
     "type": "number",
     "minimum": 40,
     "maximum": 2000
    },
    "speedUp": {
     "type": "number",
     "minimum": 0,
     "maximum": 500
    },
    "walls": {
     "enum": [
      "solid",
      "wrap"
     ]
    },
    "fruits": {
     "type": "integer",
     "minimum": 1,
     "maximum": 10
    },
    "points": {
     "type": "integer",
     "minimum": 0,
     "maximum": 1000
    },
    "length": {
     "type": "integer",
     "minimum": 2,
     "maximum": 6
    },
    "score": {
     "type": "string"
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 4
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.sowing",
  "type": "rule.sowing",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.sowing",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/sowing.js",
  "features": [
   "pawns",
   "score"
  ],
  "inputs": {
   "events": [
    "turn.start"
   ],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "sow"
   ],
   "events": [
    "sowing.sown"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "pits": {
     "type": "integer",
     "minimum": 3,
     "maximum": 8
    },
    "seeds": {
     "type": "integer",
     "minimum": 1,
     "maximum": 8
    },
    "captureOn": {
     "type": "array",
     "items": {
      "type": "integer",
      "minimum": 1,
      "maximum": 20
     }
    },
    "maxTurns": {
     "type": "integer",
     "minimum": 10,
     "maximum": 2000
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 2
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.speed",
  "type": "rule.speed",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.speed",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/speed.js",
  "features": [
   "realtime",
   "simultaneous",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "play"
   ],
   "events": [
    "speed.flip"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "hand": {
     "type": "integer",
     "minimum": 3,
     "maximum": 6
    },
    "reserve": {
     "type": "integer",
     "minimum": 1,
     "maximum": 10
    },
    "stallMs": {
     "type": "number",
     "minimum": 0,
     "maximum": 10000
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 2
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.spot",
  "type": "rule.spot",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.spot",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/spot.js",
  "features": [
   "realtime",
   "simultaneous",
   "score",
   "generators",
   "difficulty"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "spot"
   ],
   "events": [
    "spot.found",
    "spot.missed"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "order": {
     "enum": [
      2,
      3,
      5,
      7
     ]
    },
    "cards": {
     "type": [
      "integer",
      "null"
     ],
     "minimum": 1,
     "maximum": 57
    },
    "lockMs": {
     "type": "number",
     "minimum": 0,
     "maximum": 10000
    },
    "symbols": {
     "type": "array",
     "items": {
      "type": "string"
     },
     "minItems": 7,
     "maxItems": 100
    },
    "score": {
     "type": "string"
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 8
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.surround",
  "type": "rule.surround",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.surround",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/surround.js",
  "features": [
   "capture",
   "board.grid",
   "pawns",
   "score"
  ],
  "inputs": {
   "events": [
    "grid.placed"
   ],
   "modules": [
    {
     "option": "grid",
     "type": "grid",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "pass"
   ],
   "events": [
    "surround.passed"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose",
    "grid.allow"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "grid": {
     "type": "string"
    },
    "komi": {
     "type": "number",
     "minimum": 0,
     "maximum": 20
    },
    "maxMoves": {
     "type": "integer",
     "minimum": 0,
     "maximum": 2000
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "grid",
    "range": "^1.1.0"
   },
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 2
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.tile-pairs",
  "type": "rule.tile-pairs",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.tile-pairs",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/tile-pairs.js",
  "features": [
   "board.grid",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "pair",
    "shuffle"
   ],
   "events": [
    "tiles.paired"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "rows": {
     "type": "integer",
     "minimum": 2,
     "maximum": 10
    },
    "cols": {
     "type": "integer",
     "minimum": 2,
     "maximum": 10
    },
    "heights": {
     "type": [
      "array",
      "null"
     ]
    },
    "symbols": {
     "type": "integer",
     "minimum": 2,
     "maximum": 36
    },
    "shuffles": {
     "type": "integer",
     "minimum": 0,
     "maximum": 10
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.tilt",
  "type": "rule.tilt",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.tilt",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/tilt.js",
  "features": [
   "board.grid",
   "score",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "slide"
   ],
   "events": [],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "size": {
     "type": "integer",
     "minimum": 3,
     "maximum": 8
    },
    "target": {
     "type": "integer",
     "minimum": 8,
     "maximum": 1048576
    },
    "four": {
     "type": "number",
     "minimum": 0,
     "maximum": 1
    },
    "score": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague3.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 1
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.timeline",
  "type": "rule.timeline",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.timeline",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/timeline.js",
  "features": [
   "turns",
   "score",
   "players"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "place"
   ],
   "events": [
    "timeline.placed"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "array",
      "string"
     ],
     "description": "contenu en ligne ou référence $content:<id>"
    },
    "goal": {
     "type": "integer",
     "minimum": 2,
     "maximum": 20
    },
    "lives": {
     "type": [
      "integer",
      "null"
     ],
     "minimum": 0
    },
    "score": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague4.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 8
   },
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.totem",
  "type": "rule.totem",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.totem",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/totem.js",
  "features": [
   "realtime",
   "simultaneous",
   "difficulty"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "flip",
    "grab"
   ],
   "events": [
    "totem.grabbed"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "shapes": {
     "type": "integer",
     "minimum": 3,
     "maximum": 12
    },
    "colors": {
     "type": "integer",
     "minimum": 1,
     "maximum": 6
    },
    "copies": {
     "type": "integer",
     "minimum": 1,
     "maximum": 4
    },
    "everyone": {
     "type": "integer",
     "minimum": 0,
     "maximum": 20
    },
    "maxFlips": {
     "type": "integer",
     "minimum": 20,
     "maximum": 5000
    },
    "duelMs": {
     "type": "number",
     "minimum": 500,
     "maximum": 20000
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 8
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.typing",
  "type": "rule.typing",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.typing",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/typing.js",
  "features": [
   "realtime",
   "turns",
   "score",
   "words",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock",
    "turn.start"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "go",
    "skip",
    "type"
   ],
   "events": [
    "typing.word"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "object",
      "string"
     ]
    },
    "minLen": {
     "type": "integer",
     "minimum": 1,
     "maximum": 30
    },
    "maxLen": {
     "type": "integer",
     "minimum": 1,
     "maximum": 30
    },
    "ms": {
     "type": "number",
     "minimum": 5000,
     "maximum": 600000
    },
    "rounds": {
     "type": "integer",
     "minimum": 1,
     "maximum": 10
    },
    "score": {
     "type": "string"
    },
    "realtime": {
     "type": "string"
    },
    "turns": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "realtime",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 1,
    "max": 8
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.war",
  "type": "rule.war",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.war",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/war.js",
  "features": [
   "realtime",
   "simultaneous",
   "score"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [
    "flip"
   ],
   "events": [
    "war.tie",
    "war.won"
   ],
   "api": [
    "finished",
    "outcome"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "hidden": {
     "type": "integer",
     "minimum": 0,
     "maximum": 3
    },
    "maxRounds": {
     "type": "integer",
     "minimum": 1,
     "maximum": 2000
    },
    "score": {
     "type": "string"
    },
    "realtime": {
     "type": "string"
    }
   }
  },
  "dependencies": [
   {
    "type": "realtime",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 2
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.word-search",
  "type": "rule.word-search",
  "kind": "rule",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.word-search",
  "docs": "docs/05-format-configuration.md",
  "source": "rules/word-search.js",
  "features": [
   "word-search",
   "words",
   "random.layout"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "words",
     "type": "words",
     "required": true
    },
    {
     "option": "score",
     "type": "score",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "tap"
   ],
   "events": [
    "wordsearch.found"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "ai.choose"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "words": {
     "type": "string"
    },
    "score": {
     "type": "string"
    },
    "rows": {
     "type": "number"
    },
    "cols": {
     "type": "number"
    },
    "count": {
     "type": "number"
    },
    "directions": {
     "type": "array"
    }
   }
  },
  "dependencies": [
   {
    "type": "words",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.rule.word-series",
  "type": "rule.word-series",
  "kind": "rule",
  "version": "2.0.0",
  "status": "stable",
  "summary": "lib.series",
  "docs": "docs/18-ecran-et-mot-de-passe.md",
  "source": "rules/word-series.js",
  "features": [
   "turns",
   "teams",
   "score",
   "words",
   "timer",
   "difficulty"
  ],
  "inputs": {
   "events": [
    "clock",
    "pause.end",
    "turn.start"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [
    "fix",
    "found",
    "next",
    "pass",
    "recall",
    "start"
   ],
   "events": [
    "series.word"
   ],
   "api": [
    "finished"
   ],
   "policies": [
    "pause.allowed"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "object",
      "string"
     ]
    },
    "themes": {
     "type": "array",
     "items": {
      "type": "string"
     }
    },
    "mix": {
     "type": "array",
     "items": {
      "enum": [
       "easy",
       "medium",
       "hard"
      ]
     },
     "minItems": 1,
     "maxItems": 10
    },
    "seconds": {
     "type": "number",
     "minimum": 5,
     "maximum": 600
    },
    "avoid": {
     "type": "array",
     "items": {
      "type": "string"
     }
    },
    "countdown": {
     "type": "integer",
     "minimum": 0,
     "maximum": 10
    },
    "series": {
     "type": "integer",
     "minimum": 1,
     "maximum": 20
    },
    "points": {
     "type": "object"
    },
    "score": {
     "type": "string"
    },
    "turns": {
     "type": "string"
    },
    "rare": {
     "type": "boolean"
    },
    "roster": {
     "type": "array",
     "items": {
      "type": "array",
      "items": {
       "type": "string",
       "maxLength": 24
      }
     },
     "maxItems": 4
    },
    "perTeam": {
     "type": "integer",
     "minimum": 1,
     "maximum": 8
    },
    "pause": {
     "type": "string"
    },
    "rulesKey": {
     "type": [
      "string",
      "null"
     ]
    },
    "untimed": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [
   {
    "type": "turns",
    "range": "^1.0.0"
   },
   {
    "type": "score",
    "range": "^1.0.0",
    "optional": true
   },
   {
    "type": "pause",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/vague5.test.js",
   "tests/mot-de-passe.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "players": {
    "min": 2,
    "max": 8
   }
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-28"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.score",
  "type": "score",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.score",
  "docs": "docs/05-format-configuration.md",
  "source": "components/score.js",
  "features": [
   "score"
  ],
  "inputs": {
   "events": [],
   "modules": [
    {
     "option": "teams",
     "type": "teams",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [],
   "events": [
    "score.changed"
   ],
   "api": [
    "add",
    "all",
    "byTeam",
    "get",
    "leaders",
    "playersOf"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "initial": {
     "type": "integer",
     "minimum": -100000,
     "maximum": 100000
    },
    "teams": {
     "type": [
      "string",
      "null"
     ]
    }
   }
  },
  "dependencies": [
   {
    "type": "teams",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/components.test.js",
   "tests/games.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.teams",
  "type": "teams",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.teams",
  "docs": "docs/05-format-configuration.md",
  "source": "components/teams.js",
  "features": [
   "teams"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "list",
    "members",
    "teamOf"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "teams": {
     "type": "array"
    },
    "assign": {
     "type": "string"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/components.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.timer",
  "type": "timer",
  "kind": "component",
  "version": "1.1.0",
  "status": "stable",
  "summary": "lib.timer",
  "docs": "docs/05-format-configuration.md",
  "source": "components/timer.js",
  "features": [
   "timer"
  ],
  "inputs": {
   "events": [
    "clock",
    "pause.end"
   ],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [
    "timer.expired"
   ],
   "api": [
    "duration",
    "fractionLeft",
    "off",
    "remaining",
    "running"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "ms": {
     "type": "integer",
     "minimum": 1000,
     "maximum": 600000
    },
    "startOn": {
     "type": "array"
    },
    "stopOn": {
     "type": "array"
    },
    "onExpire": {
     "enum": [
      "event",
      "endTurn"
     ]
    },
    "off": {
     "type": "boolean"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/components.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.track",
  "type": "track",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.track",
  "docs": "docs/05-format-configuration.md",
  "source": "components/track.js",
  "features": [
   "board.track",
   "board.loop",
   "pawns",
   "dice.choose",
   "random.layout"
  ],
  "inputs": {
   "events": [
    "dice.rolled",
    "turn.start"
   ],
   "modules": [
    {
     "option": "dice",
     "type": "dice",
     "required": true
    },
    {
     "option": "inventory",
     "type": "inventory",
     "required": false
    }
   ]
  },
  "outputs": {
   "actions": [
    "move"
   ],
   "events": [
    "track.finished",
    "track.lap",
    "track.moved"
   ],
   "api": [
    "cell",
    "finished",
    "laps",
    "position",
    "waiting"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "length": {
     "type": "integer",
     "minimum": 4,
     "maximum": 200
    },
    "loop": {
     "type": "boolean"
    },
    "dice": {
     "type": "string"
    },
    "moveBy": {
     "enum": [
      "sum",
      "choose"
     ]
    },
    "exact": {
     "type": "boolean"
    },
    "inventory": {
     "type": [
      "string",
      "null"
     ]
    },
    "cells": {
     "type": "object"
    },
    "specials": {
     "type": "object",
     "additionalProperties": false,
     "properties": {
      "boost": {
       "type": "integer",
       "minimum": 0,
       "maximum": 50
      },
      "back": {
       "type": "integer",
       "minimum": 0,
       "maximum": 50
      },
      "gain": {
       "type": "integer",
       "minimum": 0,
       "maximum": 50
      },
      "lose": {
       "type": "integer",
       "minimum": 0,
       "maximum": 50
      }
     }
    },
    "effects": {
     "type": "object",
     "additionalProperties": false,
     "properties": {
      "boost": {
       "type": "object",
       "additionalProperties": false,
       "properties": {
        "steps": {
         "type": "integer",
         "minimum": 1,
         "maximum": 20
        }
       }
      },
      "back": {
       "type": "object",
       "additionalProperties": false,
       "properties": {
        "steps": {
         "type": "integer",
         "minimum": 1,
         "maximum": 20
        }
       }
      },
      "gain": {
       "type": "object",
       "additionalProperties": false,
       "properties": {
        "item": {
         "type": "string"
        },
        "amount": {
         "type": "integer",
         "minimum": 1,
         "maximum": 20
        }
       }
      },
      "lose": {
       "type": "object",
       "additionalProperties": false,
       "properties": {
        "item": {
         "type": "string"
        },
        "amount": {
         "type": "integer",
         "minimum": 1,
         "maximum": 20
        }
       }
      }
     }
    }
   }
  },
  "dependencies": [
   {
    "type": "dice",
    "range": "^1.0.0"
   },
   {
    "type": "inventory",
    "range": "^1.0.0",
    "optional": true
   }
  ],
  "tests": [
   "tests/library.test.js",
   "tests/track.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ],
   "requiresTurns": true
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-27"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.turns",
  "type": "turns",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.turns",
  "docs": "docs/05-format-configuration.md",
  "source": "components/turns.js",
  "features": [
   "turns"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "advance",
    "current",
    "order",
    "reverse",
    "round",
    "skipNext",
    "turn"
   ],
   "victory": []
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "start": {
     "enum": [
      "first",
      "random"
     ]
    },
    "direction": {
     "enum": [
      1,
      -1
     ]
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/components.test.js",
   "tests/factory.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.victory",
  "type": "victory",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.victory",
  "docs": "docs/05-format-configuration.md",
  "source": "components/victory.js",
  "features": [
   "win.line",
   "win.boardFull",
   "win.score",
   "win.track",
   "win.items",
   "win.rounds",
   "win.emptyHand",
   "win.questions",
   "win.rule"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [],
   "victory": [
    "line",
    "boardFull",
    "gridCleared",
    "scoreAtLeast",
    "emptyHand",
    "exhausted",
    "trackEnd",
    "itemAtLeast",
    "roundLimit",
    "finished"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "conditions": {
     "type": "array"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/components.test.js",
   "tests/factory.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 },
 {
  "format": "kzavo-component/1",
  "id": "kzavo.words",
  "type": "words",
  "kind": "component",
  "version": "1.0.0",
  "status": "stable",
  "summary": "lib.words",
  "docs": "docs/05-format-configuration.md",
  "source": "components/words.js",
  "features": [
   "words"
  ],
  "inputs": {
   "events": [],
   "modules": []
  },
  "outputs": {
   "actions": [],
   "events": [],
   "api": [
    "alphabet",
    "candidates",
    "custom",
    "draw",
    "drawMany",
    "frequency",
    "normalize",
    "remaining"
   ]
  },
  "params": {
   "type": "object",
   "additionalProperties": false,
   "properties": {
    "bank": {
     "type": [
      "string",
      "object",
      "array"
     ],
     "description": "contenu en ligne ou référence $content:<id>"
    },
    "source": {
     "type": "string"
    },
    "themes": {},
    "custom": {
     "type": "array"
    },
    "letters": {
     "type": "boolean"
    },
    "minLength": {},
    "maxLength": {},
    "count": {},
    "minCustom": {
     "type": "number"
    }
   }
  },
  "dependencies": [],
  "tests": [
   "tests/library.test.js",
   "tests/vague2.test.js"
  ],
  "compatibility": {
   "engine": "kzavo-engine/1",
   "format": "kzavo-game/1",
   "runtimes": [
    "browser",
    "node",
    "deno"
   ]
  },
  "license": {
   "spdx": "LicenseRef-KZAVO",
   "origin": "original"
  },
  "since": "2026-12-26"
 }
];
