import { AStarFinder } from 'astar-typescript';

// Rappresenta un punto della griglia tramite coordinate x e y
export interface Point {
  x: number;
  y: number;
}

// Opzioni utilizzate dall'algoritmo A*
export interface PathfinderOptions {
  // Euristica utilizzata per stimare la distanza tra due punti
  heuristic: 'Manhattan' | 'Euclidean' | 'Chebyshev' | 'Octile';

  // Indica se è consentito muoversi diagonalmente
  diagonalAllowed: boolean;

  // Indica se il percorso deve includere il nodo iniziale
  includeStartNode: boolean;

  // Indica se il percorso deve includere il nodo finale
  includeEndNode: boolean;

  // Peso utilizzato dall'algoritmo A*
  weight: number;
}

// Risultato prodotto dall'esecuzione dell'algoritmo A*
export interface PathResult {
  // Indica se è stato trovato un percorso
  found: boolean;

  // Lista delle coordinate del percorso nel formato [x, y]
  path: number[][];

  // Costo del percorso sul grafo, non rappresenta il costo in token
  cost: number;

  // Tempo necessario per eseguire l'algoritmo, espresso in millisecondi
  executionTimeMs: number;
}

/**
 * Calcola il costo totale del percorso.
 * Un movimento orizzontale o verticale ha costo 1,
 * mentre un movimento diagonale ha costo radice di 2.
 */
export function computePathCost(path: number[][]): number {
  let cost = 0;

  // Analizza ogni coppia consecutiva di punti del percorso
  for (let i = 1; i < path.length; i++) {
    // Calcola la differenza assoluta delle coordinate x e y
    const dx = Math.abs(path[i][0] - path[i - 1][0]);
    const dy = Math.abs(path[i][1] - path[i - 1][1]);

    // Se entrambe le coordinate cambiano di 1, si tratta di un movimento diagonale
    // e il costo è radice di 2; altrimenti il costo è 1
    cost += dx + dy === 2 ? Math.SQRT2 : 1;
  }

  // Arrotonda il costo a tre cifre decimali
  return Math.round(cost * 1000) / 1000;
}

/**
 * Esegue l'algoritmo A* utilizzando la libreria astar-typescript.
 * Nella griglia: 0 rappresenta una cella libera e 1 un ostacolo.
 * Le coordinate sono espresse come {x: colonna, y: riga}.
 */
export function runAStar(
  grid: number[][],
  opts: PathfinderOptions,
  start: Point,
  goal: Point
): PathResult {
  // Memorizza il tempo di inizio dell'esecuzione dell'algoritmo
  const t0 = process.hrtime.bigint();

  // Crea un'istanza dell'algoritmo A* configurandola con le opzioni del modello
  const finder = new AStarFinder({
    // Crea una copia della matrice per evitare di modificare la griglia originale
    grid: { matrix: grid.map((row) => [...row]) },

    // Imposta se sono consentiti i movimenti diagonali
    diagonalAllowed: opts.diagonalAllowed,

    // Imposta l'euristica scelta
    heuristic: opts.heuristic,

    // Indica se includere il nodo iniziale nel percorso
    includeStartNode: opts.includeStartNode,

    // Indica se includere il nodo finale nel percorso
    includeEndNode: opts.includeEndNode,

    // Imposta il peso utilizzato dall'algoritmo
    weight: opts.weight,
  });

  // Esegue A* dal punto iniziale al punto obiettivo
  const path = finder.findPath(start, goal);

  // Memorizza il tempo di fine dell'esecuzione
  const t1 = process.hrtime.bigint();

  // Calcola il tempo di esecuzione convertendo i nanosecondi in millisecondi
  const executionTimeMs = Number(t1 - t0) / 1e6;

  // Restituisce il risultato dell'esecuzione dell'algoritmo
  return {
    // Il percorso è stato trovato se la lista non è vuota
    found: path.length > 0,

    // Percorso trovato da A*
    path,

    // Calcola il costo totale del percorso
    cost: computePathCost(path),

    // Arrotonda il tempo di esecuzione a tre cifre decimali
    executionTimeMs: Math.round(executionTimeMs * 1000) / 1000,
  };
}