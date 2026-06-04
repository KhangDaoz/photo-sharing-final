import React, { useEffect, useState } from "react";
import { List, ListItem, ListItemAvatar, ListItemText, Typography, Box } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [commentsData, userData] = await Promise.all([
          fetchModel(`/photos/commentsOfUser/${userId}`),
          fetchModel(`/user/${userId}`),
        ]);
        setComments(commentsData);
        if (userData) setUserName(`${userData.first_name} ${userData.last_name}`);
      } catch {}
    };
    load();
  }, [userId]);

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Comments by {userName || "..."}</Typography>
      {comments.length === 0 ? (
        <Typography variant="body2" color="textSecondary">No comments yet.</Typography>
      ) : (
        <List>
          {comments.map((c) => (
            <ListItem key={c._id} button onClick={() => navigate(`/photos/${c.photo_user_id}`)} divider sx={{ cursor: "pointer" }}>
              <ListItemAvatar>
                <img
                  src={`http://localhost:5001/images/${c.photo_file_name}`}
                  alt="thumbnail"
                  style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 4, marginRight: 8 }}
                />
              </ListItemAvatar>
              <ListItemText primary={c.comment} secondary={new Date(c.date_time).toLocaleString()} />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}

export default UserComments;
