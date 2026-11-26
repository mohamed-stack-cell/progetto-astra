import { checkGrid, validateUpdateRequest } from '../src/middleware/validate.middleware';
import { AppError } from '../src/errors/AppError';

// Raggruppa i test relativi alla validazione dei dati
describe('Validazione', () => {

  // Verifica che una griglia corretta venga accettata
  it('accetta una griglia valida', () => {
    // Una griglia valida contiene solo valori 0 e 1
    // e tutte le righe hanno lo stesso numero di colonne
    expect(checkGrid([[0, 1], [1, 0]])).toBeNull();
  });

  // Verifica che le griglie non valide vengano rifiutate
  it('rifiuta griglie non valide', () => {

    // La griglia vuota non è valida
    expect(checkGrid([])).not.toBeNull();

    // Le righe devono avere tutte la stessa lunghezza
    expect(checkGrid([[0, 1], [1]])).not.toBeNull();

    // La griglia può contenere solo i valori 0 e 1
    expect(checkGrid([[0, 2]])).not.toBeNull();

    // Il valore passato deve essere una matrice
    expect(checkGrid('ciao')).not.toBeNull();
  });

  // Verifica che una richiesta di aggiornamento
  // non possa contenere due volte la stessa cella
  it('rifiuta celle duplicate in una richiesta di aggiornamento', () => {

    // Crea un mock della funzione next() di Express
    const next = jest.fn();

    // Simula una richiesta contenente due modifiche
    // riferite alla stessa cella (0,0)
    const req: any = {
      body: {
        cells: [
          { x: 0, y: 0, value: 1 },
          { x: 0, y: 0, value: 1 },
        ],
      },
    };

    // Esegue il middleware di validazione della richiesta
    validateUpdateRequest(req, {} as any, next);

    // Recupera l'errore passato al middleware successivo
    const err = next.mock.calls[0][0] as AppError;

    // Verifica che la validazione restituisca HTTP 400 Bad Request
    expect(err.statusCode).toBe(400);
  });
});