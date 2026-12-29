/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTACT_ENDPOINT?: string;
  readonly VITE_PROFILE_IMAGE_SRC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
