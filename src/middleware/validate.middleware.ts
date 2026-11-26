import { NextFunction, Request, Response } from 'express';
import { ErrorFactory } from '../errors/AppError';
import { MAX_GRID_SIDE } from '../config/config';

// Elenco delle euristiche supportate dal progetto
const HEURISTICS = ['Manhattan', 'Euclidean', 'Chebyshev', 'Octile'];

// Controlla se un valore è un numero intero
const isInt = (n: any) => typeof n === 'number' && Number.isInteger(n);

/** Controlla che il parametro :id (o un altro parametro) sia un intero positivo */
export const validateIdParam = (paramName: string) => (req: Request, _res: Response, next: NextFunction) => {
  // Recupera il parametro dalla URL e lo converte in numero
  const n = Number(req.params[paramName]);

  // Se non è un intero positivo, genera un errore 400
  if (!Number.isInteger(n) || n <= 0) {
    return next(ErrorFactory.badRequest(`Il parametro ${paramName} deve essere un intero positivo`));
  }

  // Se il parametro è valido, continua con il middleware successivo
  next();
};

/**
 * Controlla la matrice:
 * - deve essere non vuota
 * - deve avere almeno una colonna
 * - non deve superare la dimensione massima
 * - tutte le righe devono avere la stessa lunghezza
 * - può contenere solo 0 e 1
 */
export function checkGrid(grid: any): string | null {

  // Controlla che grid sia una matrice non vuota
  if (!Array.isArray(grid) || grid.length === 0) return 'grid deve essere una matrice non vuota';

  // Controlla che la prima riga abbia almeno una colonna
  if (!Array.isArray(grid[0]) || grid[0].length === 0) return 'grid deve avere almeno una colonna';

  // Controlla che la griglia non superi la dimensione massima consentita
  if (grid.length > MAX_GRID_SIDE || grid[0].length > MAX_GRID_SIDE) {
    return `la griglia può avere al massimo ${MAX_GRID_SIDE} righe e ${MAX_GRID_SIDE} colonne`;
  }

  // Memorizza il numero di colonne della prima riga
  const cols = grid[0].length;

  // Controlla tutte le righe della matrice
  for (const row of grid) {

    // Controlla che tutte le righe abbiano lo stesso numero di colonne
    if (!Array.isArray(row) || row.length !== cols) return 'tutte le righe devono avere lo stesso numero di colonne';

    // Controlla tutti i valori presenti nella riga
    for (const v of row) {

      // Sono ammessi solamente i valori 0 e 1
      if (v !== 0 && v !== 1) return 'la griglia può contenere solo i valori 0 e 1';
    }
  }

  // Restituisce null se la griglia è valida
  return null;
}

/** Validazione del body di POST /models */
export const validateCreateModel = (req: Request, _res: Response, next: NextFunction) => {

  // Recupera il body della richiesta
  const b = req.body || {};

  // Controlla che name sia una stringa non vuota
  if (typeof b.name !== 'string' || b.name.trim() === '') {
    return next(ErrorFactory.badRequest('name è obbligatorio'));
  }

  // Controlla la validità della griglia
  const gridError = checkGrid(b.grid);

  // Se la griglia non è valida, restituisce un errore 400
  if (gridError) return next(ErrorFactory.badRequest(gridError));

  // Controlla che l'euristica appartenga all'elenco supportato
  if (b.heuristic !== undefined && !HEURISTICS.includes(b.heuristic)) {
    return next(ErrorFactory.badRequest(`heuristic deve essere uno tra: ${HEURISTICS.join(', ')}`));
  }

  // Controlla che i parametri indicati siano boolean
  for (const f of ['diagonalAllowed', 'includeStartNode', 'includeEndNode']) {
    if (b[f] !== undefined && typeof b[f] !== 'boolean') {
      return next(ErrorFactory.badRequest(`${f} deve essere boolean`));
    }
  }

  // Controlla che weight sia un numero maggiore di zero
  if (b.weight !== undefined && (typeof b.weight !== 'number' || b.weight <= 0)) {
    return next(ErrorFactory.badRequest('weight deve essere un numero maggiore di 0'));
  }

  // Tutti i dati sono validi, quindi continua
  next();
};

/** Validazione di POST /models/:id/updates -> body: { cells: [{x, y, value}] } */
export const validateUpdateRequest = (req: Request, _res: Response, next: NextFunction) => {

  // Recupera l'array delle celle dal body
  const cells = req.body?.cells;

  // Controlla che cells sia un array non vuoto
  if (!Array.isArray(cells) || cells.length === 0) {
    return next(ErrorFactory.badRequest('cells deve essere un array non vuoto'));
  }

  // Set utilizzato per individuare eventuali celle duplicate
  const seen = new Set<string>();

  // Controlla ogni cella della richiesta
  for (const c of cells) {

    // Controlla che x e y siano interi maggiori o uguali a zero
    if (!c || !isInt(c.x) || !isInt(c.y) || c.x < 0 || c.y < 0) {
      return next(ErrorFactory.badRequest('ogni cella deve avere x e y interi >= 0'));
    }

    // Controlla che il valore della cella sia 0 oppure 1
    if (c.value !== 0 && c.value !== 1) {
      return next(ErrorFactory.badRequest('value deve essere 0 oppure 1'));
    }

    // Crea una chiave che identifica univocamente la cella
    const key = `${c.x},${c.y}`;

    // Controlla se la stessa cella è già stata inserita
    if (seen.has(key)) return next(ErrorFactory.badRequest(`cella (${key}) duplicata nella richiesta`));

    // Aggiunge la cella all'insieme delle celle già viste
    seen.add(key);
  }

  // La richiesta è valida
  next();
};

/** Validazione di POST /models/:id/execute -> body: { start: {x,y}, goal: {x,y} } */
export const validateExecute = (req: Request, _res: Response, next: NextFunction) => {

  // Recupera i punti start e goal dal body
  const { start, goal } = req.body || {};

  // Controlla separatamente start e goal
  for (const [nome, p] of [['start', start], ['goal', goal]] as const) {

    // Controlla che x e y siano interi maggiori o uguali a zero
    if (!p || !isInt(p.x) || !isInt(p.y) || p.x < 0 || p.y < 0) {
      return next(ErrorFactory.badRequest(`${nome} deve essere un oggetto {x, y} con interi >= 0`));
    }
  }

  // I dati sono validi, quindi continua
  next();
};

/** Validazione di PATCH /updates/:updateId -> body: { approve: boolean } */
export const validateSingleReview = (req: Request, _res: Response, next: NextFunction) => {

  // Controlla che approve sia un valore booleano
  if (typeof req.body?.approve !== 'boolean') {
    return next(ErrorFactory.badRequest('approve deve essere true oppure false'));
  }

  // La validazione è corretta
  next();
};

/** Validazione di PATCH /models/:id/updates/review -> body: { decisions: [{updateId, approve}] } */
export const validateBulkReview = (req: Request, _res: Response, next: NextFunction) => {

  // Recupera l'array delle decisioni dal body
  const d = req.body?.decisions;

  // Controlla che decisions sia un array non vuoto
  if (!Array.isArray(d) || d.length === 0) {
    return next(ErrorFactory.badRequest('decisions deve essere un array non vuoto'));
  }

  // Set utilizzato per controllare gli updateId duplicati
  const ids = new Set<number>();

  // Controlla ogni decisione
  for (const x of d) {

    // Controlla che updateId sia un intero positivo e approve sia boolean
    if (!x || !isInt(x.updateId) || x.updateId <= 0 || typeof x.approve !== 'boolean') {
      return next(ErrorFactory.badRequest('ogni decisione deve avere updateId (intero) e approve (boolean)'));
    }

    // Controlla che lo stesso updateId non venga ripetuto
    if (ids.has(x.updateId)) return next(ErrorFactory.badRequest(`updateId ${x.updateId} duplicato`));

    // Aggiunge l'ID all'insieme degli ID già controllati
    ids.add(x.updateId);
  }

  // Tutte le decisioni sono valide
  next();
};

/** Validazione dei parametri query di GET /models/:id/updates?from=&to=&status= */
export const validateHistoryQuery = (req: Request, _res: Response, next: NextFunction) => {

  // Recupera i parametri query dalla richiesta
  const { from, to, status } = req.query;

  // Variabili utilizzate per memorizzare le date convertite
  let fromD: Date | undefined;
  let toD: Date | undefined;

  // Controlla il parametro from, se presente
  if (from !== undefined) {
    fromD = new Date(String(from));

    // Controlla che from sia una data valida
    if (isNaN(fromD.getTime())) return next(ErrorFactory.badRequest('from non è una data valida (formato ISO)'));
  }

  // Controlla il parametro to, se presente
  if (to !== undefined) {
    toD = new Date(String(to));

    // Controlla che to sia una data valida
    if (isNaN(toD.getTime())) return next(ErrorFactory.badRequest('to non è una data valida (formato ISO)'));
  }

  // Controlla che from non sia successiva a to
  if (fromD && toD && fromD > toD) {
    return next(ErrorFactory.badRequest('from non può essere successiva a to'));
  }

  // Controlla che status sia ACCEPTED oppure REJECTED
  if (status !== undefined && !['ACCEPTED', 'REJECTED'].includes(String(status).toUpperCase())) {
    return next(ErrorFactory.badRequest('status deve essere ACCEPTED oppure REJECTED'));
  }

  // I parametri sono validi
  next();
};

/** Validazione di POST /admin/recharge -> body: { email, credit } */
export const validateRecharge = (req: Request, _res: Response, next: NextFunction) => {

  // Recupera email e credit dal body
  const { email, credit } = req.body || {};

  // Controlla che l'email abbia un formato valido
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    return next(ErrorFactory.badRequest('email non valida'));
  }

  // Controlla che credit sia un numero finito maggiore o uguale a zero
  if (typeof credit !== 'number' || !isFinite(credit) || credit < 0) {
    return next(ErrorFactory.badRequest('credit deve essere un numero >= 0'));
  }

  // La validazione è completata
  next();
};