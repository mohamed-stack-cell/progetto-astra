import { DataTypes, Model, Optional } from 'sequelize';
import { Database } from '../config/database';

// Definisce i ruoli possibili per un utente
export type Role = 'user' | 'admin';

interface UserAttributes {
  // Identificativo univoco dell'utente
  id: number;

  // Indirizzo email dell'utente
  email: string;

  // Ruolo dell'utente
  role: Role;

  // Token residui dell'utente
  credit: number;
}

// Definisce gli attributi che possono essere omessi durante la creazione
type UserCreation = Optional<UserAttributes, 'id'>;

// Modello Sequelize che rappresenta la tabella "users"
export class User extends Model<UserAttributes, UserCreation> implements UserAttributes {

  // Identificativo dell'utente
  declare id: number;

  // Email dell'utente
  declare email: string;

  // Ruolo dell'utente
  declare role: Role;

  // Credito residuo dell'utente
  declare credit: number;
}

// Inizializza il modello e definisce la struttura della tabella "users"
User.init(
  {
    // Chiave primaria generata automaticamente
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

    // Email obbligatoria e univoca
    email: { type: DataTypes.STRING, allowNull: false, unique: true },

    // Ruolo dell'utente, con "user" come valore predefinito
    role: { type: DataTypes.ENUM('user', 'admin'), allowNull: false, defaultValue: 'user' },

    // Credito memorizzato come DECIMAL con tre cifre decimali
    credit: {
      type: DataTypes.DECIMAL(12, 3),
      allowNull: false,
      defaultValue: 0,

      // Converte il valore DECIMAL restituito da PostgreSQL in un numero JavaScript
      get() {
        return Number(this.getDataValue('credit'));
      },
    },
  },

  // Collega il modello alla connessione Sequelize e alla tabella "users"
  { sequelize: Database.getInstance(), tableName: 'users' }
);