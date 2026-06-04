import React, { useEffect, useState } from "react";
import { Divider, List, ListItem, ListItemText, Chip, Box } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchModel("/user/list");
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };
    const loadCounts = async () => {
      try {
        const data = await fetchModel("/photos/stats");
        const map = {};
        data.forEach((c) => { map[c._id] = c; });
        setCounts(map);
      } catch (error) {
        console.error("Error fetching photo counts:", error);
      }
    };
    loadUsers();
    loadCounts();

    window.addEventListener("updateCounts", loadCounts);
    return () => {
      window.removeEventListener("updateCounts", loadCounts);
    };
  }, []);

  return (
    <div>
      <List component="nav">
        {users.map((user) => {
          const c = counts[user._id] || { photo_count: 0, comment_count: 0 };
          return (
            <React.Fragment key={user._id}>
              <ListItem to={`/users/${user._id}`} component={Link} divider button>
                <ListItemText primary={user.first_name} />
                <Box sx={{ display: "flex", gap: 0.5, ml: 1 }}>
                  <Chip label={c.photo_count} size="small" sx={{ bgcolor: "#4caf50", color: "white", fontWeight: 700 }} />
                  <Chip
                    label={c.comment_count} size="small" clickable
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/comments/${user._id}`); }}
                    sx={{ bgcolor: "#f44336", color: "white", fontWeight: 700, cursor: "pointer" }}
                  />
                </Box>
              </ListItem>
              <Divider />
            </React.Fragment>
          );
        })}
      </List>
    </div>
  );
}

export default UserList;
