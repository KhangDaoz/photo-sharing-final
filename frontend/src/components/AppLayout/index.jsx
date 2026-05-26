import './styles.css';
import { Grid } from '@mui/material';
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from '../ProtectedRoute';
import { useState } from 'react';
import LoginRegister from '../LoginRegister';

function AppLayout() {
  const [user, setUser] = useState(() => localStorage.getItem('authToken'));

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <p>Top bar</p>
      </Grid>
      {/* <div className="main-topbar-buffer" /> */}

      <Routes>
        <Route  
          path='/' 
          element={
            <Grid size={12}>
              <p>Hello</p>
            </Grid>
          }
        />

        <Route
          path='/login'
          element={
            <Grid size={12}>
              <LoginRegister onLoginSuccess={(data) => setUser(data.token)} />
            </Grid>
          }
        />

        <Route 
          path='/home' 
          element={
            <ProtectedRoute user={user}>
              <Grid size={3}>
                <p>User list</p>
              </Grid>

              <Grid size={9}>
                <p>Content</p>
              </Grid>
            </ProtectedRoute>
          }
        />

        <Route
          path='*'
          element={
            <Grid size={12}>
              <p>Truy cap ve trang chu di</p>
            </Grid>
          }
        />
      </Routes>
    </Grid>
  )
}

export default AppLayout;