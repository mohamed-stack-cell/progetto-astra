import { ErrorFactory } from '../errors/AppError';
import { userRepository } from '../repositories/UserRepository';
import { round3 } from '../config/config';

// Service che contiene la logica applicativa relativa alle operazioni dell'amministratore
export class AdminService {

  // Imposta il nuovo credito di un utente cercato tramite email
  async recharge(email: string, credit: number) {

    // Cerca l'utente nel database tramite il suo indirizzo email
    const user = await userRepository.findByEmail(email);

    // Se l'utente non esiste, genera un errore 404
    if (!user) throw ErrorFactory.notFound('Utente non trovato');

    // Arrotonda il credito a tre cifre decimali e lo assegna all'utente
    user.credit = round3(credit);

    // Salva il nuovo credito nel database
    await user.save();

    // Restituisce email e credito aggiornato
    return { email: user.email, credit: user.credit };
  }
}

// Crea ed esporta un'istanza del service
export const adminService = new AdminService();