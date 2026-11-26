import { Transaction } from 'sequelize';
import { User } from '../models';

/**
 * PATTERN REPOSITORY
 * Contiene tutte le operazioni di accesso alla tabella "users".
 * I Service non accedono direttamente a Sequelize:
 * in questo modo la logica di accesso ai dati rimane centralizzata nel Repository.
 */
export class UserRepository {

  // Cerca un utente tramite il suo ID
  async findById(id: number, t?: Transaction, lock = false): Promise<User | null> {

    // Se lock = true, utilizza SELECT ... FOR UPDATE
    // e blocca la riga fino alla fine della transazione.
    // Serve a evitare che due richieste contemporanee
    // utilizzino lo stesso credito.
    return User.findByPk(
      id,
      {
        transaction: t,
        lock: lock && t ? t.LOCK.UPDATE : undefined
      }
    );
  }

  // Cerca un utente tramite il suo indirizzo email
  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email } });
  }

  // Crea un nuovo utente nella tabella "users"
  async create(
    data: { email: string; role: 'user' | 'admin'; credit: number }
  ): Promise<User> {
    return User.create(data);
  }
}

// Crea ed esporta un'istanza del repository
export const userRepository = new UserRepository();