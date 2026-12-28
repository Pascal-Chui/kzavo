// Adaptateur UCI (Universal Chess Interface) : dialogue avec un moteur d'échecs comme
// Stockfish, exécuté hors de la factory (Web Worker WebAssembly dans le navigateur, ou
// processus local). Le moteur n'est pas inclus : Stockfish est sous licence GPL-3.0, il doit
// rester un programme séparé, chargé à la demande, avec sa licence et ses sources indiquées.
//
// transport : { send(line), onLine(callback) } — par exemple un Worker :
//   const worker = new Worker("stockfish.js");
//   createUciEngine({ send: (l) => worker.postMessage(l), onLine: (cb) => worker.addEventListener("message", (e) => cb(String(e.data))) });
const FEN = /^([pnbrqkPNBRQK1-8]{1,8}\/){7}[pnbrqkPNBRQK1-8]{1,8} [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) \d+ \d+$/;

export function createUciEngine(transport, { timeoutMs = 10000 } = {}) {
  const waiters = [];
  transport.onLine((line) => {
    for (const w of [...waiters]) if (w.match(line)) { waiters.splice(waiters.indexOf(w), 1); w.resolve(line); }
  });
  const waitFor = (match) => new Promise((resolve, reject) => {
    const w = { match, resolve };
    waiters.push(w);
    setTimeout(() => { const i = waiters.indexOf(w); if (i >= 0) { waiters.splice(i, 1); reject(new Error("UCI : délai dépassé")); } }, timeoutMs);
  });
  let ready = null;
  return {
    async init({ skill = null } = {}) {
      ready ??= (async () => {
        transport.send("uci");
        await waitFor((l) => l === "uciok");
        if (skill !== null) transport.send(`setoption name Skill Level value ${Math.max(0, Math.min(20, Math.round(skill)))}`);
        transport.send("isready");
        await waitFor((l) => l === "readyok");
      })();
      return ready;
    },
    // Meilleur coup pour une position FEN (validée : aucune commande ne peut être injectée).
    async bestMove(fen, { movetime = 500, depth = null } = {}) {
      if (!FEN.test(fen)) throw new Error("UCI : position FEN invalide");
      await this.init();
      transport.send(`position fen ${fen}`);
      transport.send(depth ? `go depth ${Math.max(1, Math.min(30, depth | 0))}` : `go movetime ${Math.max(50, Math.min(10000, movetime | 0))}`);
      const line = await waitFor((l) => l.startsWith("bestmove"));
      const move = line.split(/\s+/)[1];
      return move === "(none)" ? null : move;
    },
    quit() { transport.send("quit"); },
  };
}
