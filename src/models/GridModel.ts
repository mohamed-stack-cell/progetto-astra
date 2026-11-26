import { DataTypes, Model, Optional } from 'sequelize';
import { Database } from '../config/database';

// Elenco delle euristiche disponibili per la ricerca del percorso
export type HeuristicName = 'Manhattan' | 'Euclidean' | 'Chebyshev' | 'Octile';

interface GridModelAttributes {
  // Identificativo univoco del modello
  id: number;

  // Nome del modello
  name: string;

  // Identificativo dell'utente proprietario del modello
  ownerId: number;

  // Griglia composta da 0 (cella libera) e 1 (ostacolo)
  grid: number[][]; // matrice di 0 (libero) e 1 (ostacolo)

  // Euristica utilizzata per la ricerca del percorso
  heuristic: HeuristicName;

  // Indica se è consentito muoversi in diagonale
  diagonalAllowed: boolean;

  // Indica se il nodo iniziale viene incluso nel percorso
  includeStartNode: boolean;

  // Indica se il nodo finale viene incluso nel percorso
  includeEndNode: boolean;

  // Peso utilizzato durante la ricerca
  weight: number;

  // Versione corrente della griglia
  version: number; // aumenta di 1 ogni volta che la griglia viene modificata
}

// Definisce gli attributi opzionali durante la creazione del modello
type GridModelCreation = Optional<
  GridModelAttributes,
  'id' | 'heuristic' | 'diagonalAllowed' | 'includeStartNode' | 'includeEndNode' | 'weight' | 'version'
>;

// Modello Sequelize che rappresenta la tabella "models"
// Ogni record rappresenta un modello di ricerca del percorso su una griglia
export class GridModel extends Model<GridModelAttributes, GridModelCreation> implements GridModelAttributes {

  // Identificativo del modello
  declare id: number;

  // Nome del modello
  declare name: string;

  // Identificativo del proprietario
  declare ownerId: number;

  // Matrice che rappresenta la griglia
  declare grid: number[][];

  // Euristica utilizzata per il calcolo del percorso
  declare heuristic: HeuristicName;

  // Indica se è possibile utilizzare movimenti diagonali
  declare diagonalAllowed: boolean;

  // Indica se il nodo iniziale deve essere incluso nel percorso
  declare includeStartNode: boolean;

  // Indica se il nodo finale deve essere incluso nel percorso
  declare includeEndNode: boolean;

  // Peso del modello
  declare weight: number;

  // Versione corrente della griglia
  declare version: number;
}

// Inizializza il modello Sequelize e definisce la struttura della tabella
GridModel.init(
  {
    // Chiave primaria generata automaticamente
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

    // Nome del modello, obbligatorio
    name: { type: DataTypes.STRING, allowNull: false },

    // Identificativo del proprietario, obbligatorio
    ownerId: { type: DataTypes.INTEGER, allowNull: false },

    // Griglia salvata come dato JSON
    grid: { type: DataTypes.JSON, allowNull: false },

    // Euristica utilizzata, con Manhattan come valore predefinito
    heuristic: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Manhattan' },

    // Movimento diagonale disabilitato per impostazione predefinita
    diagonalAllowed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },

    // Il nodo iniziale viene incluso per impostazione predefinita
    includeStartNode: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },

    // Il nodo finale viene incluso per impostazione predefinita
    includeEndNode: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },

    // Peso predefinito del modello
    weight: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 1 },

    // La versione iniziale della griglia è 1
    version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  },

  // Collega il modello all'istanza Sequelize e alla tabella "models"
  { sequelize: Database.getInstance(), tableName: 'models' }
);