import React, { useEffect, useState } from "react";
import {
  List, Divider, Typography, Grid, Avatar, Card, CardHeader,
  CardMedia, CardContent, CardActions, TextField, Button, Box,
  Alert, Collapse, IconButton, Tooltip,
} from "@mui/material";
import { ChatBubbleOutline, Send, AccessTime, ExpandMore, ExpandLess } from "@mui/icons-material";
import "./styles.css";
import { useParams, Link, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserPhotos({ currentUser, advancedFeatures }) {
  const { userId, photoIndex: photoIndexParam } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [commentTexts, setCommentTexts] = useState({});
  const [commentErrors, setCommentErrors] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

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

  useEffect(() => { loadPhotosPage(); }, [userId]); // eslint-disable-line

  const handleCommentChange = (photoId, value) => {
    setCommentTexts((prev) => ({ ...prev, [photoId]: value }));
    setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));
  };

  const handleCommentSubmit = async (photoId) => {
    const commentText = commentTexts[photoId]?.trim();
    if (!commentText) {
      setCommentErrors((prev) => ({ ...prev, [photoId]: "Comment cannot be empty." }));
      return;
    }
    setCommentLoading((prev) => ({ ...prev, [photoId]: true }));
    try {
      const newComment = await fetchModel(`/photos/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: JSON.stringify({ comment: commentText }),
      });
      setPhotos((prev) =>
        prev.map((p) => p._id === photoId ? { ...p, comments: [...(p.comments || []), newComment] } : p)
      );
      setCommentTexts((prev) => ({ ...prev, [photoId]: "" }));
      setExpandedComments((prev) => ({ ...prev, [photoId]: true }));
      window.dispatchEvent(new CustomEvent("updateCounts"));
    } catch (err) {
      setCommentErrors((prev) => ({ ...prev, [photoId]: err.message || "Failed to post comment." }));
    } finally {
      setCommentLoading((prev) => ({ ...prev, [photoId]: false }));
    }
  };

  const toggleComments = (photoId) => {
    setExpandedComments((prev) => ({ ...prev, [photoId]: !prev[photoId] }));
  };

  const formatDate = (dt) => {
    try {
      return new Date(dt).toLocaleString("en-US", {
        month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
      });
    } catch { return dt; }
  };

  const getInitials = (firstName, lastName) => {
    return ((firstName?.[0] || "") + (lastName?.[0] || "")).toUpperCase() || "?";
  };

  const getAvatarColor = (name) => {
    const colors = ["#667eea", "#764ba2", "#f093fb", "#f5576c", "#4facfe", "#43e97b"];
    return colors[(name?.charCodeAt(0) || 0) % colors.length];
  };

  const linkToAuthor = user ? (
    <Link to={`/users/${user._id}`} style={{ textDecoration: "none", color: "inherit" }}>
      <Typography variant="subtitle1" fontWeight={700}>{`${user.first_name} ${user.last_name}`}</Typography>
    </Link>
  ) : (
    <Typography variant="body2">Loading...</Typography>
  );

  const photoIndex = photoIndexParam !== undefined ? Number(photoIndexParam) : 0;
  const totalPhotos = photos.length;

  const handleStepperNav = (newIndex) => navigate(`/photos/${userId}/${newIndex}`);

  const renderPhotoCard = (photo) => {
    const commentCount = photo.comments?.length || 0;
    const isExpanded = expandedComments[photo._id];

    return (
      <Card variant="outlined">
        <CardHeader
          avatar={<Avatar sx={{ bgcolor: getAvatarColor(user?.first_name) }}>{getInitials(user?.first_name, user?.last_name)}</Avatar>}
          title={linkToAuthor}
          subheader={
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <AccessTime sx={{ fontSize: 13, color: "text.secondary" }} />
              <Typography variant="caption" color="textSecondary">{formatDate(photo.date_time)}</Typography>
            </Box>
          }
        />
        <CardMedia component="img" image={`http://localhost:5001/images/${photo.file_name}`} alt="Photo" sx={{ maxHeight: 400, objectFit: "cover" }} />
        <CardActions>
          <Button
            size="small"
            startIcon={<ChatBubbleOutline />}
            onClick={() => toggleComments(photo._id)}
            endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
            sx={{ textTransform: "none" }}
          >
            {commentCount} {commentCount === 1 ? "Comment" : "Comments"}
          </Button>
        </CardActions>
        <CardContent sx={{ pt: 0 }}>
          <Collapse in={isExpanded}>
            {commentCount > 0 ? (
              <List disablePadding>
                {photo.comments.map((c, idx) => (
                  <Box key={c._id}>
                    <Box sx={{ display: "flex", gap: 1.5, py: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: getAvatarColor(c.user?.first_name) }}>
                        {getInitials(c.user?.first_name, c.user?.last_name)}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Link to={`/users/${c.user?._id}`} style={{ textDecoration: "none" }}>
                            <Typography variant="subtitle2" fontWeight={600} color="primary">
                              {`${c.user?.first_name || ""} ${c.user?.last_name || ""}`}
                            </Typography>
                          </Link>
                          <Typography variant="caption" color="textSecondary">{formatDate(c.date_time)}</Typography>
                        </Box>
                        <Typography variant="body2">{c.comment}</Typography>
                      </Box>
                    </Box>
                    {idx < commentCount - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="textSecondary" sx={{ py: 1, textAlign: "center" }}>
                No comments yet. Be the first!
              </Typography>
            )}
          </Collapse>

          {currentUser && (
            <Box sx={{ mt: 1.5 }}>
              <Divider sx={{ mb: 1.5 }} />
              {commentErrors[photo._id] && <Alert severity="error" sx={{ mb: 1, py: 0 }}>{commentErrors[photo._id]}</Alert>}
              <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: getAvatarColor(currentUser?.first_name), mt: 1 }}>
                  {getInitials(currentUser?.first_name, currentUser?.last_name)}
                </Avatar>
                <TextField
                  placeholder="Write a comment..."
                  value={commentTexts[photo._id] || ""}
                  onChange={(e) => handleCommentChange(photo._id, e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleCommentSubmit(photo._id); } }}
                  multiline maxRows={4} size="small" fullWidth variant="outlined"
                />
                <Tooltip title="Post comment (Enter)">
                  <span>
                    <IconButton
                      color="primary"
                      onClick={() => handleCommentSubmit(photo._id)}
                      disabled={!commentTexts[photo._id]?.trim() || commentLoading[photo._id]}
                    >
                      <Send />
                    </IconButton>
                  </span>
                </Tooltip>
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
