import { Transaction } from 'sequelize';
import { GridModel } from '../models';

// Repository responsabile dell'accesso ai dati della tabella "models"
export class ModelRepository {

  // Crea un nuovo modello nel database
  async create(data: any, t?: Transaction): Promise<GridModel> {
    return GridModel.create(data, { transaction: t });
  }

  // Cerca un modello tramite il suo identificativo
  // "t" permette di eseguire la ricerca all'interno di una transazione
  // "lock = true" blocca la riga per evitare modifiche concorrenti
  async findById(id: number, t?: Transaction, lock = false): Promise<GridModel | null> {
    return GridModel.findByPk(
      id,
      {
        transaction: t,
        lock: lock && t ? t.LOCK.UPDATE : undefined
      }
    );
  }
}

// Crea ed esporta un'istanza del repository
export const modelRepository = new ModelRepository();