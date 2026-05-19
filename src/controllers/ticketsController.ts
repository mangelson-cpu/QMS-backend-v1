import { Request, Response } from 'express';
import Ticket from '../models/Ticket';
import Filiale from '../models/Filiale';
import Agence from '../models/Agence';
import Service from '../models/Service';
import Priority from '../models/Priority';
import SousService from '../models/SousService';
import User from '../models/User';
import Evaluation from '../models/Evaluation';

export const getTickets = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = (req as any).user;
    const schema = (req as any).tenantSchema;
    const { startDate, endDate, all } = req.query;

    const { Op } = await import('sequelize');
    const whereClause: any = {};

    if (all === 'true') {
      // Pas de filtre sur created_at
    } else if (startDate || endDate) {
      whereClause.created_at = {};
      if (startDate) {
        whereClause.created_at[Op.gte] = new Date(startDate as string);
      }
      if (endDate) {
        whereClause.created_at[Op.lte] = new Date(endDate as string);
      }
    } else {
      // Filtre par défaut : uniquement les tickets du jour (depuis minuit)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      whereClause.created_at = { [Op.gte]: today };
    }

    if (user.role === 'super_admin') {
      const filiales = await Filiale.findAll();
      let allTickets: any[] = [];

      for (const filiale of filiales) {
        try {
          const sch = filiale.schema_name;
          const [tickets, agences, services, priorities, sousServices, users, evaluations] = await Promise.all([
            Ticket.schema(sch).findAll({
              where: whereClause,
              order: [['created_at', 'DESC']]
            }),
            Agence.schema(sch).findAll(),
            Service.schema(sch).findAll(),
            Priority.schema(sch).findAll(),
            SousService.schema(sch).findAll(),
            User.findAll(),
            Evaluation.schema(sch).findAll()
          ]);

          const evaluationsData = evaluations.map(e => e.toJSON());

          const ticketsWithDetails = tickets.map(t => {
            const ticketData = t.toJSON();
            const service = services.find(s => s.id === ticketData.service_id);
            const priority = priorities.find(p => p.id === ticketData.priority_id);
            const sousService = sousServices.find(ss => ss.id === ticketData.sous_service_id);
            const agent = users.find(u => u.id === ticketData.user_id);
            const evaluation = evaluationsData.find(e => e.ticket_id === ticketData.id);

            if (evaluation) {
              console.log(`[DEBUG] Ticket ${ticketData.numero_ticket} has evaluation:`, evaluation);
            }

            return {
              ...ticketData,
              filiale_nom: filiale.nom,
              agence_nom: agences.find(a => a.id === ticketData.agence_id)?.nom || 'Inconnue',
              service: service ? { nom_service: service.nom_service } : null,
              priority: priority ? priority : null,
              sous_service: sousService ? { nom_sous_service: sousService.nom_sous_service } : null,
              agent_nom: agent ? agent.nom_user : null,
              evaluation_score: evaluation ? evaluation.note : null
            };
          });

          allTickets = [...allTickets, ...ticketsWithDetails];
        } catch (err) {
          console.warn(`Impossible de lire les tickets pour ${filiale.schema_name}`);
        }
      }

      res.status(200).json({ tickets: allTickets });
    } else {
      if (!schema) {
        res.status(400).json({ error: 'Schéma de filiale non identifié' });
        return;
      }

      const [tickets, agences, services, priorities, sousServices, users, evaluations] = await Promise.all([
        Ticket.schema(schema).findAll({
          where: whereClause,
          order: [['created_at', 'DESC']]
        }),
        Agence.schema(schema).findAll(),
        Service.schema(schema).findAll(),
        Priority.schema(schema).findAll(),
        SousService.schema(schema).findAll(),
        User.findAll(),
        Evaluation.schema(schema).findAll()
      ]);

      const evaluationsData = evaluations.map(e => e.toJSON());

      const ticketsWithDetails = tickets.map(t => {
        const ticketData = t.toJSON();
        const service = services.find(s => s.id === ticketData.service_id);
        const priority = priorities.find(p => p.id === ticketData.priority_id);
        const sousService = sousServices.find(ss => ss.id === ticketData.sous_service_id);
        const agent = users.find(u => u.id === ticketData.user_id);
        const evaluation = evaluationsData.find(e => e.ticket_id === ticketData.id);


        return {
          ...ticketData,
          agence_nom: agences.find(a => a.id === ticketData.agence_id)?.nom || 'Inconnue',
          service: service ? { nom_service: service.nom_service } : null,
          priority: priority ? priority : null,
          sous_service: sousService ? { nom_sous_service: sousService.nom_sous_service } : null,
          agent_nom: agent ? agent.nom_user : null,
          evaluation_score: evaluation ? evaluation.note : null
        };
      });

      res.status(200).json({ tickets: ticketsWithDetails });
    }
  } catch (error: any) {
    console.error('Erreur getTickets:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des tickets', details: error.message });
  }
};

export const updateTicketStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, nom_guichet, date_debut, date_fin, sous_service_id } = req.body;
    const schema = (req as any).tenantSchema;
    const userId = (req as any).user.id;

    if (!schema) {
      res.status(400).json({ error: 'Schéma manquant' });
      return;
    }

    const ticket = await Ticket.schema(schema).findByPk(id as string);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket introuvable' });
      return;
    }

    const updateData: any = { status };
    if (nom_guichet !== undefined) updateData.nom_guichet = nom_guichet;
    if (date_debut !== undefined) updateData.date_debut = date_debut;
    if (date_fin !== undefined) updateData.date_fin = date_fin;
    if (sous_service_id !== undefined) updateData.sous_service_id = sous_service_id;

    // Si on appelle le ticket, on lie l'utilisateur
    if (status === 'called' || status === 'ready') {
      updateData.user_id = userId;
    }

    await ticket.update(updateData);
    res.status(200).json({ message: 'Statut du ticket mis à jour', ticket });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const rappelTicket = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const schema = (req as any).tenantSchema;

    if (!schema) {
      res.status(400).json({ error: 'Schéma manquant' });
      return;
    }

    const ticket = await Ticket.schema(schema).findByPk(id as string);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket introuvable' });
      return;
    }

    // Forcer la mise à jour de la date pour que le frontend (polling) détecte le changement
    ticket.changed('updated_at', true);
    await ticket.save();

    res.status(200).json({ message: 'Rappel déclenché', ticket });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
