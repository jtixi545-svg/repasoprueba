import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import FlightsPage from "./pages/FlightsPage";
import LoginPage from "./pages/LoginPage";

function isLoggedIn() {
  return !!localStorage.getItem("accessToken");
}

export default function App() {
  return (
    <BrowserRouter>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Airport UI</Typography>
          <Button color="inherit" component={Link} to="/">Vuelos</Button>
          <Button color="inherit" component={Link} to="/login">{isLoggedIn() ? "Cuenta" : "Login"}</Button>
        </Toolbar>
      </AppBar>
      <Routes>
        <Route path="/" element={<FlightsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}