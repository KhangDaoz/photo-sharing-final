import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Divider,
  InputAdornment,
  IconButton,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  PhotoCamera,
  PersonAdd,
  Login as LoginIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index} style={{ marginTop: 16 }}>
      {value === index && children}
    </div>
  );
}

function LoginRegister({ onLogin }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);

  // Login state
  const [loginForm, setLoginForm] = useState({ login_name: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [registerForm, setRegisterForm] = useState({
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
        body: JSON.stringify({
          login_name: loginForm.login_name,
          password: loginForm.password,
        }),
      });
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("authUser", JSON.stringify(data));
      onLogin && onLogin(data);
      navigate(`/users/${data._id}`);
    } catch (err) {
      setLoginError(err.message || "Login failed. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");

    if (!registerForm.login_name.trim()) {
      return setRegisterError("Login name is required.");
    }
    if (!registerForm.first_name.trim()) {
      return setRegisterError("First name is required.");
    }
    if (!registerForm.last_name.trim()) {
      return setRegisterError("Last name is required.");
    }
    if (!registerForm.password.trim()) {
      return setRegisterError("Password is required.");
    }
    if (registerForm.password !== registerForm.confirm_password) {
      return setRegisterError("Passwords do not match.");
    }

    setRegisterLoading(true);

    try {
      await fetchModel("/user", {
        method: "POST",
        body: JSON.stringify({
          login_name: registerForm.login_name,
          password: registerForm.password,
          first_name: registerForm.first_name,
          last_name: registerForm.last_name,
          location: registerForm.location,
          description: registerForm.description,
          occupation: registerForm.occupation,
        }),
      });

      setRegisterSuccess(
        `Account "${registerForm.login_name}" created successfully! You can now log in.`
      );
      setRegisterForm({
        login_name: "",
        password: "",
        confirm_password: "",
        first_name: "",
        last_name: "",
        location: "",
        description: "",
        occupation: "",
      });
    } catch (err) {
      setRegisterError(err.message || "Registration failed. Please try again.");
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <Box className="login-register-container">
      <Box className="login-register-card">
        {/* Header */}
        <Box className="login-register-header">
          <PhotoCamera className="login-register-icon" />
          <Typography variant="h4" className="login-register-title">
            PhotoShare
          </Typography>
          <Typography variant="body2" className="login-register-subtitle">
            Share your moments with the world
          </Typography>
        </Box>

        {/* Tabs */}
        <Paper elevation={0} className="login-register-tabs-wrapper">
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="fullWidth"
            className="login-register-tabs"
          >
            <Tab
              label="Sign In"
              icon={<LoginIcon fontSize="small" />}
              iconPosition="start"
            />
            <Tab
              label="Register"
              icon={<PersonAdd fontSize="small" />}
              iconPosition="start"
            />
          </Tabs>
        </Paper>

        {/* Login Tab */}
        <TabPanel value={tab} index={0}>
          <form onSubmit={handleLogin}>
            <Box className="form-fields">
              {loginError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {loginError}
                </Alert>
              )}
              <TextField
                label="Login Name"
                name="login_name"
                value={loginForm.login_name}
                onChange={handleLoginChange}
                fullWidth
                autoFocus
                required
                variant="outlined"
                size="small"
              />
              <TextField
                label="Password"
                name="password"
                type={showLoginPassword ? "text" : "password"}
                value={loginForm.password}
                onChange={handleLoginChange}
                fullWidth
                required
                variant="outlined"
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        edge="end"
                        size="small"
                      >
                        {showLoginPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loginLoading}
                className="submit-btn"
                startIcon={
                  loginLoading ? <CircularProgress size={18} color="inherit" /> : <LoginIcon />
                }
              >
                {loginLoading ? "Signing in..." : "Sign In"}
              </Button>
            </Box>
          </form>
        </TabPanel>

        {/* Register Tab */}
        <TabPanel value={tab} index={1}>
          <form onSubmit={handleRegister}>
            <Box className="form-fields">
              {registerError && (
                <Alert severity="error" sx={{ mb: 1 }}>
                  {registerError}
                </Alert>
              )}
              {registerSuccess && (
                <Alert severity="success" sx={{ mb: 1 }}>
                  {registerSuccess}
                </Alert>
              )}

              <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 0.5 }}>
                Account Information
              </Typography>

              <TextField
                label="Login Name *"
                name="login_name"
                value={registerForm.login_name}
                onChange={handleRegisterChange}
                fullWidth
                size="small"
              />
              <TextField
                label="Password *"
                name="password"
                type={showRegPassword ? "text" : "password"}
                value={registerForm.password}
                onChange={handleRegisterChange}
                fullWidth
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        edge="end"
                        size="small"
                      >
                        {showRegPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Confirm Password *"
                name="confirm_password"
                type={showConfirmPassword ? "text" : "password"}
                value={registerForm.confirm_password}
                onChange={handleRegisterChange}
                fullWidth
                size="small"
                error={
                  registerForm.confirm_password.length > 0 &&
                  registerForm.password !== registerForm.confirm_password
                }
                helperText={
                  registerForm.confirm_password.length > 0 &&
                  registerForm.password !== registerForm.confirm_password
                    ? "Passwords do not match"
                    : ""
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        size="small"
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Divider sx={{ my: 1 }}>
                <Typography variant="caption" color="textSecondary">
                  Personal Information
                </Typography>
              </Divider>

              <Box sx={{ display: "flex", gap: 1 }}>
                <TextField
                  label="First Name *"
                  name="first_name"
                  value={registerForm.first_name}
                  onChange={handleRegisterChange}
                  size="small"
                  sx={{ flex: 1 }}
                />
                <TextField
                  label="Last Name *"
                  name="last_name"
                  value={registerForm.last_name}
                  onChange={handleRegisterChange}
                  size="small"
                  sx={{ flex: 1 }}
                />
              </Box>
              <TextField
                label="Location"
                name="location"
                value={registerForm.location}
                onChange={handleRegisterChange}
                fullWidth
                size="small"
              />
              <TextField
                label="Occupation"
                name="occupation"
                value={registerForm.occupation}
                onChange={handleRegisterChange}
                fullWidth
                size="small"
              />
              <TextField
                label="Description"
                name="description"
                value={registerForm.description}
                onChange={handleRegisterChange}
                fullWidth
                size="small"
                multiline
                rows={2}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={registerLoading}
                className="submit-btn"
                startIcon={
                  registerLoading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <PersonAdd />
                  )
                }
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