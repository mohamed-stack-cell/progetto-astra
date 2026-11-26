import { DataTypes, Model, Optional } from 'sequelize';
import { Database } from '../config/database';

// Stati possibili di una richiesta di aggiornamento
export type UpdateStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

interface GridUpdateAttributes {
  // Identificativo univoco dell'aggiornamento
  id: number;

  // Identificativo del modello da modificare
  modelId: number;

  // Identificativo dell'utente che ha richiesto la modifica
  requesterId: number;

  // Coordinata della colonna della cella
  x: number; // colonna

  // Coordinata della riga della cella
  y: number; // riga

  // Nuovo valore della cella
  newValue: number; // 0 oppure 1

  // Stato della richiesta
  status: UpdateStatus;

  // Costo della modifica
  cost: number; // token pagati per questa cella

  // Versione del modello in cui è stata applicata la modifica
  appliedVersion: number | null;

  // Data in cui la richiesta è stata accettata o rifiutata
  resolvedAt: Date | null;

  // Data di creazione della richiesta
  createdAt?: Date;
}

// Definisce gli attributi opzionali durante la creazione
type GridUpdateCreation = Optional<GridUpdateAttributes, 'id' | 'appliedVersion' | 'resolvedAt'>;

// Modello Sequelize che rappresenta la tabella "grid_updates"
// Ogni record rappresenta una richiesta di modifica di una singola cella
export class GridUpdate extends Model<GridUpdateAttributes, GridUpdateCreation> implements GridUpdateAttributes {

  // Identificativo dell'aggiornamento
  declare id: number;

  // Identificativo del modello interessato
  declare modelId: number;

  // Identificativo dell'utente richiedente
  declare requesterId: number;

  // Coordinata della colonna
  declare x: number;

  // Coordinata della riga
  declare y: number;

  // Nuovo valore della cella
  declare newValue: number;

  // Stato attuale della richiesta
  declare status: UpdateStatus;

  // Costo della modifica
  declare cost: number;

  // Versione del modello in cui è stata applicata la modifica
  declare appliedVersion: number | null;

  // Data di risoluzione della richiesta
  declare resolvedAt: Date | null;

  // Data di creazione della richiesta
  declare createdAt: Date;
}

// Inizializza il modello Sequelize e definisce la struttura della tabella
GridUpdate.init(
  {
    // Chiave primaria generata automaticamente
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

    // Identificativo del modello, obbligatorio
    modelId: { type: DataTypes.INTEGER, allowNull: false },

    // Identificativo dell'utente che ha effettuato la richiesta
    requesterId: { type: DataTypes.INTEGER, allowNull: false },

    // Coordinata x della cella
    x: { type: DataTypes.INTEGER, allowNull: false },

    // Coordinata y della cella
    y: { type: DataTypes.INTEGER, allowNull: false },

    // Nuovo valore assegnato alla cella
    newValue: { type: DataTypes.INTEGER, allowNull: false },

    // Stato della richiesta con valore predefinito PENDING
    status: { type: DataTypes.ENUM('PENDING', 'ACCEPTED', 'REJECTED'), allowNull: false, defaultValue: 'PENDING' },

    // Costo della modifica memorizzato con tre cifre decimali
    cost: {
      type: DataTypes.DECIMAL(12, 3),
      allowNull: false,

      // Converte il valore DECIMAL del database in un numero JavaScript
      get() {
        return Number(this.getDataValue('cost'));
      },
    },

    // Versione del modello creata dall'applicazione dell'aggiornamento
    appliedVersion: { type: DataTypes.INTEGER, allowNull: true },

    // Data in cui la richiesta è stata risolta
    resolvedAt: { type: DataTypes.DATE, allowNull: true },
  },

  // Collega il modello alla connessione Sequelize e alla tabella "grid_updates"
  { sequelize: Database.getInstance(), tableName: 'grid_updates' }
);