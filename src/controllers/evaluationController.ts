import { Request, Response } from 'express';
import Evaluation from '../models/Evaluation';
import Ticket from '../models/Ticket';

/**
 * GET /api/evaluations?ticket_numero=xxx
 * Retourne l'évaluation associée au numéro de ticket passé en query string.
 */
export const getEvaluationByTicket = async (req: Request, res: Response): Promise<void> => {
  try {
    const { ticket_numero, ticket_id } = req.query;
    const schema = (req as any).tenantSchema;

    if (!schema) {
      res.status(400).json({ error: 'Schéma de filiale non identifié' });
      return;
    }

    let targetTicketId = ticket_id as string | undefined;

    // Si on cherche par numéro de ticket, on résout l'id d'abord
    if (!targetTicketId && ticket_numero) {
      const ticket = await Ticket.schema(schema).findOne({
        where: { numero_ticket: ticket_numero as string }
      });
      if (!ticket) {
        res.status(200).json({ evaluation: null });
        return;
      }
      targetTicketId = ticket.id;
    }

    if (!targetTicketId) {
      res.status(400).json({ error: 'ticket_numero ou ticket_id requis' });
      return;
    }

    const evaluation = await Evaluation.schema(schema).findOne({
      where: { ticket_id: targetTicketId },
      order: [['created_at', 'DESC']]
    });

    res.status(200).json({ evaluation: evaluation ? evaluation.toJSON() : null });
  } catch (error: any) {
    console.error('Erreur getEvaluationByTicket:', error);
    res.status(500).json({ error: error.message });
  }
};
