import './styles.css';
import { Grid } from '@mui/material';
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from '../ProtectedRoute';
import fetchModel from '../../lib/fetchModelData';
import { useState } from 'react';

function AppLayout() {
  const [user, setUser] = useState('Khang');

  const handleClick = async (e) => {
    e.preventDefault();
    try {
      const data = await fetchModel('/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          login_name: 'khangdao',
          password: '123456'
        })
      });
      console.log(data);
    } catch (err) {
      console.error('API error', err);
    }
  }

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
              <button onClick={handleClick}>Click</button>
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
          path='/login'
          element={
            <Grid size={12}>
              <p>Trang dang nhap</p>
            </Grid>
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