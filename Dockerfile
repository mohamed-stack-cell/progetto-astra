# --- fase di build: compila il TypeScript in JavaScript ---
# Prima fase: costruzione dell'applicazione
# Utilizza Node.js 22 con Alpine, una distribuzione Linux leggera
FROM node:22-alpine AS build

# Imposta la directory di lavoro del container
WORKDIR /app

# Copia i file di configurazione delle dipendenze
COPY package*.json ./

# Installa tutte le dipendenze necessarie per la compilazione
RUN npm ci

# Copia la configurazione TypeScript
COPY tsconfig.json ./

# Copia il codice sorgente dell'applicazione
COPY src ./src

# Copia gli script del progetto
COPY scripts ./scripts

# Compila il codice TypeScript in JavaScript
RUN npx tsc


# --- Fase finale: crea un'immagine più leggera
# contenente solo le dipendenze necessarie in produzione ---
FROM node:22-alpine

# Imposta la directory di lavoro del container
WORKDIR /app

# Imposta l'ambiente di esecuzione in modalità produzione
ENV NODE_ENV=production

# Copia i file necessari per installare le dipendenze
COPY package*.json ./

# Installa solamente le dipendenze di produzione,
# escludendo quelle utilizzate esclusivamente durante lo sviluppo
RUN npm ci --omit=dev

# Copia nella fase finale il codice JavaScript compilato
# prodotto durante la fase di build
COPY --from=build /app/dist ./dist

# Documenta che l'applicazione utilizza la porta 3000
EXPOSE 3000

# Prima esegue il seed del database.
# Se il database è già popolato, il seed viene saltato.
# Successivamente avvia il server Express.
CMD ["sh", "-c", "node dist/src/seeders/seed.js && node dist/src/server.js"]