import { http } from "./http";

export type Flight = {
  id: number; gate: number; gate_code?: string;
  flight_number: string; destination: string;
  status: "SCHEDULED" | "BOARDING" | "DEPARTED" | "DELAYED" | "CANCELLED";
  departure_time: string;
};
type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] };

export async function listFlightsApi(): Promise<Flight[]> {
  const { data } = await http.get<Paginated<Flight>>("/api/flights/");
  return data.results;
}

export async function createFlightApi(payload: Omit<Flight, "id" | "gate_code">): Promise<Flight> {
  const { data } = await http.post<Flight>("/api/flights/", payload);
  return data;
}