const encryptionKey = process.env.ENCRYPTION_KEY;

if (!encryptionKey) {
  throw "Encryption key is missing. You need to provide ENCRYPTION_KEY to the environment.";
}

export const config = {
  PORT: process.env.PORT || 3000,
  WEB_PORT: process.env.WEB_PORT || 443,
  ENCRYPTION_KEY: encryptionKey,
};
