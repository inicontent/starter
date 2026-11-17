// Tenant APIs use the database region directly. Platform identity and billing
// remain on the main control plane.
export function useApiBase(databaseSlug?: string): string {
  const config = useRuntimeConfig();
  return databaseSlug === "inicontent"
    ? (config.public?.mainApiBase || "https://api.inicontent.com/")
    : (config.public?.apiBase || "https://eu.api.inicontent.com/");
}
