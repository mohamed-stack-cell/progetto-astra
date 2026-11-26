// Eseguito da Jest prima dei test: genera una coppia di chiavi RSA di prova
// in modo che i test non dipendano dal file .env
import { generateKeyPairSync } from 'crypto';

// Genera una coppia di chiavi RSA:
// - privateKey viene utilizzata per firmare i token JWT
// - publicKey viene utilizzata per verificare i token JWT
const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  // Specifica la dimensione della chiave RSA
  modulusLength: 2048,

  // Specifica il formato della chiave pubblica
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem',
  },

  // Specifica il formato della chiave privata
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem',
  },
});

// Inserisce la chiave privata nelle variabili d'ambiente utilizzate dai test
process.env.JWT_PRIVATE_KEY = privateKey;

// Inserisce la chiave pubblica nelle variabili d'ambiente utilizzate dai test
process.env.JWT_PUBLIC_KEY = publicKey;