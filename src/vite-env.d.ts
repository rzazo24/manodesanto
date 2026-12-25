/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Semilla secreta de los casos. Vive en .env.local y en Vercel, nunca en el repo. */
  readonly VITE_SEMILLA?: string;
}
