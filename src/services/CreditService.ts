import { Transaction } from 'sequelize';
import { ErrorFactory } from '../errors/AppError';
import { userRepository } from '../repositories/UserRepository';
import { round3 } from '../config/config';

/**
 * Service responsabile della gestione del credito (token) degli utenti.
 * Deve essere eseguito all'interno di una transazione per garantire il rollback
 * nel caso in cui si verifichi un errore dopo l'addebito.
 */
export class CreditService {

  // Addebita una quantità di token dal credito dell'utente
  async charge(userId: number, amount: number, t: Transaction): Promise<number> {

    // Recupera l'utente e blocca la riga del database
    // per evitare modifiche concorrenti sullo stesso credito
    const user = await userRepository.findById(userId, t, true);

    // Se l'utente non esiste, genera un errore 404
    if (!user) throw ErrorFactory.notFound('Utente non trovato');

    // Arrotonda il costo a tre cifre decimali
    const price = round3(amount);

    // Controlla che l'utente abbia credito sufficiente
    if (user.credit < price) {
      throw ErrorFactory.paymentRequired(
        `Credito insufficiente: servono ${price} token, ne hai ${user.credit}`
      );
    }

    // Sottrae il costo dal credito dell'utente
    // e mantiene il risultato con tre cifre decimali
    user.credit = round3(user.credit - price);

    // Salva il nuovo credito all'interno della transazione
    await user.save({ transaction: t });

    // Restituisce il credito residuo dell'utente
    return user.credit;
  }
}

// Crea ed esporta un'istanza del service
export const creditService = new CreditService();