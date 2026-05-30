import React, { useEffect, useState } from "react";
import {
  List,
  Divider,
  Typography,
  Grid,
  Avatar,
  Card,
  CardHeader,
  CardMedia,
  CardContent,
  CardActions,
  TextField,
  Button,
  Box,
  Alert,
  Collapse,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  ChatBubbleOutline,
  Send,
  AccessTime,
  ExpandMore,
  ExpandLess,
} from "@mui/icons-material";

import "./styles.css";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

/**
 * UserPhotos component — displays photos with comments and comment form.
 */
function UserPhotos({ refreshTrigger, currentUser }) {
  const { userId } = useParams();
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
    } catch (error) {
      console.error("Failed to fetch photos page data:", error);
      setUser(null);
      setPhotos([]);
    }
  };

  useEffect(() => {
    loadPhotosPage();
  }, [userId, refreshTrigger]); // eslint-disable-line

  const handleCommentChange = (photoId, value) => {
    setCommentTexts((prev) => ({ ...prev, [photoId]: value }));
    setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));
  };

  const handleCommentSubmit = async (photoId) => {
    const commentText = commentTexts[photoId]?.trim();
    if (!commentText) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: "Comment cannot be empty.",
      }));
      return;
    }

    setCommentLoading((prev) => ({ ...prev, [photoId]: true }));

    try {
      const newComment = await fetchModel(
        `/photos/commentsOfPhoto/${photoId}`,
        {
          method: "POST",
          body: JSON.stringify({ comment: commentText }),
        }
      );

      // Update photos state optimistically
      setPhotos((prev) =>
        prev.map((p) => {
          if (p._id === photoId) {
            return { ...p, comments: [...(p.comments || []), newComment] };
          }
          return p;
        })
      );
      setCommentTexts((prev) => ({ ...prev, [photoId]: "" }));
      // Auto expand comments
      setExpandedComments((prev) => ({ ...prev, [photoId]: true }));
    } catch (err) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: err.message || "Failed to post comment.",
      }));
    } finally {
      setCommentLoading((prev) => ({ ...prev, [photoId]: false }));
    }
  };

  const toggleComments = (photoId) => {
    setExpandedComments((prev) => ({ ...prev, [photoId]: !prev[photoId] }));
  };

  // Formatted date helper
  const formatDate = (dt) => {
    try {
      return new Date(dt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dt;
    }
  };

  // User initials helper
  const getInitials = (firstName, lastName) => {
    const f = firstName?.[0] || "";
    const l = lastName?.[0] || "";
    return (f + l).toUpperCase() || "?";
  };

  // Avatar color based on name
  const getAvatarColor = (name) => {
    const colors = [
      "#667eea",
      "#764ba2",
      "#f093fb",
      "#f5576c",
      "#4facfe",
      "#43e97b",
    ];
    const idx = (name?.charCodeAt(0) || 0) % colors.length;
    return colors[idx];
  };

  let linkToAuthor;
  if (user) {
    linkToAuthor = (
      <Link
        to={`/users/${user._id}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {`${user.first_name} ${user.last_name}`}
        </Typography>
      </Link>
    );
  } else {
    linkToAuthor = <Typography variant="body2">Loading...</Typography>;
  }

  return photos ? (
    <Box sx={{ p: 2 }}>
      <Grid justifyContent="center" container spacing={3}>
        {photos.map((photo) => {
          const commentCount = photo.comments?.length || 0;
          const isExpanded = expandedComments[photo._id];

          return (
            <Grid item xs={12} md={6} key={photo._id}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 3,
                  overflow: "hidden",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                  transition: "box-shadow 0.2s",
                  "&:hover": { boxShadow: "0 8px 30px rgba(0,0,0,0.12)" },
                }}
              >
                <CardHeader
                  avatar={
                    <Avatar
                      sx={{
                        bgcolor: getAvatarColor(user?.first_name),
                        fontWeight: 700,
                      }}
                    >
                      {getInitials(user?.first_name, user?.last_name)}
                    </Avatar>
                  }
                  title={linkToAuthor}
                  subheader={
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        mt: 0.3,
                      }}
                    >
                      <AccessTime
                        sx={{ fontSize: 13, color: "text.secondary" }}
                      />
                      <Typography variant="caption" color="textSecondary">
                        {formatDate(photo.date_time)}
                      </Typography>
                    </Box>
                  }
                />

                <CardMedia
                  component="img"
                  image={`https://ndrkvt-5001.csb.app/images/${photo.file_name}`}
                  alt="Photo"
                  sx={{ maxHeight: 400, objectFit: "cover" }}
                />

                <CardActions sx={{ px: 2, py: 1 }}>
                  <Button
                    size="small"
                    startIcon={<ChatBubbleOutline />}
                    onClick={() => toggleComments(photo._id)}
                    endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
                    sx={{ textTransform: "none", color: "text.secondary" }}
                  >
                    {commentCount} {commentCount === 1 ? "Comment" : "Comments"}
                  </Button>
                </CardActions>

                <CardContent sx={{ pt: 0 }}>
                  {/* Comment List */}
                  <Collapse in={isExpanded}>
                    {commentCount > 0 ? (
                      <List disablePadding>
                        {photo.comments.map((c, idx) => (
                          <Box key={c._id}>
                            <Box sx={{ display: "flex", gap: 1.5, py: 1.2 }}>
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  fontSize: 13,
                                  bgcolor: getAvatarColor(c.user?.first_name),
                                  flexShrink: 0,
                                }}
                              >
                                {getInitials(
                                  c.user?.first_name,
                                  c.user?.last_name
                                )}
                              </Avatar>
                              <Box sx={{ flex: 1 }}>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                  }}
                                >
                                  <Link
                                    to={`/users/${c.user?._id}`}
                                    style={{ textDecoration: "none" }}
                                  >
                                    <Typography
                                      variant="subtitle2"
                                      fontWeight={600}
                                      color="primary"
                                    >
                                      {`${c.user?.first_name || ""} ${
                                        c.user?.last_name || ""
                                      }`}
                                    </Typography>
                                  </Link>
                                  <Typography
                                    variant="caption"
                                    color="textSecondary"
                                  >
                                    {formatDate(c.date_time)}
                                  </Typography>
                                </Box>
                                <Typography
                                  variant="body2"
                                  color="text.primary"
                                  sx={{ mt: 0.2 }}
                                >
                                  {c.comment}
                                </Typography>
                              </Box>
                            </Box>
                            {idx < commentCount - 1 && <Divider />}
                          </Box>
                        ))}
                      </List>
                    ) : (
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ py: 1, textAlign: "center" }}
                      >
                        No comments yet. Be the first!
                      </Typography>
                    )}
                  </Collapse>

                  {/* Add Comment Form */}
                  {currentUser && (
                    <Box sx={{ mt: 1.5 }}>
                      <Divider sx={{ mb: 1.5 }} />
                      {commentErrors[photo._id] && (
                        <Alert severity="error" sx={{ mb: 1, py: 0 }}>
                          {commentErrors[photo._id]}
                        </Alert>
                      )}
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          alignItems: "flex-start",
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: 13,
                            bgcolor: getAvatarColor(currentUser?.first_name),
                            mt: 1,
                          }}
                        >
                          {getInitials(
                            currentUser?.first_name,
                            currentUser?.last_name
                          )}
                        </Avatar>
                        <TextField
                          placeholder="Write a comment..."
                          value={commentTexts[photo._id] || ""}
                          onChange={(e) =>
                            handleCommentChange(photo._id, e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleCommentSubmit(photo._id);
                            }
                          }}
                          multiline
                          maxRows={4}
                          size="small"
                          fullWidth
                          variant="outlined"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 3,
                              fontSize: 14,
                            },
                          }}
                        />
                        <Tooltip title="Post comment (Enter)">
                          <span>
                            <IconButton
                              color="primary"
                              onClick={() => handleCommentSubmit(photo._id)}
                              disabled={
                                !commentTexts[photo._id]?.trim() ||
                                commentLoading[photo._id]
                              }
                              sx={{ mt: 0.5 }}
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
            </Grid>
          );
        })}

        {photos.length === 0 && (
          <Grid item xs={12}>
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography variant="h6" color="textSecondary">
                No photos yet.
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  ) : (
    <Box sx={{ p: 4, textAlign: "center" }}>
      <Typography>Loading...</Typography>
    </Box>
  );
}

export default UserPhotos;
