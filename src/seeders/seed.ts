import { Database } from '../config/database';
import '../models';
import { User } from '../models';
import { userRepository } from '../repositories/UserRepository';
import { modelService } from '../services/ModelService';
import { updateService } from '../services/UpdateService';

/**
 * Script di seed: prepara il database e inserisce dati di prova.
 * Il comando "npm run seed" esegue il seed.
 * Con "--force" il database viene ricreato da zero.
 *
 * Utenti creati:
 * - 1 admin
 * - 2 utenti normali: Mario e Luigi
 * - 1 utente con credito 0
 *
 * Vengono creati 3 modelli con diverse richieste di aggiornamento
 * per simulare i principali casi dell'applicazione.
 */
async function seed() {

  // Recupera l'istanza Singleton di Sequelize
  const sequelize = Database.getInstance();

  // Importa i modelli per registrare le tabelle e le associazioni
  // prima della sincronizzazione con il database
  await import('../models');

  // Controlla se è stato passato il parametro "--force"
  const force = process.argv.includes('--force');

  // Sincronizza i modelli con il database
  // Con force = true le tabelle vengono eliminate e ricreate
  await sequelize.sync({ force });

  // Se il database contiene già utenti e non è stato usato "--force",
  // interrompe il seed per non cancellare i dati esistenti
  if (!force && (await User.count()) > 0) {
    console.log('Database già popolato: seed saltato (usa --force per ricrearlo).');
    await sequelize.close();
    return;
  }

  // Crea l'utente amministratore con 1000 token
  const admin = await userRepository.create({
    email: 'admin@example.com',
    role: 'admin',
    credit: 1000
  });

  // Crea Mario come utente normale con 500 token
  const mario = await userRepository.create({
    email: 'mario@example.com',
    role: 'user',
    credit: 500
  });

  // Crea Luigi come utente normale con 300 token
  const luigi = await userRepository.create({
    email: 'luigi@example.com',
    role: 'user',
    credit: 300
  });

  // Crea un utente normale senza credito
  await userRepository.create({
    email: 'esaurito@example.com',
    role: 'user',
    credit: 0
  });

  // ---- Modello 1: "Strada Centro" di Mario, griglia 5x5 ----
  const m1 = await modelService.createModel(mario.id, {
    name: 'Strada Centro',
    grid: [
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
    ],
  });

  // Il proprietario modifica direttamente la cella (2,1)
  // La modifica viene applicata e crea la versione successiva
  await updateService.requestUpdate(
    mario.id,
    m1.model.id,
    [{ x: 2, y: 1, value: 0 }]
  );

  // Luigi propone di modificare la cella (4,1)
  // La richiesta rimane PENDING in attesa dell'approvazione di Mario
  await updateService.requestUpdate(
    luigi.id,
    m1.model.id,
    [{ x: 4, y: 1, value: 1 }]
  );

  // ---- Modello 2: "Magazzino" di Luigi, griglia 6x4 con diagonali ----
  const m2 = await modelService.createModel(luigi.id, {
    name: 'Magazzino',
    grid: [
      [0, 0, 1, 0, 0, 0],
      [0, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 1, 0],
      [1, 1, 1, 0, 0, 0],
    ],

    // Permette di utilizzare movimenti diagonali
    diagonalAllowed: true,

    // Utilizza l'euristica Octile
    heuristic: 'Octile',
  });

  // Luigi modifica la cella (2,0)
  // La modifica viene applicata creando la versione successiva
  await updateService.requestUpdate(
    luigi.id,
    m2.model.id,
    [{ x: 2, y: 0, value: 0 }]
  );

  // Luigi modifica la cella (4,1)
  // Viene creata un'altra versione del modello
  await updateService.requestUpdate(
    luigi.id,
    m2.model.id,
    [{ x: 4, y: 1, value: 0 }]
  );

  // Mario propone una modifica al modello di Luigi
  // La richiesta viene successivamente rifiutata da Luigi
  const r = await updateService.requestUpdate(
    mario.id,
    m2.model.id,
    [{ x: 0, y: 3, value: 0 }]
  );

  // Luigi rifiuta la richiesta
  // La richiesta passa dallo stato PENDING allo stato REJECTED
  await updateService.review(
    luigi.id,
    m2.model.id,
    [{ updateId: r.updates[0].id, approve: false }]
  );

  // ---- Modello 3: "Parco" di Mario, griglia 4x4 ----
  const m3 = await modelService.createModel(mario.id, {
    name: 'Parco',
    grid: [
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],

    // Utilizza l'euristica Euclidean
    heuristic: 'Euclidean',
  });

  // Luigi propone una modifica al modello di Mario
  // La richiesta rimane inizialmente PENDING
  const r3 = await updateService.requestUpdate(
    luigi.id,
    m3.model.id,
    [{ x: 1, y: 1, value: 0 }]
  );

  // Mario approva la richiesta
  // La modifica viene applicata e viene creata la versione successiva
  await updateService.review(
    mario.id,
    m3.model.id,
    [{ updateId: r3.updates[0].id, approve: true }]
  );

  // Mostra un messaggio di conferma al termine del seed
  console.log(
    'Seed completato. Utenti:',
    admin.email,
    mario.email,
    luigi.email,
    'esaurito@example.com'
  );

  // Chiude la connessione al database
  await sequelize.close();
}

// Esegue il seed e gestisce eventuali errori
seed().catch((e) => {
  console.error('Errore nel seed:', e);
  process.exit(1);
});