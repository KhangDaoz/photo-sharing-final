import React, { useEffect, useState } from "react";
import { List, Divider, Typography, Grid, Avatar, Card, CardHeader, CardMedia, CardContent, TextField, Button, Box } from "@mui/material";
import { useParams, Link, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserPhotos({ currentUser, advancedFeatures }) {
  const { userId, photoIndex: photoIndexParam } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [commentTexts, setCommentTexts] = useState({});
  const photoIndex = photoIndexParam !== undefined ? Number(photoIndexParam) : 0;
  const totalPhotos = photos.length;

  useEffect(() => {
    const loadPhotosPage = async () => {
      try {
        const [userData, photosData] = await Promise.all([
          fetchModel(`/user/${userId}`),
          fetchModel(`/photos/photosOfUser/${userId}`),
        ]);
        setUser(userData);
        setPhotos(photosData);
      } catch {
        setUser(null);
        setPhotos([]);
      }
    };
    loadPhotosPage();
  }, [userId]);

  const handleCommentChange = (photoId, value) => {
    setCommentTexts((prev) => ({ ...prev, [photoId]: value }));
  };

  const handleCommentSubmit = async (photoId) => {
    const commentText = commentTexts[photoId]?.trim();
    if (!commentText) {
      return;
    }
    const newComment = await fetchModel(`/photos/commentsOfPhoto/${photoId}`, {
      method: "POST",
      body: JSON.stringify({ comment: commentText }),
    });
    setPhotos((prev) =>
      prev.map((p) => p._id === photoId ? { ...p, comments: [...(p.comments || []), newComment] } : p)
    );
    setCommentTexts((prev) => ({ ...prev, [photoId]: "" }));
    window.dispatchEvent(new CustomEvent("updateCounts"));
  };

  const formatDate = (dt) => {
    try {
      return new Date(dt).toLocaleString("en-US", {
        month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
      });
    } catch { return dt; }
  };

  const handleStepperNav = (newIndex) => {
    navigate(`/photos/${userId}/${newIndex}`);
  }

  const renderPhotoCard = (photo) => {
    return (
      <Card variant="outlined">
        <CardHeader
          avatar={<Avatar style={{ backgroundColor: "#660070ff" }}>{user?.first_name?.[0] + user?.last_name?.[0]}</Avatar>}
          component={Link}
          to={`/users/${user._id}`}
          title={`${user?.first_name} ${user?.last_name}`}
          subheader={formatDate(photo.date_time)}
        />
        <CardMedia component="img" image={`http://localhost:5001/images/${photo.file_name}`} alt="Photo" sx={{ maxHeight: 400, objectFit: "cover" }} />
        <CardContent sx={{ pt: 0 }}>
          {photo.comments?.length > 0 ? (
            <List disablePadding>
              {photo.comments.map((c, idx) => (
                <Box key={c._id} sx={{ py: 1 }}>
                  <Typography variant="body2">
                    <Link to={`/users/${c.user?._id}`}>
                      <strong>{c.user?.first_name} {c.user?.last_name}</strong>
                    </Link>{" "}
                    <span style={{ color: "gray" }}>({formatDate(c.date_time)})</span>
                  </Typography>
                  <Typography variant="body2">{c.comment}</Typography>
                  {idx < photo.comments.length - 1 && <Divider sx={{ mt: 1 }} />}
                </Box>
              ))}
            </List>
          ) : (
            <Typography variant="body2" color="textSecondary" sx={{ py: 1 }}>
              No comments.
            </Typography>
          )}

          {currentUser && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: "flex", gap: 1 }}>
                <TextField
                  placeholder="Write a comment..."
                  value={commentTexts[photo._id] || ""}
                  onChange={(e) => handleCommentChange(photo._id, e.target.value)}
                  size="small" fullWidth variant="outlined"
                />
                <Button
                  variant="contained"
                  onClick={() => handleCommentSubmit(photo._id)}
                >
                  Send
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
    );
  };

  if (advancedFeatures && photos && photos.length > 0) {
    const safeIndex = Math.max(0, Math.min(photoIndex, totalPhotos - 1));
    const currentPhoto = photos[safeIndex];
    return (
      <Box sx={{ p: 2 }}>
        <Grid justifyContent="center" container spacing={3}>
          <Grid item xs={12} md={8}>
            {renderPhotoCard(currentPhoto)}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2 }}>
              <Button variant="contained" disabled={safeIndex === 0} onClick={() => handleStepperNav(safeIndex - 1)}>Back</Button>
              <Typography variant="body2" color="textSecondary">Photo {safeIndex + 1} of {totalPhotos}</Typography>
              <Button variant="contained" disabled={safeIndex === totalPhotos - 1} onClick={() => handleStepperNav(safeIndex + 1)}>Next</Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    );
  }

  return photos ? (
    <Box sx={{ p: 2 }}>
      <Grid justifyContent="center" container spacing={3}>
        {photos.map((photo) => (
          <Grid item xs={12} md={6} key={photo._id}>{renderPhotoCard(photo)}</Grid>
        ))}
        {photos.length === 0 && (
          <Grid item xs={12}>
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography variant="h6" color="textSecondary">No photos yet.</Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  ) : (
    <Box sx={{ p: 4, textAlign: "center" }}><Typography>Loading...</Typography></Box>
  );
}

export default UserPhotos;