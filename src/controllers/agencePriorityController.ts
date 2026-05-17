import { Request, Response } from 'express';
import AgencePriority from '../models/AgencePriority';

export const getAgencePriorities = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { agence_id } = req.query;
    const where: any = {};
    if (agence_id) where.agence_id = agence_id;
    const data = await AgencePriority.schema(schema).findAll({ where });
    res.status(200).json({ agencePriorities: data });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const toggleAgencePriority = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { agence_id, priority_id, is_active } = req.body;
    // Chercher l'existant
    const existing = await AgencePriority.schema(schema).findOne({ where: { agence_id, priority_id } });
    if (existing) {
      await existing.update({ is_active });
      res.status(200).json({ message: 'Mis à jour', agencePriority: existing });
    } else {
      const created = await AgencePriority.schema(schema).create({ agence_id, priority_id, is_active: true });
      res.status(201).json({ message: 'Créé', agencePriority: created });
    }
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur', details: error.message });
  }
};
