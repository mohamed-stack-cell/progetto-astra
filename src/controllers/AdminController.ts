// Importa il tipo Response di Express,
// utilizzato per inviare la risposta HTTP al client.
import { Response } from 'express';

// Importa AuthRequest, un tipo personalizzato di Request
// utilizzato dal middleware di autenticazione.
import { AuthRequest } from '../middleware/auth.middleware';

// Importa adminService, che contiene la logica applicativa
// relativa alle operazioni dell'amministratore.
import { adminService } from '../services/AdminService';


// Definisce il Controller responsabile delle operazioni dell'amministratore.
export class AdminController {

  // Endpoint POST /admin/recharge.
  // Permette all'amministratore di ricaricare il credito di un utente.
  async recharge(req: AuthRequest, res: Response) {

    // Recupera email e credit dal body della richiesta
    // e li passa al Service.
    // Il Service esegue la logica dell'operazione di ricarica.
    // await aspetta il completamento dell'operazione asincrona.
    // res.json() restituisce il risultato al client in formato JSON.
    res.json(await adminService.recharge(req.body.email, req.body.credit));
  }
}

// Crea un'istanza del Controller,
// che può essere utilizzata dalle routes.
export const adminController = new AdminController();