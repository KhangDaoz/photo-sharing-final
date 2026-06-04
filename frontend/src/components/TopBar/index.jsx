import React, { useEffect, useState, useRef } from "react";
import {
  AppBar, Toolbar, Typography, Button, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, LinearProgress, Alert, FormControlLabel, Checkbox,
} from "@mui/material";
import { Logout, CloudUpload } from "@mui/icons-material";
import { useMatch, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function TopBar({ user, setUser, advancedFeatures, onAdvancedFeaturesChange }) {
  const photoMatch = useMatch("/photos/:userId/:photoIndex");
  const photoMatchNoIndex = useMatch("/photos/:userId");
  const userMatch = useMatch("/users/:userId");
  const [userName, setUserName] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const userId =
    photoMatch?.params?.userId ||
    photoMatchNoIndex?.params?.userId ||
    userMatch?.params?.userId;

  useEffect(() => {
    if (!userId || !user) { setUserName(""); return; }
    const loadTopBarUser = async () => {
      try {
        const data = await fetchModel(`/user/${userId}`);
        if (data) setUserName(`${data.first_name} ${data.last_name}`);
      } catch {
        setUserName("");
      }
    };
    loadTopBarUser();
  }, [userId, user]);

  let contextTitle = "";
  if ((photoMatch || photoMatchNoIndex) && userName) contextTitle = `Photos of ${userName}`;
  else if (userMatch && userName) contextTitle = `Info of ${userName}`;

  const handleLogout = async () => {
    try { await fetchModel("/admin/logout", { method: "POST" }); } catch { }
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    setUser(null);
    navigate("/login");
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) { setSelectedFile(file); setUploadError(""); }
  };

  const handleUpload = async () => {
    if (!selectedFile) { setUploadError("Please select a photo first."); return; }
    setUploading(true);
    setUploadError("");
    const formData = new FormData();
    formData.append("file", selectedFile);
    try {
      await fetchModel("/photos/new", { method: "POST", body: formData });
      window.dispatchEvent(new CustomEvent("updateCounts"));
      setUploadDialogOpen(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      navigate(`/photos/${user._id}`);
    } catch (err) {
      setUploadError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleCloseDialog = () => {
    setUploadDialogOpen(false);
    setSelectedFile(null);
    setUploadError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar>
          <Typography variant="h5" color="inherit" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Dao Van Khang
          </Typography>

          <Typography variant="h6" color="inherit" sx={{ mr: 2 }}>
            {contextTitle}
          </Typography>

          {user && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={advancedFeatures}
                  onChange={onAdvancedFeaturesChange}
                  sx={{ color: "rgba(255,255,255,0.7)", "&.Mui-checked": { color: "white" } }}
                />
              }
              label={<Typography variant="body2" color="inherit">Enable Advanced Features</Typography>}
              sx={{ mr: 2 }}
            />
          )}

          {user ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body1" color="inherit">Hi {user.first_name}!</Typography>
              <Button
                color="inherit" variant="outlined" size="small"
                startIcon={<CloudUpload />}
                onClick={() => setUploadDialogOpen(true)}
                sx={{ textTransform: "none" }}
              >
                Add Photo
              </Button>
              <IconButton color="inherit" onClick={handleLogout} title="Logout" size="small">
                <Logout />
              </IconButton>
            </Box>
          ) : (
            <Typography variant="body1" color="inherit">Please Login</Typography>
          )}
        </Toolbar>
      </AppBar>

      <Dialog open={uploadDialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Upload New Photo</DialogTitle>
        <DialogContent>
          {uploadError && <Alert severity="error" sx={{ mb: 2 }}>{uploadError}</Alert>}
          <Box
            onClick={() => fileInputRef.current?.click()}
            sx={{ border: "2px dashed", borderColor: "grey.400", borderRadius: 2, p: 4, textAlign: "center", cursor: "pointer" }}
          >
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} style={{ display: "none" }} />
            <CloudUpload sx={{ fontSize: 48, color: "grey.400", mb: 1 }} />
            {selectedFile ? (
              <Typography variant="body1">{selectedFile.name}</Typography>
            ) : (
              <Typography variant="body1" color="textSecondary">Click to select a photo</Typography>
            )}
          </Box>
          {uploading && <LinearProgress sx={{ mt: 2 }} />}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={uploading}>Cancel</Button>
          <Button variant="contained" onClick={handleUpload} disabled={!selectedFile || uploading}>
            {uploading ? "Uploading..." : "Upload Photo"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopBar;
