// Works under Astro/Vite (import.meta.env incl. .env file) and plain Node (scripts).
export function env(name: string): string {
  const meta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return (meta?.[name] ?? process.env[name] ?? '').toString().trim();
}
