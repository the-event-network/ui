/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PLAY_STORE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
