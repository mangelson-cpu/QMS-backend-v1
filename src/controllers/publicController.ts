import { Request, Response } from 'express';
import { Op } from 'sequelize';
import Ticket from '../models/Ticket';
import Filiale from '../models/Filiale';
import Agence from '../models/Agence';
import AppSetting from '../models/AppSetting';
import Service from '../models/Service';
import AgencePriority from '../models/AgencePriority';
import Priority from '../models/Priority';
import GuichetService from '../models/GuichetService';
import AgenceSetting from '../models/AgenceSetting';
import Evaluation from '../models/Evaluation';

export const resolveKioskBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    if (!slug) {
      res.status(400).json({ error: 'Slug manquant' });
      return;
    }

    // 1. Récupérer toutes les filiales (schéma public)
    const filiales = await Filiale.findAll();

    let targetAgence: any = null;
    let targetFiliale: any = null;

    // 2. Chercher l'agence dans chaque schéma de filiale
    for (const filiale of filiales) {
      const schema = filiale.schema_name;
      try {
        const agence = await Agence.schema(schema).findOne({
          where: { slug }
        });

        if (agence) {
          targetAgence = agence.toJSON();
          targetFiliale = filiale;
          break; // Trouvé !
        }
      } catch (err) {
        console.warn(`Erreur lors de la recherche dans le schéma ${schema}:`, err);
        continue;
      }
    }

    if (!targetAgence) {
      res.status(404).json({ error: 'Agence introuvable pour ce slug' });
      return;
    }

    // 3. Récupérer les paramètres de cette agence (Couleurs, Services, etc.)
    const schema = targetFiliale.schema_name;

    // Récupérer le thème, les priorités et les assignations de services en parallèle
    const [settings, agencePriorities, allPriorities, guichetServices, allServices] = await Promise.all([
      AppSetting.schema(schema).findAll(),
      AgencePriority.schema(schema).findAll({ where: { agence_id: targetAgence.id, is_active: true } }),
      Priority.schema(schema).findAll(),
      GuichetService.schema(schema).findAll({ where: { agence_id: targetAgence.id } }),
      Service.schema(schema).findAll()
    ]);

    // Filtrer pour n'avoir que les services qui sont réellement assignés à un guichet dans cette agence
    const assignedServiceIds = [...new Set(guichetServices.map((gs: any) => gs.service_id))];
    const activeServices = allServices.filter(s => assignedServiceIds.includes(s.id));

    const theme = {
      primary_color: settings.find(s => s.key === 'primary_color')?.value || '#8b5cf6',
      secondary_color: settings.find(s => s.key === 'secondary_color')?.value || '#d4145a'
    };

    // Associer manuellement les priorités
    const activePriorities = agencePriorities.map((ap: any) => {
      const p = allPriorities.find(p => p.id === ap.priority_id);
      return p ? p.toJSON() : null;
    }).filter(Boolean);

    res.status(200).json({
      agence: targetAgence,
      filiale_id: targetFiliale.id,
      schema_name: schema,
      theme,
      services: activeServices,
      priorities: activePriorities
    });

  } catch (error: any) {
    console.error('Erreur resolveKioskBySlug:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const generateTicketPublic = async (req: Request, res: Response): Promise<void> => {
  try {
    const { agence_id, service_id, priority_id, schema_name } = req.body;

    if (!agence_id || !service_id || !schema_name) {
      res.status(400).json({ error: 'Données manquantes' });
      return;
    }

    const schema = schema_name;

    // 1. Récupérer les infos nécessaires
    console.log('GenerateTicket: Fetching service and priority...', { service_id, priority_id, schema });
    const [service, priority] = await Promise.all([
      Service.schema(schema).findByPk(service_id),
      priority_id ? Priority.schema(schema).findByPk(priority_id) : null
    ]);

    if (!service) {
      console.warn('GenerateTicket: Service not found');
      res.status(404).json({ error: 'Service introuvable' });
      return;
    }

    // 2. Déterminer le préfixe
    const getPrefix = (name: string) => {
      const n = name.toLowerCase();
      if (n.includes('retrait')) return 'R';
      if (n.includes('depot') || n.includes('dépôt')) return 'D';
      if (n.includes('information')) return 'I';
      if (n.includes('compte')) return 'O';
      return 'T';
    };
    const prefix = getPrefix(service.nom_service);
    console.log('GenerateTicket: Prefix determined:', prefix);

    // 3. Calculer le numéro
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log('GenerateTicket: Counting today\'s tickets...');
    const count: any = await Ticket.schema(schema).count({
      where: {
        agence_id: agence_id,
        numero_ticket: { [Op.like]: `${prefix}%` } as any,
        created_at: { [Op.gte]: today } as any
      } as any
    });

    const nextNum = (typeof count === 'number' ? count : 0) + 1;
    const numeroTicket = `${prefix}${String(nextNum).padStart(3, '0')}`;
    console.log('GenerateTicket: New ticket number:', numeroTicket);

    // 4. Créer le ticket
    console.log('GenerateTicket: Inserting ticket into DB...');
    const ticket = await Ticket.schema(schema).create({
      numero_ticket: numeroTicket,
      agence_id: agence_id,
      service_id: service_id,
      priority_id: (priority_id && priority_id !== '') ? priority_id : null,
      status: 'waiting',
      niveau: priority ? (priority as any).nom : 'normal'
    });

    // 5. Calculer le nombre de personnes avant vous (avec priorité)
    // Logique : un ticket est "avant moi" si :
    //   - Sa priorité a une valeur INFÉRIEURE (= priorité plus haute, ex VIP=1 avant Normal=3)
    //   - OU même valeur de priorité mais créé AVANT moi
    console.log('GenerateTicket: Calculating people waiting (with priority)...');
    let peopleWaiting = 0;
    try {
      const myPriorityValeur = priority ? (priority as any).valeur ?? 999 : 999;
      const myCreatedAt = (ticket as any).created_at || (ticket as any).createdAt;

      // Récupérer tous les tickets en attente de l'agence aujourd'hui (sauf le mien)
      const [waitingTickets, allPriorities] = await Promise.all([
        Ticket.schema(schema).findAll({
          where: {
            agence_id,
            status: 'waiting',
            id: { [Op.ne]: ticket.id } as any,
            created_at: { [Op.gte]: today } as any
          } as any
        }),
        Priority.schema(schema).findAll()
      ]);

      // Map priorityId → valeur pour jointure rapide en mémoire
      const priorityValeurMap: Record<string, number> = {};
      allPriorities.forEach((p: any) => {
        priorityValeurMap[p.id] = p.valeur ?? 999;
      });

      peopleWaiting = waitingTickets.filter((t: any) => {
        const tJson = t.toJSON ? t.toJSON() : t;
        const tCreatedAt = tJson.created_at || tJson.createdAt;

        // Valeur de la priorité de l'autre ticket (plus basse = plus haute priorité)
        const tValeur = tJson.priority_id ? (priorityValeurMap[tJson.priority_id] ?? 999) : 999;

        // Règle 1 : priorité plus haute (valeur plus basse) → passe avant peu importe l'heure
        if (tValeur < myPriorityValeur) return true;

        // Règle 2 : même priorité → celui créé avant passe avant
        if (tValeur === myPriorityValeur) {
          const timeT = new Date(tCreatedAt).getTime();
          const timeMe = new Date(myCreatedAt).getTime();
          if (timeT < timeMe) return true;
          // Tiebreak : même milliseconde → comparer le numéro de ticket
          if (timeT === timeMe && tJson.numero_ticket < (ticket as any).numero_ticket) return true;
        }

        return false;
      }).length;

      console.log(`[PEOPLE WAITING] Ma priorité valeur=${myPriorityValeur} | Tickets en attente: ${waitingTickets.length} | Avant moi: ${peopleWaiting}`);
    } catch (e) {
      console.error('Non-critical error calculating people waiting:', e);
    }

    const ticketData = {
      ...ticket.toJSON(),
      service: { nom_service: service.nom_service }
    };

    console.log('GenerateTicket: Success!', { numeroTicket, peopleWaiting });
    res.status(201).json({
      ticket: ticketData,
      serviceName: service.nom_service,
      priorityName: priority ? (priority as any).nom : 'Normal',
      peopleWaiting: typeof peopleWaiting === 'number' ? peopleWaiting : 0
    });

  } catch (error: any) {
    console.error('CRITICAL ERROR in generateTicketPublic:', error);
    res.status(500).json({ error: 'Erreur lors de la génération du ticket', details: error.message });
  }
};

export const verifyKioskPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { agence_id, password, schema_name } = req.body;

    if (!agence_id || !schema_name) {
      res.status(400).json({ error: 'Données manquantes' });
      return;
    }

    // Récupérer le réglage de l'agence
    const setting = await AgenceSetting.schema(schema_name).findOne({
      where: { agence_id }
    });

    // Si pas de mot de passe défini en base, on autorise tout
    if (!setting || !setting.kiosk_password || setting.kiosk_password.trim() === '') {
      res.status(200).json({ valid: true });
      return;
    }

    // Sinon on vérifie la correspondance (supporte bcrypt et le clair)
    let isValid = false;
    const storedPassword = setting.kiosk_password;
    if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$') || storedPassword.startsWith('$2y$')) {
      const bcrypt = require('bcryptjs');
      isValid = await bcrypt.compare(password, storedPassword);
    } else {
      isValid = storedPassword === password;
    }
    res.status(200).json({ valid: isValid });

  } catch (error: any) {
    console.error('Erreur verifyKioskPassword:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getEcranDataBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    if (!slug) {
      res.status(400).json({ error: 'Slug manquant' });
      return;
    }

    // 1. Trouver le schéma à partir du slug
    const filiales = await Filiale.findAll();
    let targetAgence: any = null;
    let targetSchema: string | null = null;

    for (const filiale of filiales) {
      const schema = filiale.schema_name;
      try {
        const agence = await Agence.schema(schema).findOne({ where: { slug } });
        if (agence) {
          targetAgence = agence.toJSON();
          targetSchema = schema;
          break;
        }
      } catch (err) {
        continue;
      }
    }

    if (!targetAgence || !targetSchema) {
      res.status(404).json({ error: 'Agence introuvable' });
      return;
    }

    // 2. Fetch Tickets of the day
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tickets = await Ticket.schema(targetSchema).findAll({
      where: {
        agence_id: targetAgence.id,
        created_at: { [Op.gte]: today } as any
      } as any,
      order: [['created_at', 'ASC']]
    });

    // 3. Fetch Priorities to enrich tickets
    const priorities = await Priority.schema(targetSchema).findAll();
    const prioritiesMap: any = {};
    priorities.forEach(p => {
      prioritiesMap[p.id] = p.toJSON();
    });

    const enrichedTickets = tickets.map(t => {
      const ticketJson = t.toJSON();
      return {
        ...ticketJson,
        priority: ticketJson.priority_id ? prioritiesMap[ticketJson.priority_id] : null
      };
    });

    // 4. Fetch Guichet Appellations
    // We import Guichet dynamically or statically. Since we might not have imported it:
    const GuichetModel = require('../models/Guichet').default;
    const guichets = await GuichetModel.schema(targetSchema).findAll({
      where: { agence_id: targetAgence.id }
    });

    const guichetAppellations: any = {};
    guichets.forEach((g: any) => {
      if (g.appellation) guichetAppellations[g.nom_guichet] = g.appellation;
    });

    // 5. Fetch Theme settings
    const AppSettingModel = require('../models/AppSetting').default;
    const settings = await AppSettingModel.schema(targetSchema).findAll();
    const themeSettings: any = {};
    settings.forEach((s: any) => {
      if (s.key === 'primary_color' || s.key === 'secondary_color') {
        themeSettings[s.key] = s.value;
      }
    });

    res.status(200).json({
      tickets: enrichedTickets,
      guichetAppellations,
      theme: themeSettings
    });

  } catch (error: any) {
    console.error('Erreur getEcranDataBySlug:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

/**
 * POST /api/public/satisfaction
 * Body: { agence_id, nom_guichet, score, device_id? }
 * 
 * Trouve le ticket actuellement en statut "called" pour ce guichet,
 * puis enregistre une évaluation de satisfaction liée à ce ticket.
 */
export const submitSatisfaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { agence_id, nom_guichet, score, device_id } = req.body;

    if (!agence_id || !nom_guichet || score === undefined) {
      res.status(400).json({ error: 'agence_id, nom_guichet et score sont requis' });
      return;
    }

    const note = Number(score);
    if (isNaN(note) || note < 1 || note > 5) {
      res.status(400).json({ error: 'Le score doit être un entier entre 1 et 5' });
      return;
    }

    // 1. Trouver la filiale à partir de l'agence_id
    const filiales = await Filiale.findAll();
    let targetSchema: string | null = null;

    for (const filiale of filiales) {
      const schema = filiale.schema_name;
      try {
        const agence = await Agence.schema(schema).findByPk(agence_id);
        if (agence) {
          targetSchema = schema;
          break;
        }
      } catch (_) { /* schéma inexistant, on continue */ }
    }

    if (!targetSchema) {
      res.status(404).json({ error: 'Agence introuvable' });
      return;
    }

    // 2. Trouver le ticket actuellement "called" pour ce guichet
    const calledTicket = await Ticket.schema(targetSchema).findOne({
      where: {
        agence_id,
        nom_guichet,
        status: 'called'
      },
      order: [['updated_at', 'DESC']]
    });

    if (!calledTicket) {
      res.status(404).json({ error: 'Aucun ticket en cours d\'appel pour ce guichet' });
      return;
    }

    // 3. Créer l'évaluation dans le bon schéma
    const evaluation = await Evaluation.schema(targetSchema).create({
      ticket_id: calledTicket.id,
      note,
      device_id: device_id || null
    });

    res.status(201).json({
      message: 'Satisfaction enregistrée avec succès',
      evaluation: {
        id: evaluation.id,
        ticket_id: evaluation.ticket_id,
        note: evaluation.note,
        device_id: evaluation.device_id
      }
    });

  } catch (error: any) {
    console.error('Erreur submitSatisfaction:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};
