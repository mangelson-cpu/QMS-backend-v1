import { Request, Response } from 'express';
import Guichet from '../models/Guichet';

export const getGuichets = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { agence_id } = req.query;
    const where: any = {};
    if (agence_id) where.agence_id = agence_id;

    const guichets = await Guichet.schema(schema).findAll({ where, order: [['nom_guichet', 'ASC']] });
    res.status(200).json({ guichets });
  } catch (error: any) {
    console.error('Erreur getGuichets:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const upsertGuichet = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { nom_guichet, appellation, agence_id } = req.body;
    if (!nom_guichet || !agence_id) { 
      res.status(400).json({ error: 'nom_guichet et agence_id sont requis' }); return; 
    }

    // Chercher s'il existe déjà
    const existing = await Guichet.schema(schema).findOne({ 
      where: { nom_guichet, agence_id } 
    });

    if (existing) {
      await existing.update({ appellation: appellation || null });
      res.status(200).json({ message: 'Guichet mis à jour', guichet: existing });
    } else {
      const guichet = await Guichet.schema(schema).create({ 
        nom_guichet, appellation: appellation || null, agence_id 
      });
      res.status(201).json({ message: 'Guichet créé', guichet });
    }
  } catch (error: any) {
    console.error('Erreur upsertGuichet:', error);
    res.status(500).json({ error: 'Erreur lors de l\'opération', details: error.message });
  }
};

export const deleteGuichet = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { nom_guichet, agence_id } = req.query;
    if (!nom_guichet || !agence_id) { 
      res.status(400).json({ error: 'nom_guichet et agence_id sont requis' }); return; 
    }

    const deleted = await Guichet.schema(schema).destroy({ 
      where: { nom_guichet: nom_guichet as string, agence_id: agence_id as string } 
    });
    if (deleted === 0) { res.status(404).json({ error: 'Guichet introuvable' }); return; }
    res.status(200).json({ message: 'Guichet réinitialisé' });
  } catch (error: any) {
    console.error('Erreur deleteGuichet:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression', details: error.message });
  }
};
