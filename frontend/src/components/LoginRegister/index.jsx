import React, { useState } from "react";
import {
  Box, TextField, Button, Alert, CircularProgress, Tabs, Tab, Paper,
} from "@mui/material";
import { PersonAdd, Login as LoginIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function TabPanel({ children, value, index }) {
  return value === index ? <div style={{ marginTop: 16 }}>{children}</div> : null;
}

function LoginRegister({ onLogin }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);

  const [loginForm, setLoginForm] = useState({ login_name: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [registerForm, setRegisterForm] = useState({
    login_name: "", password: "", confirm_password: "",
    first_name: "", last_name: "", location: "", description: "", occupation: "",
  });
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);

  const handleLoginChange = (e) => {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
    setLoginError("");
  };

  const handleRegisterChange = (e) => {
    setRegisterForm({ ...registerForm, [e.target.name]: e.target.value });
    setRegisterError("");
    setRegisterSuccess("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const data = await fetchModel("/admin/login", {
        method: "POST",
        body: JSON.stringify({ login_name: loginForm.login_name, password: loginForm.password }),
      });
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("authUser", JSON.stringify(data));
      onLogin?.(data);
      navigate(`/users/${data._id}`);
    } catch (err) {
      setLoginError(err.message || "Login failed.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");
    if (!registerForm.login_name.trim()) return setRegisterError("Login name is required.");
    if (!registerForm.first_name.trim()) return setRegisterError("First name is required.");
    if (!registerForm.last_name.trim()) return setRegisterError("Last name is required.");
    if (!registerForm.password.trim()) return setRegisterError("Password is required.");
    if (registerForm.password !== registerForm.confirm_password) return setRegisterError("Passwords do not match.");

    setRegisterLoading(true);
    try {
      await fetchModel("/user", {
        method: "POST",
        body: JSON.stringify({
          login_name: registerForm.login_name, password: registerForm.password,
          first_name: registerForm.first_name, last_name: registerForm.last_name,
          location: registerForm.location, description: registerForm.description,
          occupation: registerForm.occupation,
        }),
      });
      setRegisterSuccess(`Account "${registerForm.login_name}" created! You can now log in.`);
      setRegisterForm({
        login_name: "", password: "", confirm_password: "",
        first_name: "", last_name: "", location: "", description: "", occupation: "",
      });
    } catch (err) {
      setRegisterError(err.message || "Registration failed.");
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <Box className="login-register-container">
      <Box className="login-register-card">
        <Paper elevation={0} className="login-register-tabs-wrapper">
          <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" className="login-register-tabs">
            <Tab label="Sign In" icon={<LoginIcon fontSize="small" />} iconPosition="start" />
            <Tab label="Register" icon={<PersonAdd fontSize="small" />} iconPosition="start" />
          </Tabs>
        </Paper>

        <TabPanel value={tab} index={0}>
          <form onSubmit={handleLogin}>
            <Box className="form-fields">
              {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
              <TextField label="Login Name" name="login_name" value={loginForm.login_name} onChange={handleLoginChange} fullWidth autoFocus required size="small" />
              <TextField
                label="Password" name="password" type="password"
                value={loginForm.password} onChange={handleLoginChange} fullWidth required size="small"
              />
              <Button type="submit" variant="contained" fullWidth size="large" disabled={loginLoading} className="submit-btn"
                startIcon={loginLoading ? <CircularProgress size={18} color="inherit" /> : <LoginIcon />}
              >
                {loginLoading ? "Signing in..." : "Sign In"}
              </Button>
            </Box>
          </form>
        </TabPanel>

        <TabPanel value={tab} index={1}>
          <form onSubmit={handleRegister}>
            <Box className="form-fields">
              {registerError && <Alert severity="error" sx={{ mb: 1 }}>{registerError}</Alert>}
              {registerSuccess && <Alert severity="success" sx={{ mb: 1 }}>{registerSuccess}</Alert>}

              <TextField label="Login Name *" name="login_name" value={registerForm.login_name} onChange={handleRegisterChange} fullWidth size="small" />
              <TextField
                label="Password *" name="password" type="password"
                value={registerForm.password} onChange={handleRegisterChange} fullWidth size="small"
              />
              <TextField
                label="Confirm Password *" name="confirm_password" type="password"
                value={registerForm.confirm_password} onChange={handleRegisterChange} fullWidth size="small"
                error={registerForm.confirm_password.length > 0 && registerForm.password !== registerForm.confirm_password}
                helperText={registerForm.confirm_password.length > 0 && registerForm.password !== registerForm.confirm_password ? "Passwords do not match" : ""}
              />

              <Box sx={{ display: "flex", gap: 1 }}>
                <TextField label="First Name *" name="first_name" value={registerForm.first_name} onChange={handleRegisterChange} size="small" sx={{ flex: 1 }} />
                <TextField label="Last Name *" name="last_name" value={registerForm.last_name} onChange={handleRegisterChange} size="small" sx={{ flex: 1 }} />
              </Box>
              <TextField label="Location" name="location" value={registerForm.location} onChange={handleRegisterChange} fullWidth size="small" />
              <TextField label="Occupation" name="occupation" value={registerForm.occupation} onChange={handleRegisterChange} fullWidth size="small" />
              <TextField label="Description" name="description" value={registerForm.description} onChange={handleRegisterChange} fullWidth size="small" multiline rows={2} />

              <Button type="submit" variant="contained" fullWidth size="large" disabled={registerLoading} className="submit-btn"
                startIcon={registerLoading ? <CircularProgress size={18} color="inherit" /> : <PersonAdd />}
              >
                {registerLoading ? "Creating Account..." : "Register Me"}
              </Button>
            </Box>
          </form>
        </TabPanel>
      </Box>
    </Box>
  );
}

export default LoginRegister;