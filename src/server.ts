import app from './app';
import { config } from './config/config';
import { Database } from './config/database';
import './models'; // Carica i modelli Sequelize e le relative relazioni

// Funzione asincrona che avvia il server
async function start() {
  try {
    // Ottiene l'istanza unica di Sequelize tramite il pattern Singleton
    const sequelize = Database.getInstance();

    // Verifica che la connessione al database sia corretta
    await sequelize.authenticate();

    // Sincronizza i modelli con il database e crea le tabelle se non esistono
    await sequelize.sync();

    // Avvia il server Express sulla porta definita nella configurazione
    app.listen(config.port, () => console.log(`Server avviato sulla porta ${config.port}`));
  } catch (err) {
    // Gestisce gli errori che impediscono l'avvio dell'applicazione
    console.error('Impossibile avviare il server:', err);

    // Termina il processo con codice di errore
    process.exit(1);
  }
}

// Avvia l'applicazione
start();