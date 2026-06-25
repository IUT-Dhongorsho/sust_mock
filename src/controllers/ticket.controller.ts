import type { Request, Response } from 'express';
import { triageTicket } from '../services/ticket.service';
import type { TicketRequest } from '../utils/types';

export const sortTicket = (req: Request, res: Response): any => {
  try {
    const ticketReq: TicketRequest = req.body;
    
    if (!ticketReq || !ticketReq.ticket_id || !ticketReq.message) {
      return res.status(400).json({ error: 'Missing required fields: ticket_id and message' });
    }

    const result = triageTicket(ticketReq);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error processing ticket:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
