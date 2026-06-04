import express from 'express';
import Photo from '../models/photo.model.js';
import User from '../models/user.model.js';
import mongoose from 'mongoose';
import { uploadImages } from '../middlewares/upload.middleware.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.get('/photosOfUser/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if(!user) {
      return res.status(400).json({message: 'Use not found'});
    }

    const photos = await Photo.find({user_id: userId});

    const commentUserIds = new Set();
    photos.forEach(photo => {
      if(photo.comments) {
        photo.comments.forEach(comment => {
          commentUserIds.add(comment.user_id.toString());
        })
      }
    })
    
    const userMap = {};
    for(const userId of commentUserIds) {
      const u = await User.findById(userId);
      if(u) {
        userMap[userId] = {
          _id: userId,
          first_name: u.first_name,
          last_name: u.last_name
        };
      }
    }

    const data = photos.map(photo => ({
      _id: photo._id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      user_id: photo.user_id,
      comments: photo.comments.map(comment => ({
        _id: comment._id,
        comment: comment.comment,
        date_time: comment.date_time,
        user: userMap[comment.user_id.toString()] || {
          _id: comment.user_id,
          first_name: null,
          last_name: null
        }
      }))
    }))
    res.json(data);
  }
  catch(error) {
    console.log(error);
    res.status(500).json({message: 'Failed to get photos for user'});
  }
});

router.post('/commentsOfPhoto/:photo_id', verifyToken, async(req, res) => {
  const photo_id = req.params.photo_id;
  const comment = req.body.comment;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: "Comment cannot be empty" });
  }

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(404).json({ error: "Photo not found" });
    }

    const newComment = {
      comment: comment.trim(),
      date_time: new Date(),
      user_id: req.user._id
    }

    photo.comments.push(newComment);
    await photo.save();

    // Return the new comment with user info
    const user = await User.findById(req.user._id, { password: 0, login_name: 0 });
    const savedComment = photo.comments[photo.comments.length - 1];

    res.status(201).json({
      _id: savedComment._id,
      comment: savedComment.comment,
      date_time: savedComment.date_time,
      user: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    });
  }
  catch(error) {
    console.log(error.message);
    res.status(500).json({message: 'Commnet failed'});
  }
});

router.post('/new', verifyToken, uploadImages.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const newPhoto = new Photo({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.user._id,
      comments: []
    });

    await newPhoto.save();

    res.status(201).json({
      _id: newPhoto._id,
      file_name: newPhoto.file_name,
      date_time: newPhoto.date_time,
      user_id: newPhoto.user_id,
      comments: [],
    });
  }
  catch(error) {
    console.log(error.message);
    res.status(500).json({ message: 'Upload failed' });
  }
});

router.get('/stats', verifyToken, async (req, res) => {
  try {
    const photoCounts = await Photo.aggregate([
      { $group: { _id: "$user_id", photoCount: { $sum: 1 } } },
    ]);

    const commentCounts = await Photo.aggregate([
      { $unwind: { path: "$comments", preserveNullAndEmptyArrays: false } },
      { $group: { _id: "$comments.user_id", commentCount: { $sum: 1 } } },
    ]);

    const photoMap = {};
    const commentMap = {};
    photoCounts.forEach((p) => {
      photoMap[p._id.toString()] = p.photoCount;
    });
    commentCounts.forEach((c) => {
      commentMap[c._id.toString()] = c.commentCount;
    });

    const users = await User.find({}).select("_id");
    const stats = users.map((u) => ({
      _id: u._id,
      photo_count: photoMap[u._id.toString()] || 0,
      comment_count: commentMap[u._id.toString()] || 0,
    }));

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get stats', error: error.message });
  }
});

router.get('/commentsOfUser/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.params.id;
    const photos = await Photo.find({ 'comments.user_id': new mongoose.Types.ObjectId(userId) });

    const results = [];
    photos.forEach(photo => {
      photo.comments.forEach(c => {
        if (c.user_id.toString() === userId) {
          results.push({
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            photo_id: photo._id,
            photo_file_name: photo.file_name,
            photo_user_id: photo.user_id,
          });
        }
      });
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get comments for user' });
  }
});

export default router;