import express from 'express';
import dbConnect from './db/dbConnect.js';
import userRoutes from './routes/user.route.js';
import photoRoutes from './routes/photo.route.js';
import dns from 'dns';

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();
app.use(express.json());
app.use('/user', userRoutes);
app.use('/photo', photoRoutes);

app.get('/', (req, res) => {
  res.json("Server is running...");
})

await dbConnect();

app.listen(5001, () => {
  console.log('Server is running on http://localhost:5001/');
});