# Pathfinding Backend

## 1. Project Objective

Pathfinding Backend is a REST API developed using Node.js, Express.js, TypeScript.

The goal of the project is to manage pathfinding models represented by grids. Authenticated users can create models, update grid cells and execute pathfinding operations using the A* algorithm.

The project also implements a token-based system. Users spend tokens when creating, updating or executing models. When a user modifies a model created by another user, the modification must be approved or rejected by the model owner.

---

## 2. Technologies Used

- Node.js
- Express.js
- TypeScript
- Sequelize ORM
- JWT Authentication
- RS256
- A* Pathfinding
- Jest
- Docker / Docker Compose
- Postman / Newman


### Model Updates

Users can modify the cells of a model by changing values between 0 and 1.

If the user is the owner of the model:

- The update is applied directly
- The update is recorded as accepted
- A new model version is created

If the user is not the owner:

- An update request is created with PENDING status
- The model is not modified immediately
- The model owner can approve or reject the request

### Update Management

- View update requests
- Filter updates by date and status
- Approve update requests
- Reject update requests
- Bulk approve or reject requests
- View the update history of models



## 3. Seed

The project provides a seed script to initialize the database with demo users and pathfinding models.

The seed also provides initial token balances and model versions required to test the main operations.

Run the seed with:

bash
npm run seed


---

## 4. UML Diagrams

### Use Case Diagram

![Use Case Diagram](src/docs/use%20case.jpeg)
This diagram shows the main interactions between the User and Admin actors and the Pathfinding Backend system.

Users can create, view, update and execute pathfinding models. They can also manage update requests and view the update history.

The Admin can additionally recharge user token balances.

### Sequence Diagram - Model Creation

![Model Creation](src/docs/create%20model.jpeg)

This diagram shows the sequence of operations for creating a new pathfinding model, including JWT authentication, grid validation, token calculation and database operations.

### Sequence Diagram - Update and Approval

![Update Approval](src\docs\update%20model.jpeg)

This diagram shows the update process. The model owner can apply an update directly, while an update from another user creates a pending request that must be approved or rejected by the owner.

### Sequence Diagram - Model Execution

![Model Execution](src\docs\execute%20model.jpeg)

This diagram shows how the system executes the A* algorithm using a selected model, start coordinates and goal coordinates. The result contains the calculated path, path cost and execution time.

---

## 5. Security

The project uses:

- Authentication Middleware (verifica JWT RS256 e controllo del credito)
- Role Authorization Middleware (`isAdmin`)
The JWT contains user metadata, while the token balance is stored in the database.

When a normal user has no remaining tokens, protected requests are rejected with 401 Unauthorized.

---
## 6. Middleware e gestione degli errori

L'applicazione usa i middleware di Express per tre scopi, nell'ordine in cui vengono eseguiti:

1. **Autenticazione e autorizzazione**: `authenticate` verifica il JWT (RS256) con la chiave pubblica e blocca con 401 le richieste senza token valido o con credito esaurito; `isAdmin` restituisce 403 se l'utente non ha il ruolo admin.
2. **Validazione**: i middleware `validate*` controllano parametri e body (griglia, coordinate, valori 0/1, id numerici) prima che la richiesta arrivi al controller.
3. **Gestione degli errori**: `notFoundHandler` genera un 404 per le rotte inesistenti, ed `errorHandler`, registrato per ultimo in `app.ts`, intercetta tutti gli errori.

**Come funziona il flusso degli errori.** I service non costruiscono risposte HTTP: sollevano un'eccezione tramite `ErrorFactory` (es. `throw ErrorFactory.paymentRequired(...)`). L'errore risale fino all'`errorHandler`, che lo trasforma in una risposta JSON uniforme `{ "error": "..." }` con il codice di stato corretto. Gli errori imprevisti producono un 500 senza esporre i dettagli interni, e un JSON malformato nel body produce un 400.

## 7. Design Patterns

The project uses several design patterns to separate responsibilities and make the system easier to extend.

### Design pattern usati 

### Design pattern usati e motivazione

- **Singleton** (`config/database.ts`): il progetto esegue molte operazioni che modificano il credito dentro transazioni; avere un'unica istanza Sequelize, e quindi un unico pool di connessioni, evita di aprire connessioni multiple e garantisce che tutti i service lavorino sullo stesso database.
- **Factory** (`errors/AppError.ts`, `ErrorFactory`): gli errori HTTP (400, 401, 402, 403, 404, 500) vengono creati in un solo punto. In questo modo i service sollevano eccezioni significative senza conoscere i codici di stato, e cambiare un messaggio o un codice richiede una sola modifica.
- **Repository** (`src/repositories`): le query a ogni tabella sono raccolte in una classe dedicata. La logica di business (costi, permessi, approvazioni) resta nei service e non è mescolata con le query, e il codice risulta più leggibile e testabile.
- **Chain of Responsibility** (middleware Express): la traccia richiede l'uso dei middleware. Ogni richiesta attraversa una catena in cui ogni anello ha una sola responsabilità (`authenticate` → `isAdmin` → `validate` → controller → `errorHandler`) e può interromperla con un errore. Così autenticazione, autorizzazione e validazione non sono ripetute in ogni controller.
- **Layered architecture** (routes → controllers → services → repositories → models): separa gestione HTTP, logica di business e persistenza, in modo che ogni strato possa essere modificato senza toccare gli altri.

The A* configuration is chosen per model at creation time, stored with the model, and applied on every execution.

## 8. Docker

The project can be executed using Docker Compose.

bash
docker compose up --build


Docker is used to run the backend 

---

## 9. Testing

The project uses Jest for automated testing.


`npm test` esegue tanti test: autenticazione JWT (401 senza token, con chiave sbagliata o con credito esaurito; 403 per un non admin), algoritmo A* (percorso minimo, percorso inesistente, costo diagonale) e validazione di griglia e richieste di aggiornamento

### Test con Postman / Newman

La collection è in `postman/collection.json` (37 richieste con test) e le variabili in `postman/environment.json` (URL e JWT degli utenti di demo). Su un database appena creato:

```bash
docker compose down -v && docker compose up --build -d
npx newman run postman/collection.json -e postman/environment.json
```

In Postman: *Import* di entrambi i file, selezionare l'environment e lanciare *Run collection*.

---

## 10. Conclusion

This project provides a REST API for managing pathfinding models on grids.

It combines JWT authentication, token-based operations, model versioning and update approval.

The backend also provides A* pathfinding execution, validation, security middleware, automated tests, Docker support and Postman API testing.
