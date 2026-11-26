import { Database } from '../config/database';
import { COST_PER_CELL_MODEL, round3 } from '../config/config';
import { ErrorFactory } from '../errors/AppError';
import { modelRepository } from '../repositories/ModelRepository';
import { updateRepository } from '../repositories/UpdateRepository';
import { creditService } from './CreditService';
import { runAStar, Point } from '../utils/pathfinder';
import { HeuristicName } from '../models/GridModel';

// DTO utilizzato per rappresentare i dati necessari alla creazione di un modello
export interface CreateModelDto {
  name: string;
  grid: number[][];
  heuristic?: HeuristicName;
  diagonalAllowed?: boolean;
  includeStartNode?: boolean;
  includeEndNode?: boolean;
  weight?: number;
}

// Calcola il numero totale di celle della griglia
// Numero di celle = righe × colonne
export const countCells = (grid: number[][]): number => grid.length * grid[0].length;

// Service che contiene la logica applicativa relativa ai modelli
export class ModelService {

  // Crea un nuovo modello e addebita 0.025 token per ogni cella
  async createModel(userId: number, dto: CreateModelDto) {

    // Calcola il costo totale in base al numero di celle della griglia
    const cost = round3(COST_PER_CELL_MODEL * countCells(dto.grid));

    // Recupera l'istanza della connessione al database
    const sequelize = Database.getInstance();

    // Esegue l'operazione all'interno di una transazione
    return sequelize.transaction(async (t) => {

      // Addebita il costo all'utente
      // Se il credito non è sufficiente viene generato un errore 402
      const remaining = await creditService.charge(userId, cost, t);

      // Crea il modello associandolo all'utente proprietario
      const model = await modelRepository.create(
        { ...dto, ownerId: userId },
        t
      );

      // Restituisce il modello creato, il costo e il credito residuo
      return {
        model,
        charged: cost,
        remainingCredit: remaining
      };
    });
  }

  // Restituisce lo stato di un modello e il numero di richieste PENDING
  async getStatus(modelId: number) {

    // Cerca il modello tramite il suo ID
    const model = await modelRepository.findById(modelId);

    // Se il modello non esiste, genera un errore 404
    if (!model) throw ErrorFactory.notFound('Modello non trovato');

    // Conta le richieste ancora in stato PENDING
    const pending = await updateRepository.countPending(modelId);

    // Restituisce le informazioni sullo stato del modello
    return {
      modelId: model.id,
      name: model.name,
      version: model.version,
      hasPendingRequests: pending > 0,
      pendingRequests: pending,
    };
  }

  // Esegue l'algoritmo A* dal punto di partenza al punto di arrivo
  // Il costo dell'esecuzione è uguale al costo della creazione del modello
  async execute(userId: number, modelId: number, start: Point, goal: Point) {

    // Recupera il modello dal database
    const model = await modelRepository.findById(modelId);

    // Se il modello non esiste, genera un errore 404
    if (!model) throw ErrorFactory.notFound('Modello non trovato');

    // Recupera il numero di righe e colonne della griglia
    const rows = model.grid.length;
    const cols = model.grid[0].length;

    // Controlla che start e goal siano all'interno della griglia
    for (const [nome, p] of [['start', start], ['goal', goal]] as const) {

      // Verifica che le coordinate non superino i limiti della griglia
      if (p.x >= cols || p.y >= rows) {
        throw ErrorFactory.badRequest(
          `${nome} fuori dalla griglia (${cols} colonne x ${rows} righe)`
        );
      }

      // Verifica che start e goal non coincidano con un ostacolo
      if (model.grid[p.y][p.x] === 1) {
        throw ErrorFactory.badRequest(
          `${nome} coincide con un ostacolo`
        );
      }
    }

    // Calcola il costo dell'esecuzione in base al numero di celle
    const cost = round3(COST_PER_CELL_MODEL * rows * cols);

    // Recupera la connessione al database
    const sequelize = Database.getInstance();

    // Addebita il costo all'utente tramite una transazione
    const remaining = await sequelize.transaction(
      (t) => creditService.charge(userId, cost, t)
    );

    // Esegue l'algoritmo A* utilizzando la configurazione del modello
    const result = runAStar(
      model.grid,
      {
        heuristic: model.heuristic,
        diagonalAllowed: model.diagonalAllowed,
        includeStartNode: model.includeStartNode,
        includeEndNode: model.includeEndNode,
        weight: model.weight,
      },
      start,
      goal
    );

    // Restituisce il risultato dell'esecuzione e le informazioni sul credito
    return {
      modelId: model.id,
      version: model.version,
      start,
      goal,
      found: result.found,
      path: result.path,
      pathCost: result.cost,
      executionTimeMs: result.executionTimeMs,
      tokensCharged: cost,
      remainingCredit: remaining,
    };
  }
}

// Crea ed esporta un'istanza del service
export const modelService = new ModelService();