import express from 'express';
import dbConnect from './db/dbConnect.js';
import dns from 'dns'

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();

app.get('/', (req, res) => {
  res.json("Server is running...");
})

await dbConnect();

app.listen(5001, () => {
  console.log('Server is running on http://localhost:5001/');
});