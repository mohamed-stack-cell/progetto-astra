// Importa i tipi necessari da Express.
// NextFunction serve per passare il controllo al middleware successivo.
// Request rappresenta la richiesta HTTP.
// Response rappresenta la risposta HTTP.
import { NextFunction, Request, Response } from 'express';

// Importa jsonwebtoken per verificare i token JWT.
import jwt from 'jsonwebtoken';

// Importa la configurazione dell'applicazione,
// comprese le chiavi pubblica e privata utilizzate per JWT.
import { config } from '../config/config';

// Importa ErrorFactory per creare errori HTTP personalizzati.
import { ErrorFactory } from '../errors/AppError';

// Importa il repository degli utenti,
// utilizzato per cercare l'utente nel database.
import { userRepository } from '../repositories/UserRepository';


// Definisce i dati dell'utente autenticato
// che verranno inseriti nella proprietà req.user.
export interface AuthUser {
  id: number;
  email: string;
  role: 'user' | 'admin';
}


// Estende la Request di Express aggiungendo la proprietà user.
// user è opzionale perché viene valorizzato solo dopo
// una autenticazione riuscita.
export interface AuthRequest extends Request {
  user?: AuthUser;
}


/**
 * Middleware di autenticazione JWT con algoritmo RS256.
 *
 * Il middleware esegue i seguenti controlli:
 *
 * 1. Legge l'header Authorization.
 * 2. Controlla che contenga un token Bearer.
 * 3. Verifica il token JWT con la chiave pubblica.
 * 4. Recupera l'utente dal database.
 * 5. Controlla che l'utente abbia ancora credito.
 * 6. Salva i dati dell'utente in req.user.
 * 7. Passa il controllo al middleware successivo.
 */
export const authenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {

  try {

    // Recupera l'header Authorization dalla richiesta HTTP.
    const header = req.headers.authorization;


    // Controlla che l'header esista
    // e che inizi con "Bearer ".
    //
    // Se manca il token, genera un errore 401 Unauthorized.
    if (!header || !header.startsWith('Bearer ')) {
      throw ErrorFactory.unauthorized(
        'Token JWT mancante'
      );
    }


    // Estrae solamente il token JWT.
    // "Bearer " contiene 7 caratteri, quindi substring(7)
    // rimuove questa parte dall'inizio della stringa.
    const token = header.substring(7);


    // Variabile che conterrà il payload del JWT
    // dopo la verifica del token.
    let payload: jwt.JwtPayload;


    try {

      // Verifica il JWT utilizzando la chiave pubblica.
      //
      // L'opzione algorithms: ['RS256'] permette di accettare
      // solamente token firmati con l'algoritmo RS256.
      payload = jwt.verify(
        token,
        config.jwt.publicKey,
        { algorithms: ['RS256'] }
      ) as jwt.JwtPayload;

    } catch {

      // Se il token non è valido oppure è scaduto,
      // genera un errore 401 Unauthorized.
      throw ErrorFactory.unauthorized(
        'Token JWT non valido o scaduto'
      );
    }


    // Recupera l'id dell'utente dal campo "sub" del JWT.
    // Number() converte il valore in un numero.
    const userId = Number(payload.sub);


    // Controlla che il token contenga un identificativo valido.
    if (!userId) {
      throw ErrorFactory.unauthorized(
        'Token JWT senza identificativo utente'
      );
    }


    // Cerca l'utente nel database utilizzando il suo ID.
    const user = await userRepository.findById(userId);


    // Se l'utente non esiste nel database,
    // considera il token non autorizzato.
    if (!user) {
      throw ErrorFactory.unauthorized(
        'Utente non trovato'
      );
    }


    // Controlla il credito dell'utente.
    //
    // Se l'utente non è admin e il credito è minore o uguale a zero,
    // non può continuare a utilizzare il sistema.
    //
    // L'admin viene escluso da questo controllo perché
    // deve poter ricaricare il credito degli altri utenti.
    if (user.role !== 'admin' && user.credit <= 0) {
      throw ErrorFactory.unauthorized(
        'Token terminati: contatta un amministratore per la ricarica'
      );
    }


    // Salva le informazioni dell'utente autenticato
    // all'interno della request.
    //
    // Questi dati saranno disponibili nei middleware
    // e nei controller successivi.
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };


    // L'autenticazione è terminata correttamente.
    // Passa il controllo al middleware o controller successivo.
    next();


  } catch (err) {

    // Se si verifica un errore,
    // lo passa al middleware centralizzato degli errori.
    next(err);
  }
};


/**
 * Middleware di autorizzazione.
 *
 * Controlla che l'utente autenticato abbia il ruolo "admin".
 */
export const isAdmin = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {

  // Controlla il ruolo dell'utente.
  //
  // Se l'utente non è admin, restituisce 403 Forbidden.
  if (req.user?.role !== 'admin') {
    return next(
      ErrorFactory.forbidden(
        'Serve il ruolo admin'
      )
    );
  }


  // Se l'utente è admin,
  // passa al middleware o controller successivo.
  next();
};