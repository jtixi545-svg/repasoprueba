import { useEffect, useState } from "react";
import {
  Container, Paper, Typography, Table, TableHead, TableRow, TableCell,
  TableBody, Chip, Stack, TextField, Button, MenuItem, Select, InputLabel,
  FormControl, Alert, CircularProgress,
} from "@mui/material";
import { type Gate, listGatesApi } from "../api/gates.api";
import { type Flight, listFlightsApi, createFlightApi } from "../api/flights.api";

const STATUS_COLORS: Record<string, "default" | "success" | "warning" | "error" | "info"> = {
  SCHEDULED: "info", BOARDING: "warning", DEPARTED: "success", DELAYED: "warning", CANCELLED: "error",
};

export default function FlightsPage() {
  const [gates, setGates] = useState<Gate[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gateId, setGateId] = useState<number>(0);
  const [flightNumber, setFlightNumber] = useState("");
  const [destination, setDestination] = useState("");
  const [status, setStatus] = useState("SCHEDULED");
  const [departureTime, setDepartureTime] = useState("");

  const loadAll = async () => {
    try {
      setLoading(true);
      setError("");
      const [g, f] = await Promise.all([listGatesApi(), listFlightsApi()]);
      setGates(g);
      setFlights(f);
      if (!gateId && g.length) setGateId(g[0].id);
    } catch {
      setError("No se pudo conectar con el backend. ¿Está corriendo en :8000?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const createFlight = async () => {
    try {
      setError("");
      if (!gateId || !flightNumber.trim() || !destination.trim() || !departureTime) {
        setError("Complete todos los campos");
        return;
      }
      await createFlightApi({
        gate: gateId,
        flight_number: flightNumber.trim(),
        destination: destination.trim(),
        status: status as Flight["status"],
        departure_time: new Date(departureTime).toISOString(),
      });
      setFlightNumber(""); setDestination(""); setDepartureTime("");
      await loadAll();
    } catch {
      setError("No se pudo crear el vuelo");
    }
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Registrar Vuelo</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <FormControl sx={{ width: 220 }}>
            <InputLabel id="gate-label">Puerta</InputLabel>
            <Select labelId="gate-label" label="Puerta" value={gateId} onChange={(e) => setGateId(Number(e.target.value))}>
              {gates.map((g) => <MenuItem key={g.id} value={g.id}>{g.code} ({g.terminal})</MenuItem>)}
            </Select>
          </FormControl>
          <TextField label="N° Vuelo" value={flightNumber} onChange={(e) => setFlightNumber(e.target.value)} />
          <TextField label="Destino" value={destination} onChange={(e) => setDestination(e.target.value)} />
          <FormControl sx={{ width: 180 }}>
            <InputLabel id="status-label">Estado</InputLabel>
            <Select labelId="status-label" label="Estado" value={status} onChange={(e) => setStatus(e.target.value)}>
              {["SCHEDULED", "BOARDING", "DEPARTED", "DELAYED", "CANCELLED"].map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Salida" type="datetime-local" slotProps={{ inputLabel: { shrink: true } }}
            value={departureTime} onChange={(e) => setDepartureTime(e.target.value)}
          />
          <Button variant="contained" onClick={createFlight}>Crear</Button>
        </Stack>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Vuelos y Puertas</Typography>
        {loading ? <CircularProgress /> : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Vuelo</TableCell><TableCell>Destino</TableCell><TableCell>Puerta</TableCell>
                <TableCell>Estado</TableCell><TableCell>Salida</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {flights.map((f) => (
                <TableRow key={f.id}>
                  <TableCell>{f.flight_number}</TableCell>
                  <TableCell>{f.destination}</TableCell>
                  <TableCell>{f.gate_code ?? f.gate}</TableCell>
                  <TableCell><Chip label={f.status} color={STATUS_COLORS[f.status]} size="small" /></TableCell>
                  <TableCell>{new Date(f.departure_time).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
    </Container>
  );
}