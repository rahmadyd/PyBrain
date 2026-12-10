interface EnvHost {
  process?: { env?: Record<string, string | undefined> }
}

export function readEnv(name: string): string | undefined {
  const env = (globalThis as EnvHost).process?.env
  const value = env?.[name]
  return value && value.length > 0 ? value : undefined
}
