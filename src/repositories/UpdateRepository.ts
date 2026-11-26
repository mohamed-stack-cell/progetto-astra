import { Op, Transaction, WhereOptions } from 'sequelize';
import { GridModel, GridUpdate } from '../models';
import { UpdateStatus } from '../models/GridUpdate';

// Repository responsabile dell'accesso ai dati della tabella "grid_updates"
export class UpdateRepository {

  // Crea più richieste di aggiornamento in un'unica operazione
  async bulkCreate(rows: any[], t?: Transaction): Promise<GridUpdate[]> {
    return GridUpdate.bulkCreate(rows, { transaction: t });
  }

  // Cerca una richiesta di aggiornamento tramite il suo ID
  async findById(id: number): Promise<GridUpdate | null> {
    return GridUpdate.findByPk(id);
  }

  // Cerca le richieste specificate dagli ID appartenenti a un determinato modello
  async findByIdsOfModel(ids: number[], modelId: number, t?: Transaction): Promise<GridUpdate[]> {
    return GridUpdate.findAll({
      where: {
        id: { [Op.in]: ids },
        modelId
      },
      transaction: t
    });
  }

  // Conta il numero di richieste ancora in stato PENDING per un modello
  async countPending(modelId: number): Promise<number> {
    return GridUpdate.count({
      where: {
        modelId,
        status: 'PENDING'
      }
    });
  }

  // Recupera lo storico di un modello con filtri opzionali su data e stato
  async findHistory(
    modelId: number,
    statuses: UpdateStatus[],
    from?: Date,
    to?: Date
  ): Promise<GridUpdate[]> {

    // Costruisce le condizioni di ricerca iniziali
    const where: WhereOptions = {
      modelId,
      status: { [Op.in]: statuses }
    };

    // Filtra le richieste comprese tra due date
    if (from && to) {
      (where as any).createdAt = { [Op.between]: [from, to] };

    // Filtra le richieste dalla data "from" in poi
    } else if (from) {
      (where as any).createdAt = { [Op.gte]: from };

    // Filtra le richieste fino alla data "to"
    } else if (to) {
      (where as any).createdAt = { [Op.lte]: to };
    }

    // Restituisce i risultati ordinati per data di creazione e ID
    return GridUpdate.findAll({
      where,
      order: [['createdAt', 'ASC'], ['id', 'ASC']]
    });
  }

  // Recupera le richieste PENDING relative ai modelli appartenenti a un determinato proprietario
  async findPendingForOwner(ownerId: number): Promise<GridUpdate[]> {
    return GridUpdate.findAll({
      // Considera solo le richieste ancora in stato PENDING
      where: { status: 'PENDING' },

      // Effettua una JOIN con la tabella "models"
      // e seleziona solo i modelli appartenenti all'owner specificato
      include: [
        {
          model: GridModel,
          as: 'model',
          where: { ownerId },
          attributes: ['id', 'name']
        }
      ],

      // Ordina le richieste in ordine crescente di ID
      order: [['id', 'ASC']],
    });
  }
}

// Crea ed esporta un'istanza del repository
export const updateRepository = new UpdateRepository();