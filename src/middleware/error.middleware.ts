import { NextFunction, Request, Response } from 'express';
import { AppError, ErrorFactory } from '../errors/AppError';

/**
 * Middleware utilizzato quando il client richiede una rotta
 * che non esiste nell'applicazione.
 *
 * In questo caso viene generato un errore 404 (Not Found)
 * e passato al middleware globale degli errori tramite next().
 */
export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  // Crea un errore 404 indicando metodo HTTP e URL richiesto
  next(
    ErrorFactory.notFound(
      `Rotta ${req.method} ${req.originalUrl} non trovata`
    )
  );
};

/**
 * Middleware globale per la gestione degli errori.
 *
 * Tutti gli errori generati nell'applicazione o passati tramite
 * next(err) arrivano qui.
 *
 * Il middleware trasforma gli errori in una risposta HTTP
 * JSON uniforme.
 */
export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {

  // 1. Gestione degli errori personalizzati dell'applicazione
  if (err instanceof AppError) {
    // Usa lo statusCode e il messaggio definiti nell'AppError
    return res
      .status(err.statusCode)
      .json({ error: err.message });
  }

  // 2. Gestione degli errori causati da un JSON non valido
  // Express/body-parser genera un SyntaxError quando il body
  // contiene un JSON scritto in modo errato.
  if (err instanceof SyntaxError && 'body' in err) {
    return res
      .status(400)
      .json({ error: 'JSON del body non valido' });
  }

  // 3. Gestione degli errori imprevisti
  // L'errore viene registrato nel server per il debugging,
  // ma i dettagli non vengono mostrati al client per motivi di sicurezza.
  console.error(err);

  // Restituisce una risposta generica con status HTTP 500
  const e = ErrorFactory.internal();

  return res
    .status(e.statusCode)
    .json({ error: e.message });
};