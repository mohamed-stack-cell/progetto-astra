import express from 'express';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

// Crea l'applicazione Express
const app = express();

// Middleware che permette di leggere i dati JSON presenti nel body delle richieste
app.use(express.json());

// Collega tutte le rotte dell'applicazione
app.use('/', routes);

// Gestisce le richieste verso rotte che non esistono
app.use(notFoundHandler);

// Middleware finale per la gestione centralizzata degli errori
// Deve essere sempre registrato per ultimo
app.use(errorHandler);

export default app;