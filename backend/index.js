import express from 'express';
import dbConnect from './db/dbConnect.js';
import userRoutes from './routes/user.route.js';
import photoRoutes from './routes/photo.route.js';
import adminRoutes from './routes/admin.route.js';
import dns from 'dns';
import cors from 'cors';
import path from 'path';

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();
app.use(express.json());
app.use(cors());
app.use('/images', express.static(path.resolve(process.cwd(), 'images')));
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/photos', photoRoutes);

app.get('/', (req, res) => {
  res.json("Server is running...");
})

await dbConnect();

app.listen(5001, () => {
  console.log('Server is running on http://localhost:5001/');
});