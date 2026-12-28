// Fondation du multijoueur : synchronisation par échange d'actions (« lockstep »).
//
// Comme le moteur est déterministe, deux appareils qui partent de la même graine et
// appliquent les mêmes actions dans le même ordre obtiennent le même état. On n'envoie
// donc que les actions, accompagnées de l'empreinte de l'état obtenu pour détecter
// toute divergence.
//
// Limite assumée : avec cette approche chaque appareil connaît l'état complet, donc
// les cartes cachées des autres. Pour le jeu en ligne entre inconnus, un serveur
// faisant autorité doit détenir l'état et n'envoyer à chacun que sa vue (viewOf).
// Le transport (WebSocket, WebRTC…) est volontairement hors du moteur.

export function connectPeer(game, transport, { onDesync = () => {} } = {}) {
  let applyingRemote = false;
  const unsubscribe = game.subscribe((action) => {
    if (!applyingRemote) transport.send({ action, hash: game.hash(), index: game.log.length });
  });
  transport.onMessage(({ action, hash, index }) => {
    if (index !== game.log.length + 1) return onDesync({ reason: "ordre", expected: game.log.length + 1, received: index });
    applyingRemote = true;
    const res = game.dispatch(action);
    applyingRemote = false;
    if (!res.ok) return onDesync({ reason: "refusée", error: res.error });
    if (game.hash() !== hash) onDesync({ reason: "empreinte", local: game.hash(), remote: hash });
  });
  return { disconnect: unsubscribe };
}

// Transport en mémoire, pour les tests et le jeu local sur plusieurs vues.
export function createMemoryHub() {
  const peers = [];
  return {
    connect() {
      const peer = { handlers: [] };
      peers.push(peer);
      return {
        send: (msg) => peers.filter((p) => p !== peer).forEach((p) => p.handlers.forEach((h) => h(structuredClone(msg)))),
        onMessage: (handler) => peer.handlers.push(handler),
      };
    },
  };
}
