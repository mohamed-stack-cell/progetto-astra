import { User } from './User';
import { GridModel } from './GridModel';
import { GridUpdate } from './GridUpdate';

// Relazione: un utente può possedere più modelli
User.hasMany(GridModel, { foreignKey: 'ownerId', as: 'models' });

// Relazione inversa: ogni modello appartiene a un utente proprietario
GridModel.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Relazione: un modello può avere più richieste di aggiornamento
GridModel.hasMany(GridUpdate, { foreignKey: 'modelId', as: 'updates' });

// Relazione inversa: ogni aggiornamento appartiene a un modello
GridUpdate.belongsTo(GridModel, { foreignKey: 'modelId', as: 'model' });

// Relazione: un utente può effettuare più richieste di aggiornamento
User.hasMany(GridUpdate, { foreignKey: 'requesterId', as: 'requests' });

// Relazione inversa: ogni aggiornamento appartiene all'utente che lo ha richiesto
GridUpdate.belongsTo(User, { foreignKey: 'requesterId', as: 'requester' });

// Esporta i modelli per poterli utilizzare in altre parti dell'applicazione
export { User, GridModel, GridUpdate };