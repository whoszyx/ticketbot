import { db } from '../database.js';
import { now } from '../../utils/time.js';

export const RatingRepository = {
  add(ticketId, userId, staffId, rating, feedback) {
    db.prepare(
      `INSERT INTO ticket_ratings (ticket_id, user_id, staff_id, rating, feedback, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(ticketId, userId, staffId, rating, feedback, now());
  },
  forTicket(ticketId) {
    return db.prepare(`SELECT * FROM ticket_ratings WHERE ticket_id = ?`).get(ticketId);
  }
};