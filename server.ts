import express from 'express';
import cors from 'cors';
import { config } from './src/config/env';
import ticketRouter from './src/routers/ticket.router';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/', ticketRouter);

const PORT = config.PORT;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});