
// Importa la libreria dotenv, che serve per leggere le variabili definite nel file .env.
import dotenv from 'dotenv';

// Carica le variabili presenti nel file .env dentro process.env.
// quiet: true evita di mostrare messaggi se il file .env non viene trovato.
dotenv.config({ quiet: true });

// Definisce una funzione che riceve una stringa opzionale.
// Serve a trasformare i caratteri "\n" scritti come testo in veri caratteri di nuova riga.
const fixKey = (k?: string) => (k ? k.replace(/\\n/g, '\n') : '');

// Esporta l'oggetto config, che contiene tutte le configurazioni dell'applicazione.
export const config = {

  // Legge la porta dal file .env.
  // Se PORT non è definita, usa la porta 3000 come valore predefinito.
  port: Number(process.env.PORT || 3000),

  // Contiene tutte le informazioni necessarie per collegarsi al database PostgreSQL.
  db: {

    // Indirizzo del server PostgreSQL.
    // Se DB_HOST non è definito, usa localhost.
    host: process.env.DB_HOST || 'localhost',

    // Porta utilizzata da PostgreSQL.
    // Se DB_PORT non è definita, usa 5432.
    port: Number(process.env.DB_PORT || 5432),

    // Nome del database.
    // Se DB_NAME non è definito, usa astar_db.
    name: process.env.DB_NAME || 'astar_db',

    // Nome dell'utente PostgreSQL.
    // Se DB_USER non è definito, usa astar_user.
    user: process.env.DB_USER || 'astar_user',

    // Password dell'utente PostgreSQL.
    // Se DB_PASSWORD non è definita, usa astar_pass.
    password: process.env.DB_PASSWORD || 'astar_pass',
  },

  // Contiene le chiavi utilizzate per l'autenticazione JWT.
  jwt: {

    // Legge la chiave privata dal file .env.
    // fixKey() converte gli eventuali "\n" in veri ritorni a capo.
    privateKey: fixKey(process.env.JWT_PRIVATE_KEY),

    // Legge la chiave pubblica dal file .env.
    // Anche qui fixKey() converte "\n" in veri ritorni a capo.
    publicKey: fixKey(process.env.JWT_PUBLIC_KEY),
  },
};

// Definisce il costo necessario per creare ed eseguire un modello.
// Il costo è calcolato per ogni cella della griglia.
export const COST_PER_CELL_MODEL = 0.025;

// Definisce il costo necessario per una richiesta di aggiornamento.
// Anche questo costo è calcolato per ogni cella.
export const COST_PER_CELL_UPDATE = 0.35;

// Definisce la dimensione massima consentita per un lato della griglia.
// Una griglia non può avere un lato superiore a 100 celle.
export const MAX_GRID_SIDE = 100;

// Definisce una funzione che arrotonda un numero a tre cifre decimali.
// Serve a evitare problemi di precisione tipici dei numeri floating-point.
export const round3 = (n: number): number =>
  Math.round(n * 1000) / 1000;