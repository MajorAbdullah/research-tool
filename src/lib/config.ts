/**
 * Zod-validated environment configuration — the single place `process.env` is read in this
 * codebase. Every other module imports typed config from here instead of touching
 * `process.env` directly, so there is exactly one source of truth for what variables exist,
 * what they default to, and what "invalid" means for each of them.
 *
 * Fails fast: `getConfig()` (called once, early, from `instrumentation.ts`) throws a single
 * `ConfigError` listing every missing/invalid variable by its .env name — never a half-booted
 * app that falls over later on first use. See CLAUDE.md's Non-Negotiables and .env.example for
 * the authoritative list of variables and what each one is for.
 */

import { z } from 'zod'

// ---------------------------------------------------------------------------
// .env hydration
// ---------------------------------------------------------------------------

// Next.js loads `.env`/`.env.local` itself for the app server, but the standalone `tsx` entry
// points (`pnpm db:migrate`, `pnpm seed:user`, `pnpm reembed`) do not go through Next at all.
// Node's built-in loader covers both cases identically and is a documented no-op merge (it never
// overwrites a variable already present in `process.env`, so real container env vars always win
// over anything a stray `.env` file might contain). Missing file / already-loaded is expected and
// silently ignored — this is best-effort hydration, not the validation step.
try {
  process.loadEnvFile()
} catch {
  // No .env file on disk (e.g. a production container that injects env vars directly) — fine.
}

// ---------------------------------------------------------------------------
// Small reusable field parsers
// ---------------------------------------------------------------------------

/** `"true" | "false"` (case-insensitive) -> boolean; unset -> `defaultValue`. */
function booleanFromEnv(defaultValue: boolean) {
  return z
    .string()
    .optional()
    .transform((raw) =>
      raw === undefined || raw === '' ? defaultValue : raw.trim().toLowerCase() === 'true',
    )
}

/** Comma-separated model-id list -> non-empty `string[]`, trimmed, empty entries dropped. */
function commaSeparatedList(fieldName: string) {
  return z
    .string()
    .min(1, `${fieldName} is required`)
    .transform((raw) =>
      raw
        .split(',')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0),
    )
    .refine((entries) => entries.length > 0, `${fieldName} must contain at least one value`)
}

// ---------------------------------------------------------------------------
// Schema — keys are exactly the .env variable names, so a validation error's `path` is
// directly the name a human needs to go fix in their `.env`. See .env.example for the
// authoritative description of every one of these.
// ---------------------------------------------------------------------------

const EnvSchema = z
  .object({
    // --- Server ---
    APP_NAME: z.string().min(1).default('Sieve'),
    APP_URL: z
      .string()
      .url('APP_URL must be a full URL, e.g. http://localhost:3060')
      .default('http://localhost:3060'),
    PORT: z.coerce.number().int().positive().default(3060),

    // --- Database ---
    SQLITE_PATH: z.string().min(1).default('./data/sieve.db'),

    // --- Auth ---
    AUTH_SECRET: z
      .string()
      .min(
        16,
        'AUTH_SECRET must be at least 16 characters — generate one with `openssl rand -base64 32`',
      ),
    SEED_USER_EMAIL: z.string().email('SEED_USER_EMAIL must be a valid email address'),
    SEED_USER_PASSWORD: z.string().min(1, 'SEED_USER_PASSWORD is required'),
    EXTENSION_TOKEN: z
      .string()
      .min(
        16,
        'EXTENSION_TOKEN must be at least 16 characters — generate one with `openssl rand -hex 32`',
      ),

    // --- GitHub extraction (optional — falls back toward metadata_only without it) ---
    // `.env.example` ships this as `GITHUB_PAT=` (present, blank) when unset — that must parse
    // the same as the variable being absent entirely, not fail the way a blank *required*
    // secret does below.
    GITHUB_PAT: z
      .string()
      .optional()
      .transform((value) => (value === undefined || value.trim() === '' ? undefined : value)),

    // --- LLM / OpenRouter ---
    OPENROUTER_API_KEY: z.string().min(1, 'OPENROUTER_API_KEY is required'),
    LLM_CHAIN_ENRICH: commaSeparatedList('LLM_CHAIN_ENRICH'),
    LLM_CHAIN_CHAT: commaSeparatedList('LLM_CHAIN_CHAT'),
    LLM_DAILY_CAP: z.coerce.number().int().positive().default(900),
    LLM_INTERACTIVE_RESERVE: z.coerce.number().int().nonnegative().default(100),

    // --- Embeddings ---
    EMBEDDING_PROVIDER: z.enum(['local', 'openrouter']).default('local'),
    // Both optional here and resolved per-provider in `resolveEmbeddingSettings` — `local` has
    // known constants, `openrouter` has neither and must state both explicitly. The refine below
    // enforces that.
    EMBEDDING_MODEL: z
      .string()
      .optional()
      .transform((v) => (v === undefined || v.trim() === '' ? undefined : v.trim())),
    EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().optional(),

    // --- Worker ---
    WORKER_ENABLED: booleanFromEnv(true),
  })
  .refine((env) => env.LLM_INTERACTIVE_RESERVE <= env.LLM_DAILY_CAP, {
    message: 'LLM_INTERACTIVE_RESERVE must not exceed LLM_DAILY_CAP',
    path: ['LLM_INTERACTIVE_RESERVE'],
  })
  // A hosted embedding model's dimension is not discoverable from its name and is not guaranteed
  // to be documented (ADR 0003). It also has to match the `chunk_vec` column width exactly, or
  // every insert fails. Refusing to boot without it is much better than guessing: a wrong guess
  // would not error, it would write vectors that silently never match anything.
  .refine(
    (env) => env.EMBEDDING_PROVIDER !== 'openrouter' || env.EMBEDDING_DIMENSIONS !== undefined,
    {
      message:
        'EMBEDDING_DIMENSIONS is required when EMBEDDING_PROVIDER=openrouter (there is no safe ' +
        'default for a hosted model). nvidia/nemotron-3.5-embed-1b:free is 2048 — verify against the ' +
        'model you configure, and remember it must equal the chunk_vec column width.',
      path: ['EMBEDDING_DIMENSIONS'],
    },
  )

type ParsedEnv = z.infer<typeof EnvSchema>

/** bge-small-en-v1.5's fixed, known output size — the reason ADR 0003 could hardcode it. */
export const LOCAL_EMBEDDING_MODEL = 'bge-small-en-v1.5'
export const LOCAL_EMBEDDING_DIMENSIONS = 384

/** Measured against the live endpoint, not read off a spec sheet: this model returns 2048 (its
 *  8b sibling returns 4096, so width is per-model). Used only as the default when EMBEDDING_MODEL is unset —
 *  EMBEDDING_DIMENSIONS is still required, because it must match the chunk_vec column width and
 *  that is not something to infer from a model name. */
export const DEFAULT_OPENROUTER_EMBEDDING_MODEL = 'nvidia/nemotron-3.5-embed-1b:free'

/**
 * The single place the embedding model and its dimension are decided, so `chunk_vec`'s column
 * width, the provider, the search path and `pnpm reembed` cannot drift apart. Every one of those
 * has to agree exactly — a mismatch doesn't throw, it writes vectors that never match anything.
 */
export function resolveEmbeddingSettings(
  env: Pick<ParsedEnv, 'EMBEDDING_PROVIDER' | 'EMBEDDING_MODEL' | 'EMBEDDING_DIMENSIONS'>,
): {
  embeddingModel: string
  embeddingDimensions: number
} {
  if (env.EMBEDDING_PROVIDER === 'openrouter') {
    if (env.EMBEDDING_DIMENSIONS === undefined) {
      // Unreachable via loadConfig (the schema refine catches it first); kept so direct callers
      // of this function can't bypass the requirement.
      throw new ConfigError('EMBEDDING_DIMENSIONS is required when EMBEDDING_PROVIDER=openrouter.')
    }
    return {
      embeddingModel: env.EMBEDDING_MODEL ?? DEFAULT_OPENROUTER_EMBEDDING_MODEL,
      embeddingDimensions: env.EMBEDDING_DIMENSIONS,
    }
  }
  return {
    embeddingModel: env.EMBEDDING_MODEL ?? LOCAL_EMBEDDING_MODEL,
    embeddingDimensions: env.EMBEDDING_DIMENSIONS ?? LOCAL_EMBEDDING_DIMENSIONS,
  }
}

/**
 * The typed, camelCased config every module imports. Field names intentionally diverge from
 * `ParsedEnv`'s (which mirror .env var names) so call sites read as app config, not env-var
 * archaeology — the renaming happens once, here, in `toAppConfig`.
 */
export interface AppConfig {
  appName: string
  appUrl: string
  port: number

  sqlitePath: string

  authSecret: string
  seedUserEmail: string
  seedUserPassword: string
  extensionToken: string

  githubPat: string | undefined

  openRouterApiKey: string
  llmChainEnrich: string[]
  llmChainChat: string[]
  llmDailyCap: number
  llmInteractiveReserve: number

  embeddingProvider: 'local' | 'openrouter'
  /** Resolved per-provider — see `resolveEmbeddingSettings`. Never guessed. */
  embeddingModel: string
  embeddingDimensions: number

  workerEnabled: boolean
}

function toAppConfig(env: ParsedEnv): AppConfig {
  return {
    appName: env.APP_NAME,
    appUrl: env.APP_URL,
    port: env.PORT,

    sqlitePath: env.SQLITE_PATH,

    authSecret: env.AUTH_SECRET,
    seedUserEmail: env.SEED_USER_EMAIL,
    seedUserPassword: env.SEED_USER_PASSWORD,
    extensionToken: env.EXTENSION_TOKEN,

    githubPat: env.GITHUB_PAT,

    openRouterApiKey: env.OPENROUTER_API_KEY,
    llmChainEnrich: env.LLM_CHAIN_ENRICH,
    llmChainChat: env.LLM_CHAIN_CHAT,
    llmDailyCap: env.LLM_DAILY_CAP,
    llmInteractiveReserve: env.LLM_INTERACTIVE_RESERVE,

    embeddingProvider: env.EMBEDDING_PROVIDER,
    ...resolveEmbeddingSettings(env),

    workerEnabled: env.WORKER_ENABLED,
  }
}

/** Thrown by `loadConfig`/`getConfig` when `.env` fails validation. Message lists every issue. */
export class ConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ConfigError'
  }
}

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join('.') : '(root)'
      return `  - ${path}: ${issue.message}`
    })
    .join('\n')
}

/**
 * Pure parse function — takes an explicit env object rather than always reaching for
 * `process.env`, so tests can exercise every valid/invalid combination without mutating real
 * process state or juggling module-cache resets. Production code should prefer `getConfig()`.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const result = EnvSchema.safeParse(env)
  if (!result.success) {
    throw new ConfigError(
      `Invalid environment configuration — see .env.example for the full variable list:\n${formatIssues(result.error)}`,
    )
  }
  return toAppConfig(result.data)
}

let cached: AppConfig | undefined

/**
 * The app-wide singleton. Cached after the first successful parse so repeated calls (every
 * route handler, the worker loop, etc.) don't re-validate `process.env` on every access.
 * Call this early (see `instrumentation.ts`) so a bad `.env` fails the process at boot, not on
 * the first request that happens to touch config.
 */
export function getConfig(): AppConfig {
  if (!cached) {
    cached = loadConfig()
  }
  return cached
}
