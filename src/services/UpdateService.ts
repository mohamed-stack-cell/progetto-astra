import { Database } from '../config/database';
import { COST_PER_CELL_UPDATE, round3 } from '../config/config';
import { ErrorFactory } from '../errors/AppError';
import { modelRepository } from '../repositories/ModelRepository';
import { updateRepository } from '../repositories/UpdateRepository';
import { creditService } from './CreditService';
import { UpdateStatus } from '../models/GridUpdate';

// Rappresenta una modifica a una singola cella della griglia
export interface CellChange {
  x: number;
  y: number;
  value: number;
}

// Rappresenta la decisione del proprietario su una richiesta di aggiornamento
export interface Decision {
  updateId: number;
  approve: boolean;
}

// Service che gestisce le richieste di modifica delle griglie
export class UpdateService {

  /**
   * Richiede l'aggiornamento di una o più celle.
   * Se l'utente è il proprietario, la modifica viene applicata immediatamente.
   * Se l'utente non è il proprietario, la richiesta rimane PENDING.
   * In entrambi i casi viene addebitato un costo di 0.35 token per cella.
   */
  async requestUpdate(userId: number, modelId: number, cells: CellChange[]) {

    // Recupera la connessione al database
    const sequelize = Database.getInstance();

    // Esegue tutte le operazioni all'interno di una transazione
    return sequelize.transaction(async (t) => {

      // Recupera il modello e blocca la riga per evitare modifiche concorrenti
      const model = await modelRepository.findById(modelId, t, true);

      // Se il modello non esiste, genera un errore 404
      if (!model) throw ErrorFactory.notFound('Modello non trovato');

      // Recupera le dimensioni della griglia
      const rows = model.grid.length;
      const cols = model.grid[0].length;

      // Controlla tutte le celle richieste
      for (const c of cells) {

        // Verifica che le coordinate siano all'interno della griglia
        if (c.x >= cols || c.y >= rows) {
          throw ErrorFactory.badRequest(
            `Cella (${c.x},${c.y}) fuori dalla griglia`
          );
        }

        // Verifica che il nuovo valore sia diverso da quello attuale
        if (model.grid[c.y][c.x] === c.value) {
          throw ErrorFactory.badRequest(
            `La cella (${c.x},${c.y}) vale già ${c.value}`
          );
        }
      }

      // Calcola il costo totale in base al numero di celle modificate
      const cost = round3(COST_PER_CELL_UPDATE * cells.length);

      // Addebita il costo all'utente
      const remaining = await creditService.charge(userId, cost, t);

      // Controlla se l'utente che richiede la modifica è il proprietario
      const isOwner = model.ownerId === userId;

      // Il proprietario approva automaticamente, gli altri utenti rimangono PENDING
      const status: UpdateStatus = isOwner ? 'ACCEPTED' : 'PENDING';

      // Memorizza la nuova versione del modello, inizialmente assente
      let newVersion: number | null = null;

      // Se l'utente è il proprietario, applica subito le modifiche
      if (isOwner) {

        // Crea una copia della griglia per permettere a Sequelize di rilevare la modifica
        const newGrid = model.grid.map((r) => [...r]);

        // Applica tutte le modifiche alle celle
        cells.forEach((c) => {
          newGrid[c.y][c.x] = c.value;
        });

        // Aggiorna la griglia del modello
        model.grid = newGrid;

        // Incrementa la versione del modello
        model.version = model.version + 1;

        // Memorizza la nuova versione
        newVersion = model.version;

        // Salva le modifiche nel database
        await model.save({ transaction: t });
      }

      // Crea un record GridUpdate per ogni cella modificata
      const created = await updateRepository.bulkCreate(
        cells.map((c) => ({
          modelId,
          requesterId: userId,
          x: c.x,
          y: c.y,
          newValue: c.value,
          status,

          // Ogni cella ha un costo di 0.35 token
          cost: round3(COST_PER_CELL_UPDATE),

          // Indica la versione in cui la modifica è stata applicata
          appliedVersion: newVersion,

          // Se la modifica è stata applicata immediatamente,
          // salva anche la data di risoluzione
          resolvedAt: isOwner ? new Date() : null,
        })),
        t
      );

      // Restituisce il risultato della richiesta
      return {
        status,
        appliedImmediately: isOwner,
        modelVersion: model.version,
        charged: cost,
        remainingCredit: remaining,
        updates: created,
      };
    });
  }

  /**
   * Approva o rifiuta una o più richieste PENDING.
   * Solo il proprietario del modello può effettuare questa operazione.
   */
  async review(userId: number, modelId: number, decisions: Decision[]) {

    // Recupera la connessione al database
    const sequelize = Database.getInstance();

    // Esegue l'operazione all'interno di una transazione
    return sequelize.transaction(async (t) => {

      // Recupera il modello e blocca la riga durante la transazione
      const model = await modelRepository.findById(modelId, t, true);

      // Controlla che il modello esista
      if (!model) throw ErrorFactory.notFound('Modello non trovato');

      // Verifica che l'utente sia il proprietario del modello
      if (model.ownerId !== userId) {
        throw ErrorFactory.forbidden(
          'Solo il proprietario del modello può approvare o rifiutare'
        );
      }

      // Estrae gli ID delle richieste da elaborare
      const ids = decisions.map((d) => d.updateId);

      // Recupera le richieste appartenenti al modello
      const updates = await updateRepository.findByIdsOfModel(
        ids,
        modelId,
        t
      );

      // Verifica che tutte le richieste esistano per questo modello
      if (updates.length !== new Set(ids).size) {
        throw ErrorFactory.notFound(
          'Una o più richieste non esistono per questo modello'
        );
      }

      // Verifica che tutte le richieste siano ancora PENDING
      if (updates.some((u) => u.status !== 'PENDING')) {
        throw ErrorFactory.badRequest(
          'Una o più richieste non sono più in stato PENDING'
        );
      }

      // Crea un Set contenente gli ID delle richieste approvate
      const approvedIds = new Set(
        decisions
          .filter((d) => d.approve)
          .map((d) => d.updateId)
      );

      // Crea una copia della griglia attuale
      const newGrid = model.grid.map((r) => [...r]);

      // Se esistono richieste approvate, applica tutte le modifiche
      if (approvedIds.size > 0) {

        // Applica alla griglia le modifiche approvate
        updates
          .filter((u) => approvedIds.has(u.id))
          .forEach((u) => {
            newGrid[u.y][u.x] = u.newValue;
          });

        // Aggiorna la griglia del modello
        model.grid = newGrid;

        // Crea una sola nuova versione per tutte le modifiche approvate
        model.version = model.version + 1;

        // Salva il modello aggiornato
        await model.save({ transaction: t });
      }

      // Aggiorna lo stato di ogni richiesta
      for (const u of updates) {

        // Verifica se la richiesta è stata approvata
        const approved = approvedIds.has(u.id);

        // Imposta il nuovo stato
        u.status = approved ? 'ACCEPTED' : 'REJECTED';

        // Memorizza la data di risoluzione
        u.resolvedAt = new Date();

        // Se approvata, associa la versione del modello
        // altrimenti mantiene il valore null
        u.appliedVersion = approved ? model.version : null;

        // Salva la richiesta aggiornata
        await u.save({ transaction: t });
      }

      // Restituisce il risultato della revisione
      return {
        modelId,
        modelVersion: model.version,
        accepted: updates.filter((u) => u.status === 'ACCEPTED').length,
        rejected: updates.filter((u) => u.status === 'REJECTED').length,
        updates,
      };
    });
  }

  // Gestisce la revisione di una singola richiesta
  // Recupera il modello associato e utilizza il metodo review
  async reviewSingle(userId: number, updateId: number, approve: boolean) {

    // Cerca la richiesta tramite il suo ID
    const update = await updateRepository.findById(updateId);

    // Se la richiesta non esiste, genera un errore 404
    if (!update) {
      throw ErrorFactory.notFound(
        'Richiesta di aggiornamento non trovata'
      );
    }

    // Richiama review passando una sola decisione
    return this.review(
      userId,
      update.modelId,
      [{ updateId, approve }]
    );
  }

  // Recupera lo storico degli aggiornamenti accettati o rifiutati
  // con filtri opzionali sulla data e sullo stato
  async history(
    modelId: number,
    from?: Date,
    to?: Date,
    status?: 'ACCEPTED' | 'REJECTED'
  ) {

    // Verifica che il modello esista
    const model = await modelRepository.findById(modelId);

    // Se il modello non esiste, genera un errore 404
    if (!model) throw ErrorFactory.notFound('Modello non trovato');

    // Se viene specificato uno stato, filtra per quello stato
    // altrimenti recupera sia ACCEPTED sia REJECTED
    const statuses: UpdateStatus[] = status
      ? [status]
      : ['ACCEPTED', 'REJECTED'];

    // Recupera lo storico dal repository
    const rows = await updateRepository.findHistory(
      modelId,
      statuses,
      from,
      to
    );

    // Divide i risultati tra richieste accettate e rifiutate
    return {
      modelId,
      accepted: rows.filter((r) => r.status === 'ACCEPTED'),
      rejected: rows.filter((r) => r.status === 'REJECTED'),
    };
  }

  // Recupera tutte le richieste PENDING relative ai modelli
  // creati dall'utente autenticato
  async pendingForOwner(userId: number) {

    // Delega la ricerca al repository
    return updateRepository.findPendingForOwner(userId);
  }
}

// Crea ed esporta un'istanza del service
export const updateService = new UpdateService();