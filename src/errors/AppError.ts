/**
 * Errore personalizzato dell'applicazione.
 * Oltre al messaggio di errore, contiene anche lo status code HTTP.
 *
 * Il middleware per la gestione degli errori utilizzerà
 * statusCode per determinare quale risposta HTTP inviare al client.
 */
export class AppError extends Error {

  // Codice di stato HTTP associato all'errore.
  public statusCode: number;

  // Costruttore della classe AppError.
  // Riceve lo status HTTP e il messaggio dell'errore.
  constructor(statusCode: number, message: string) {

    // Chiama il costruttore della classe Error
    // per impostare il messaggio dell'errore.
    super(message);

    // Salva lo status code nell'oggetto AppError.
    this.statusCode = statusCode;

    // Imposta correttamente il prototype della classe AppError.
    // Serve a mantenere correttamente l'ereditarietà da Error.
    Object.setPrototypeOf(this, AppError.prototype);
  }
}


/**
 * PATTERN FACTORY
 *
 * La Factory permette di creare diversi tipi di AppError
 * attraverso metodi statici.
 *
 * In questo modo non è necessario scrivere direttamente
 * "new AppError(404, ...)" in tutto il progetto.
 *
 * Il codice diventa più leggibile, uniforme e centralizzato.
 */
export class ErrorFactory {

  // Crea un errore 400 Bad Request.
  // Viene utilizzato quando la richiesta del client non è valida.
  static badRequest(msg = 'Richiesta non valida'): AppError {
    return new AppError(400, msg);
  }


  // Crea un errore 401 Unauthorized.
  // Indica che l'utente non è autenticato o non è autorizzato
  // a effettuare l'autenticazione richiesta.
  static unauthorized(msg = 'Non autorizzato'): AppError {
    return new AppError(401, msg);
  }


  // Crea un errore 402 Payment Required.
  // Nel progetto viene utilizzato per indicare
  // che il credito dell'utente è insufficiente.
  static paymentRequired(msg = 'Credito insufficiente'): AppError {
    return new AppError(402, msg);
  }


  // Crea un errore 403 Forbidden.
  // Indica che l'utente è autenticato ma non può
  // eseguire l'operazione richiesta.
  static forbidden(msg = 'Operazione non consentita'): AppError {
    return new AppError(403, msg);
  }


  // Crea un errore 404 Not Found.
  // Indica che la risorsa richiesta non è stata trovata.
  static notFound(msg = 'Risorsa non trovata'): AppError {
    return new AppError(404, msg);
  }


  // Crea un errore 500 Internal Server Error.
  // Indica un errore interno del server.
  static internal(msg = 'Errore interno del server'): AppError {
    return new AppError(500, msg);
  }
}