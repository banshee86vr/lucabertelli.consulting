/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace NodeJS {
  interface ProcessEnv {
    /** Optional override for canonical URLs (default: https://lucabertelli.consulting) */
    PUBLIC_SITE_URL?: string;
    SECRET_EVENTS_API_PASSWORD: string;
    SECRET_EVENTS_API_URL: string;
    SECRET_EVENTS_API_USERNAME: string;
    SECRET_LOAD_EVENTS: string;
  }
}

type KVNamespace = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
};

type ENV = {
  lb_consulting: KVNamespace;
  SESSION: KVNamespace;
  /** Ed25519 private JWK, raw JSON or base64url of that JSON. Never commit it. */
  WEB_BOT_AUTH_PRIVATE_JWK?: string;
};

// use a default runtime configuration (advanced mode).
type Runtime = import("@astrojs/cloudflare").Runtime<ENV>;
declare namespace App {
  interface Locals extends Runtime {}
}

declare module "cloudflare:workers" {
  export const env: ENV;
}
