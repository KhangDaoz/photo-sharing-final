import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, Tab, Tabs, TextField, Typography } from '@mui/material';
import fetchModel from '../../lib/fetchModelData';

function LoginRegister({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(0);

  // Register form state
  const [regLoginName, setRegLoginName] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regLocation, setRegLocation] = useState('');
  const [regDescription, setRegDescription] = useState('');
  const [regOccupation, setRegOccupation] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    if (!loginName || !password) {
      setError('Please enter login name and password');
      setLoading(false);
      return;
    }

    try {
      const data = await fetchModel('/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          login_name: loginName,
          password
        })
      });

      localStorage.setItem('authToken', data.token);

      if (onLoginSuccess) {
        onLoginSuccess(data);
      }

      navigate('/home');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    if (!regLoginName || !regFirstName || !regLastName || !regPassword || !regConfirm) {
      setError('Please fill all required fields');
      setLoading(false);
      return;
    }

    if (regPassword !== regConfirm) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const data = await fetchModel('/user', {
        method: 'POST',
        body: JSON.stringify({
          login_name: regLoginName,
          first_name: regFirstName,
          last_name: regLastName,
          password: regPassword,
          location: regLocation,
          description: regDescription,
          occupation: regOccupation
        })
      });

      setTab(0);
      setError('Register successful, please login');
    } catch (err) {
      setError(err.message || 'Register failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', px: 2 }}>
      <Paper elevation={3} sx={{ width: '100%', maxWidth: 480, p: 2 }}>
        <Tabs value={tab} onChange={(e, v) => { setTab(v); setError(''); }} centered>
          <Tab label="Login" />
          <Tab label="Register" />
        </Tabs>

        {tab === 0 && (
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, p: 3 }}>
            <Typography variant="h6">Login</Typography>
            <TextField label="Login name" value={loginName} onChange={(e) => setLoginName(e.target.value)} autoComplete="username" required fullWidth />
            <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required fullWidth />
            {error ? <Alert severity={error.includes('successful') ? 'success' : 'error'}>{error}</Alert> : null}
            <Button type="submit" variant="contained" disabled={loading} fullWidth>{loading ? 'Loading...' : 'Login'}</Button>
          </Box>
        )}

        {tab === 1 && (
          <Box component="form" onSubmit={handleRegister} sx={{ display: 'grid', gap: 2, p: 3 }}>
            <Typography variant="h6">Register</Typography>
            <TextField label="Login name" value={regLoginName} onChange={(e) => setRegLoginName(e.target.value)} required fullWidth />
            <TextField label="First name" value={regFirstName} onChange={(e) => setRegFirstName(e.target.value)} required fullWidth />
            <TextField label="Last name" value={regLastName} onChange={(e) => setRegLastName(e.target.value)} required fullWidth />
            <TextField label="Location" value={regLocation} onChange={(e) => setRegLocation(e.target.value)} fullWidth />
            <TextField label="Occupation" value={regOccupation} onChange={(e) => setRegOccupation(e.target.value)} fullWidth />
            <TextField label="Description" value={regDescription} onChange={(e) => setRegDescription(e.target.value)} fullWidth />
            <TextField label="Password" type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required fullWidth />
            <TextField label="Confirm password" type="password" value={regConfirm} onChange={(e) => setRegConfirm(e.target.value)} required fullWidth />
            {error ? <Alert severity="error">{error}</Alert> : null}
            <Button type="submit" variant="contained" disabled={loading} fullWidth>{loading ? 'Processing...' : 'Register'}</Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default LoginRegister;