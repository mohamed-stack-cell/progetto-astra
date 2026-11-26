import jwt from 'jsonwebtoken';
import { generateKeyPairSync } from 'crypto';

// Sostituisce il repository reale con un mock:
// il test non utilizza un database reale
jest.mock('../src/repositories/UserRepository', () => ({
  userRepository: { findById: jest.fn() },
}));

import { userRepository } from '../src/repositories/UserRepository';
import { authenticate, isAdmin } from '../src/middleware/auth.middleware';

// Converte findById in una funzione mock di Jest per poter controllare il suo comportamento
const findById = userRepository.findById as jest.Mock;

// Crea un token JWT firmato con la chiave privata utilizzata nei test
const makeToken = (sub = '2', role = 'user') =>
  jwt.sign(
    { sub, email: 'x@example.com', role },
    process.env.JWT_PRIVATE_KEY!,
    { algorithm: 'RS256' }
  );

// Esegue il middleware authenticate simulando una richiesta HTTP
const run = async (authorization?: string) => {
  // Crea una richiesta con o senza header Authorization
  const req: any = {
    headers: authorization ? { authorization } : {},
  };

  // Mock della funzione next() di Express
  const next = jest.fn();

  // Esegue il middleware di autenticazione
  await authenticate(req, {} as any, next);

  // Restituisce la request e l'eventuale errore passato a next()
  return {
    req,
    err: next.mock.calls[0][0],
  };
};

// Raggruppa i test relativi al middleware di autenticazione
describe('Middleware di autenticazione', () => {

  // Prima di ogni test resetta il mock del repository
  beforeEach(() => findById.mockReset());

  // Verifica che venga restituito 401 quando manca il token JWT
  it('401 se manca il token', async () => {
    const { err } = await run();

    // Controlla lo status HTTP dell'errore
    expect(err.statusCode).toBe(401);
  });

  // Verifica che venga restituito 401 quando il token
  // è firmato con una chiave privata diversa
  it('401 se il token è firmato con una chiave sbagliata', async () => {
    // Genera una nuova coppia di chiavi RSA diversa da quella del test
    const other = generateKeyPairSync('rsa', { modulusLength: 2048 });

    // Crea un JWT firmato con la chiave sbagliata
    const bad = jwt.sign(
      { sub: '2' },
      other.privateKey.export({ type: 'pkcs8', format: 'pem' }),
      { algorithm: 'RS256' }
    );

    // Esegue il middleware passando il token non valido
    const { err } = await run(`Bearer ${bad}`);

    // Il token deve essere rifiutato con errore 401
    expect(err.statusCode).toBe(401);
  });

  // Verifica che un utente senza credito non possa autenticarsi
  it('401 se i token (credito) sono terminati', async () => {
    // Simula un utente trovato nel database con credito pari a 0
    findById.mockResolvedValue({
      id: 2,
      email: 'x@example.com',
      role: 'user',
      credit: 0,
    });

    // Esegue il middleware con un token valido
    const { err } = await run(`Bearer ${makeToken()}`);

    // L'accesso deve essere rifiutato con errore 401
    expect(err.statusCode).toBe(401);
  });

  // Verifica che un token valido e un utente con credito
  // permettano di superare il middleware
  it('passa se il token è valido e c\'è credito', async () => {
    // Simula un utente valido con 5 token disponibili
    findById.mockResolvedValue({
      id: 2,
      email: 'x@example.com',
      role: 'user',
      credit: 5,
    });

    // Esegue il middleware con un token valido
    const { req, err } = await run(`Bearer ${makeToken()}`);

    // Non deve esserci alcun errore
    expect(err).toBeUndefined();

    // Il middleware deve inserire i dati dell'utente nella request
    expect(req.user).toEqual({
      id: 2,
      email: 'x@example.com',
      role: 'user',
    });
  });

  // Verifica il middleware di autorizzazione per il ruolo admin
  it('isAdmin: 403 per un utente normale', () => {
    // Crea il mock della funzione next()
    const next = jest.fn();

    // Simula una request appartenente a un utente normale
    isAdmin(
      { user: { role: 'user' } } as any,
      {} as any,
      next
    );

    // Un utente non admin deve ricevere errore 403 Forbidden
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });
});