import { Router } from 'express';
import { authenticate, isAdmin } from '../middleware/auth.middleware';
import {
  validateBulkReview,
  validateCreateModel,
  validateExecute,
  validateHistoryQuery,
  validateIdParam,
  validateRecharge,
  validateSingleReview,
  validateUpdateRequest,
} from '../middleware/validate.middleware';
import { modelController as m } from '../controllers/ModelController';
import { adminController as a } from '../controllers/AdminController';

const router = Router();

// Applica il middleware di autenticazione a tutte le rotte del router
// Quindi ogni richiesta deve contenere un JWT valido
router.use(authenticate);

// --- Rotte relative ai modelli ---

// Crea un nuovo modello dopo aver validato i dati ricevuti
router.post('/models', validateCreateModel, (req, res) => m.create(req, res));

// Recupera lo stato di un modello dopo aver verificato che l'ID sia valido
router.get('/models/:id/status', validateIdParam('id'), (req, res) => m.status(req, res));

// Esegue il modello dopo aver validato l'ID e i punti start/goal
router.post('/models/:id/execute', validateIdParam('id'), validateExecute, (req, res) => m.execute(req, res));

// --- Rotte relative agli aggiornamenti ---

// Invia una richiesta di aggiornamento per una o più celle
router.post(
  '/models/:id/updates',
  validateIdParam('id'),
  validateUpdateRequest,
  (req, res) => m.requestUpdate(req, res)
);

// Recupera lo storico degli aggiornamenti di un modello
// I parametri di query vengono verificati dal middleware validateHistoryQuery
router.get(
  '/models/:id/updates',
  validateIdParam('id'),
  validateHistoryQuery,
  (req, res) => m.history(req, res)
);

// Recupera tutte le richieste di aggiornamento ancora PENDING
// Questa rotta fissa viene definita prima delle rotte con parametro dinamico
router.get('/updates/pending', (req, res) => m.pending(req, res));

// Approva o rifiuta più richieste di aggiornamento contemporaneamente
router.patch(
  '/models/:id/updates/review',
  validateIdParam('id'),
  validateBulkReview,
  (req, res) => m.reviewBulk(req, res)
);

// Approva o rifiuta una singola richiesta di aggiornamento
router.patch(
  '/updates/:updateId',
  validateIdParam('updateId'),
  validateSingleReview,
  (req, res) => m.reviewSingle(req, res)
);

// --- Rotte amministrative ---

// Ricarica il credito di un utente
// Prima verifica che l'utente autenticato abbia il ruolo admin
// e successivamente valida i dati della ricarica
router.post(
  '/admin/recharge',
  isAdmin,
  validateRecharge,
  (req, res) => a.recharge(req, res)
);

// Esporta il router per essere utilizzato nell'applicazione Express
export default router;