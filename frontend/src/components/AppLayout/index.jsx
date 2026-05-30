import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { Route, Routes, Navigate } from "react-router-dom";

import TopBar from "../TopBar";
import UserDetail from "../UserDetail";
import UserList from "../UserList";
import UserPhotos from "../UserPhotos";
import LoginRegister from "../LoginRegister";
import ProtectedRoute from "../ProtectedRoute";

function AppLayout() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("authUser");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [photoRefresh, setPhotoRefresh] = useState(0);

  const handlePhotoUploaded = () => {
    setPhotoRefresh((prev) => prev + 1);
  };

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar onPhotoUploaded={handlePhotoUploaded} user={user} setUser={setUser} />
        </Grid>
        <div className="main-topbar-buffer" />

        <Routes>
          <Route
            path="/login"
            element={
              <Grid item xs={12}>
                <LoginRegister onLogin={setUser} />
              </Grid>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute user={user}>
                <Grid item sm={3}>
                  <Paper className="main-grid-item">
                    <UserList />
                  </Paper>
                </Grid>
                <Grid item sm={9}>
                  <Paper className="main-grid-item" />
                </Grid>
              </ProtectedRoute>
            }
          />

          <Route
            path="/users/:userId"
            element={
              <ProtectedRoute user={user}>
                <Grid item sm={3}>
                  <Paper className="main-grid-item">
                    <UserList />
                  </Paper>
                </Grid>
                <Grid item sm={9}>
                  <Paper className="main-grid-item">
                    <UserDetail />
                  </Paper>
                </Grid>
              </ProtectedRoute>
            }
          />

          <Route
            path="/photos/:userId"
            element={
              <ProtectedRoute user={user}>
                <Grid item sm={3}>
                  <Paper className="main-grid-item">
                    <UserList />
                  </Paper>
                </Grid>
                <Grid item sm={9}>
                  <Paper className="main-grid-item">
                    <UserPhotos refreshTrigger={photoRefresh} currentUser={user} />
                  </Paper>
                </Grid>
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to={user ? "/users" : "/login"} replace />}
          />
        </Routes>
      </Grid>
    </div>
  );
}

export default AppLayout;