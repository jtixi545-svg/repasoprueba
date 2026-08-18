import { useState } from "react";
import { Container, Paper, Typography, TextField, Button, Stack, Alert } from "@mui/material";
import { loginApi } from "../api/auth.api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const doLogin = async () => {
    try {
      const data = await loginApi(username, password);
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      setMsg({ type: "success", text: "Login correcto. Ya puedes crear vuelos y puertas." });
    } catch {
      setMsg({ type: "error", text: "Login falló. Revisa usuario/contraseña." });
    }
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Paper sx={{ p: 3, maxWidth: 420 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Login</Typography>
        <Stack spacing={2}>
          {msg && <Alert severity={msg.type}>{msg.text}</Alert>}
          <TextField label="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} />
          <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button variant="contained" onClick={doLogin}>Ingresar</Button>
        </Stack>
      </Paper>
    </Container>
  );
}