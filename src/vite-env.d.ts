/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_FIELD_STAFF_ACCOUNT_TYPE_ID?: string;
  readonly VITE_API_ACCOUNTTYPEID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
