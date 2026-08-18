import { http } from "./http";

export type Gate = { id: number; code: string; terminal: string; is_available: boolean };
type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] };

export async function listGatesApi(): Promise<Gate[]> {
  const { data } = await http.get<Paginated<Gate>>("/api/gates/");
  return data.results;
}