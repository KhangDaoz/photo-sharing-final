import React, { useEffect, useState, useRef } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  LinearProgress,
  Alert,
} from "@mui/material";
import { PhotoCamera, Logout, CloudUpload } from "@mui/icons-material";
import { useMatch, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * TopBar component - displays app name, context info, and auth controls
 */
function TopBar({ user, setUser }) {
  const photoMatch = useMatch("/photos/:userId");
  const userMatch = useMatch("/users/:userId");
  const [userName, setUserName] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const navigate = useNavigate();

  const userId = photoMatch?.params?.userId || userMatch?.params?.userId;

  useEffect(() => {
    if (!userId || !user) {
      setUserName("");
      return undefined;
    }

    const loadTopBarUser = async () => {
      try {
        const data = await fetchModel(`/user/${userId}`);
        if (data) {
          setUserName(`${data.first_name} ${data.last_name}`);
        }
      } catch (error) {
        console.error("Failed to fetch topbar user:", error);
        setUserName("");
      }
    };

    loadTopBarUser();
  }, [userId, user]);

  let contextTitle = "";
  if (photoMatch && userName) {
    contextTitle = `Photos of ${userName}`;
  } else if (userMatch && userName) {
    contextTitle = `Info of ${userName}`;
  }

  const handleLogout = async () => {
    try {
      await fetchModel("/admin/logout", { method: "POST" });
    } catch {
      // Ignore logout API errors — always clear local state
    }
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    setUser(null);
    navigate("/login");
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadError("");
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError("Please select a photo first.");
      return;
    }

    setUploading(true);
    setUploadError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const newPhoto = await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });
      setUploadDialogOpen(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Notify parent to refresh photos if on user's photos page
      // if (onPhotoUploaded) onPhotoUploaded(newPhoto);

      // Navigate to current user's photos
      navigate(`/photos/${user._id}`);
    } catch (err) {
      setUploadError(err.message || "Upload failed. Please try again.");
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
          {/* App name */}
          <PhotoCamera sx={{ mr: 1 }} />
          <Typography
            variant="h5"
            color="inherit"
            sx={{ flexGrow: 1, fontWeight: 700 }}
          >
            PhotoShare
          </Typography>

          {/* Context title */}
          <Typography variant="h6" color="inherit" sx={{ mr: 2, opacity: 0.9 }}>
            {contextTitle}
          </Typography>

          {/* Auth controls */}
          {user ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography
                variant="body1"
                color="inherit"
                sx={{ fontWeight: 500 }}
              >
                Hi {user.first_name}!
              </Typography>
              <Button
                color="inherit"
                variant="outlined"
                size="small"
                startIcon={<CloudUpload />}
                onClick={() => setUploadDialogOpen(true)}
                sx={{
                  borderColor: "rgba(255,255,255,0.6)",
                  "&:hover": {
                    borderColor: "white",
                    background: "rgba(255,255,255,0.1)",
                  },
                  textTransform: "none",
                }}
              >
                Add Photo
              </Button>
              <IconButton
                color="inherit"
                onClick={handleLogout}
                title="Logout"
                size="small"
              >
                <Logout />
              </IconButton>
            </Box>
          ) : (
            <Typography variant="body1" color="inherit" sx={{ opacity: 0.85 }}>
              Please Login
            </Typography>
          )}
        </Toolbar>
      </AppBar>

      {/* Photo Upload Dialog */}
      <Dialog
        open={uploadDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CloudUpload color="primary" />
            Upload New Photo
          </Box>
        </DialogTitle>
        <DialogContent>
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          )}

          <Box
            className="upload-dropzone"
            onClick={() => fileInputRef.current?.click()}
            sx={{
              border: "2px dashed",
              borderColor: selectedFile ? "primary.main" : "grey.400",
              borderRadius: 2,
              p: 4,
              textAlign: "center",
              cursor: "pointer",
              transition: "all 0.2s",
              bgcolor: selectedFile ? "primary.50" : "grey.50",
              "&:hover": { borderColor: "primary.main", bgcolor: "primary.50" },
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: "none" }}
            />
            <CloudUpload
              sx={{
                fontSize: 48,
                color: selectedFile ? "primary.main" : "grey.400",
                mb: 1,
              }}
            />
            {selectedFile ? (
              <>
                <Typography variant="body1" color="primary" fontWeight={600}>
                  {selectedFile.name}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {(selectedFile.size / 1024).toFixed(1)} KB · Click to change
                </Typography>
              </>
            ) : (
              <>
                <Typography
                  variant="body1"
                  color="textSecondary"
                  fontWeight={500}
                >
                  Click to select a photo
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Supports JPG, PNG, GIF, WebP
                </Typography>
              </>
            )}
          </Box>

          {uploading && <LinearProgress sx={{ mt: 2, borderRadius: 1 }} />}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDialog} disabled={uploading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            startIcon={<CloudUpload />}
          >
            {uploading ? "Uploading..." : "Upload Photo"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default TopBar;
