
// Importa la classe Sequelize dalla libreria Sequelize.
// Sequelize è un ORM che permette di comunicare con il database usando TypeScript/JavaScript.
import { Sequelize } from 'sequelize';

// Importa l'oggetto config che contiene le configurazioni del database.
import { config } from './config';

/**
 * PATTERN SINGLETON
 * La classe Database utilizza il pattern Singleton.
 * L'obiettivo è avere una sola istanza di Sequelize nell'intera applicazione.
 * La prima volta viene creata l'istanza, mentre le volte successive
 * viene restituita sempre la stessa istanza.
 */
export class Database {

  // Memorizza l'unica istanza di Sequelize.
  // "static" significa che appartiene alla classe e non a un oggetto specifico.
  // "private" significa che può essere utilizzata solo all'interno della classe.
  private static instance: Sequelize;

  // Il costruttore è privato.
  // Questo impedisce di creare direttamente un oggetto con "new Database()".
  private constructor() {}

  // Metodo statico pubblico utilizzato per ottenere l'istanza di Sequelize.
  public static getInstance(): Sequelize {

    // Controlla se l'istanza non è ancora stata creata.
    if (!Database.instance) {

      // Crea una nuova istanza di Sequelize utilizzando i dati del database.
      // I valori vengono presi dall'oggetto config.
      Database.instance = new Sequelize(

        // Nome del database PostgreSQL.
        config.db.name,

        // Nome dell'utente PostgreSQL.
        config.db.user,

        // Password dell'utente PostgreSQL.
        config.db.password,

        {
          // Indirizzo del server PostgreSQL.
          host: config.db.host,

          // Porta utilizzata dal database PostgreSQL.
          port: config.db.port,

          // Specifica che il database utilizzato è PostgreSQL.
          dialect: 'postgres',

          // Disabilita i log SQL di Sequelize nel terminale.
          logging: false,
        }
      );
    }

    // Restituisce l'istanza di Sequelize.
    // Se era già stata creata, viene restituita la stessa istanza.
    return Database.instance;
  }
}