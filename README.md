# Pathfinding Backend

## 1. Project Objective

Pathfinding Backend is a REST API developed using Node.js, Express.js, TypeScript and PostgreSQL.

The goal of the project is to manage pathfinding models represented by grids. Authenticated users can create models, update grid cells and execute pathfinding operations using the A* algorithm.

The project also implements a token-based system. Users spend tokens when creating, updating or executing models. When a user modifies a model created by another user, the modification must be approved or rejected by the model owner.

---

## 2. Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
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


## 3. Database

The project uses *PostgreSQL* with *Sequelize ORM*.

The main entities are:

- User
- GridModel
- ModelVersion
- UpdateRequest

The database stores the users' token balances, pathfinding models, model versions and update requests.

---

## 4. Seed

The project provides a seed script to initialize the database with demo users and pathfinding models.

The seed also provides initial token balances and model versions required to test the main operations.

Run the seed with:

bash
npm run seed


---

## 5. UML Diagrams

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

## 6. Security

The project uses:

- JWT Authentication
- RS256
- Authentication Middleware
- Role Authorization Middleware
- Token/Credit Middleware
- Validation Middleware
- Global Error Handler

The JWT contains user metadata, while the token balance is stored in the database.

When a normal user has no remaining tokens, protected requests are rejected with 401 Unauthorized.

---

## 7. Design Patterns

The project uses several design patterns to separate responsibilities and make the system easier to extend.

### Strategy Pattern

Different pathfinding strategies are implemented through:

- IPathfindingStrategy
- Strategy2D
- Strategy3D
- StrategyFactory

This allows the pathfinding implementation to be selected according to the model dimensions.

## 8. Docker

The project can be executed using Docker Compose.

bash
docker compose up --build


Docker is used to run the backend together with the PostgreSQL database.

---

## 9. Testing

The project uses Jest for automated testing.

Tests cover important parts of the application, including authentication, credit checking, grid validation, update authorization and 3D pathfinding.

Run the tests with:

bash
npm test


---

## 10. Conclusion

This project provides a REST API for managing pathfinding models on grids.

It combines JWT authentication, PostgreSQL database management, token-based operations, model versioning and update approval.

The backend also provides A* pathfinding execution, validation, security middleware, automated tests, Docker support and Postman API testing.