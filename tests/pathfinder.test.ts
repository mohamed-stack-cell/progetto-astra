import { computePathCost, runAStar } from '../src/utils/pathfinder';

// Configurazione utilizzata per i test dell'algoritmo A*
const opts = {
  // Utilizza l'euristica Manhattan
  heuristic: 'Manhattan' as const,

  // Disabilita i movimenti diagonali
  diagonalAllowed: false,

  // Include il nodo iniziale nel percorso
  includeStartNode: true,

  // Include il nodo finale nel percorso
  includeEndNode: true,

  // Imposta il peso dell'algoritmo a 1
  weight: 1,
};

// Raggruppa i test relativi al Pathfinder basato sull'algoritmo A*
describe('Pathfinder (A*)', () => {

  // Verifica che A* trovi il percorso più breve in una griglia senza ostacoli
  it('trova il percorso più breve su una griglia libera', () => {
    // Crea una griglia 3x3 completamente libera
    // 0 = cella libera
    const grid = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];

    // Esegue A* dalla posizione iniziale (0,0) alla posizione finale (2,2)
    const r = runAStar(
      grid,
      opts,
      { x: 0, y: 0 },
      { x: 2, y: 2 }
    );

    // Verifica che sia stato trovato un percorso
    expect(r.found).toBe(true);

    // Verifica che il percorso inizi dalla posizione iniziale
    expect(r.path[0]).toEqual([0, 0]);

    // Verifica che il percorso termini nella posizione obiettivo
    expect(r.path[r.path.length - 1]).toEqual([2, 2]);

    // Senza diagonali, servono 4 movimenti ortogonali per arrivare al goal
    expect(r.cost).toBe(4);

    // Verifica che il tempo di esecuzione sia un valore non negativo
    expect(r.executionTimeMs).toBeGreaterThanOrEqual(0);
  });

  // Verifica che A* non trovi un percorso quando il goal è irraggiungibile
  // a causa degli ostacoli
  it('non trova il percorso se il goal è circondato da ostacoli', () => {
    // Crea una griglia con ostacoli rappresentati dal valore 1
    const grid = [
      [0, 1, 0],
      [1, 1, 0],
      [0, 0, 0],
    ];

    // Esegue A* dalla posizione iniziale al goal
    const r = runAStar(
      grid,
      opts,
      { x: 0, y: 0 },
      { x: 2, y: 2 }
    );

    // Verifica che non sia stato trovato alcun percorso
    expect(r.found).toBe(false);

    // Verifica che il percorso restituito sia una lista vuota
    expect(r.path).toEqual([]);
  });

  // Verifica il calcolo del costo di un movimento diagonale
  it('il costo di un passo in diagonale è radice di 2', () => {
    // Un movimento da (0,0) a (1,1) è diagonale
    // Il costo atteso è circa 1.414
    expect(computePathCost([[0, 0], [1, 1]])).toBeCloseTo(1.414, 3);
  });
});