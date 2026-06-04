import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { Route, Routes, Navigate } from "react-router-dom";

import TopBar from "../TopBar";
import UserDetail from "../UserDetail";
import UserList from "../UserList";
import UserPhotos from "../UserPhotos";
import LoginRegister from "../LoginRegister";
import ProtectedRoute from "../ProtectedRoute";
import UserComments from "../UserComments";

function AppLayout() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("authUser");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [updateFlag, setUpdateFlag] = useState(0);
  const handleUpdateCounts = () => {
    setUpdateFlag((prev) => prev + 1);
  };

  const [advancedFeatures, setAdvancedFeatures] = useState(false);
  const handleToggleAdvanced = (e) => setAdvancedFeatures(e.target.checked);

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            user={user}
            setUser={setUser}
            advancedFeatures={advancedFeatures}
            onAdvancedFeaturesChange={handleToggleAdvanced}
            onUpdateCounts={handleUpdateCounts}
          />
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
                    <UserList updateFlag={updateFlag} />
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
                    <UserList updateFlag={updateFlag} />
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
            path="/photos/:userId/:photoIndex?"
            element={
              <ProtectedRoute user={user}>
                <Grid item sm={3}>
                  <Paper className="main-grid-item">
                    <UserList updateFlag={updateFlag} />
                  </Paper>
                </Grid>
                <Grid item sm={9}>
                  <Paper className="main-grid-item">
                    <UserPhotos
                      currentUser={user}
                      advancedFeatures={advancedFeatures}
                      onUpdateCounts={handleUpdateCounts}
                    />
                  </Paper>
                </Grid>
              </ProtectedRoute>
            }
          />

          <Route
            path="/comments/:userId"
            element={
              <ProtectedRoute user={user}>
                <Grid item sm={3}>
                  <Paper className="main-grid-item">
                    <UserList updateFlag={updateFlag} />
                  </Paper>
                </Grid>
                <Grid item sm={9}>
                  <Paper className="main-grid-item">
                    <UserComments />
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
