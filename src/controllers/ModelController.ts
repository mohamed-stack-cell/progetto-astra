// Importa il tipo Response di Express,
// utilizzato per inviare la risposta HTTP al client.
import { Response } from 'express';

// Importa AuthRequest, un tipo personalizzato di Request
// che contiene anche le informazioni dell'utente autenticato.
import { AuthRequest } from '../middleware/auth.middleware';

// Importa il service che gestisce la logica relativa ai modelli.
import { modelService } from '../services/ModelService';

// Importa il service che gestisce le richieste di aggiornamento dei modelli.
import { updateService } from '../services/UpdateService';


/**
 * I controller sono "sottili":
 * leggono i dati dalla request, chiamano il service
 * e restituiscono la risposta al client.
 *
 * La logica applicativa viene delegata ai Service.
 * Gli errori, anche quelli asincroni, vengono gestiti
 * da Express 5 e passati al middleware per la gestione degli errori.
 */
export class ModelController {

  // POST /models
  // Crea un nuovo modello.
  async create(req: AuthRequest, res: Response) {

    // Estrae dal body della request i dati necessari
    // per creare il modello.
    const {
      name,
      grid,
      heuristic,
      diagonalAllowed,
      includeStartNode,
      includeEndNode,
      weight
    } = req.body;

    // Chiama il ModelService per creare il modello.
    // req.user!.id identifica l'utente autenticato.
    //
    // name.trim() elimina gli spazi all'inizio e alla fine del nome.
    const result = await modelService.createModel(req.user!.id, {
      name: name.trim(),
      grid,
      heuristic,
      diagonalAllowed,
      includeStartNode,
      includeEndNode,
      weight,
    });

    // Restituisce il risultato al client.
    // 201 significa "Created": la risorsa è stata creata correttamente.
    res.status(201).json(result);
  }


  // GET /models/:id/status
  // Recupera lo stato di un modello specifico.
  async status(req: AuthRequest, res: Response) {

    // Recupera l'id del modello dai parametri della URL.
    // req.params.id è una stringa, quindi viene convertito in numero.
    //
    // Chiama il service per ottenere lo stato del modello.
    res.json(
      await modelService.getStatus(Number(req.params.id))
    );
  }


  // POST /models/:id/execute
  // Esegue il modello specificando il nodo di partenza e il nodo obiettivo.
  async execute(req: AuthRequest, res: Response) {

    // Recupera start e goal dal body della request.
    const { start, goal } = req.body;

    // Chiama il service per eseguire il modello.
    // Passa l'id dell'utente autenticato,
    // l'id del modello, il nodo di partenza e il nodo obiettivo.
    res.json(
      await modelService.execute(
        req.user!.id,
        Number(req.params.id),
        start,
        goal
      )
    );
  }


  // POST /models/:id/updates
  // Invia una richiesta di aggiornamento per un modello.
  async requestUpdate(req: AuthRequest, res: Response) {

    // Chiama il service per creare la richiesta di aggiornamento.
    //
    // Passa:
    // - l'id dell'utente autenticato
    // - l'id del modello
    // - le celle da aggiornare
    const result = await updateService.requestUpdate(
      req.user!.id,
      Number(req.params.id),
      req.body.cells
    );

    // Restituisce il risultato con status 201,
    // perché è stata creata una nuova richiesta di aggiornamento.
    res.status(201).json(result);
  }


  // GET /models/:id/updates?from=&to=&status=
  // Recupera la cronologia degli aggiornamenti di un modello.
  async history(req: AuthRequest, res: Response) {

    // Recupera i parametri opzionali dalla query string.
    const { from, to, status } = req.query;

    // Chiama il service per ottenere la cronologia.
    const result = await updateService.history(

      // Converte l'id del modello da stringa a numero.
      Number(req.params.id),

      // Se "from" è presente, lo converte in una data.
      // Altrimenti passa undefined.
      from ? new Date(String(from)) : undefined,

      // Se "to" è presente, lo converte in una data.
      // Altrimenti passa undefined.
      to ? new Date(String(to)) : undefined,

      // Se "status" è presente:
      // - lo converte in stringa
      // - lo trasforma in maiuscolo
      // - lo considera ACCEPTED oppure REJECTED.
      //
      // Se non è presente, passa undefined.
      status
        ? (String(status).toUpperCase() as 'ACCEPTED' | 'REJECTED')
        : undefined
    );

    // Restituisce la cronologia al client in formato JSON.
    res.json(result);
  }


  // PATCH /models/:id/updates/review
  // Approva o rifiuta più richieste di aggiornamento contemporaneamente.
  async reviewBulk(req: AuthRequest, res: Response) {

    // Chiama il service per effettuare la revisione delle richieste.
    //
    // Passa:
    // - l'id dell'utente autenticato
    // - l'id del modello
    // - le decisioni ricevute nel body.
    res.json(
      await updateService.review(
        req.user!.id,
        Number(req.params.id),
        req.body.decisions
      )
    );
  }


  // PATCH /updates/:updateId
  // Approva o rifiuta una singola richiesta di aggiornamento.
  async reviewSingle(req: AuthRequest, res: Response) {

    // Chiama il service per gestire una singola richiesta.
    //
    // Passa:
    // - l'id dell'utente autenticato
    // - l'id della richiesta di aggiornamento
    // - true/false per approvare o rifiutare.
    res.json(
      await updateService.reviewSingle(
        req.user!.id,
        Number(req.params.updateId),
        req.body.approve
      )
    );
  }


  // GET /updates/pending
  // Recupera le richieste di aggiornamento ancora in attesa.
  async pending(req: AuthRequest, res: Response) {

    // Chiama il service per ottenere le richieste pending
    // appartenenti al proprietario autenticato.
    res.json(
      await updateService.pendingForOwner(req.user!.id)
    );
  }
}


// Crea un'istanza del ModelController
// che verrà utilizzata dalle routes.
export const modelController = new ModelController();