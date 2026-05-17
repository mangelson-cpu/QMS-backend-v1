import { Request, Response } from 'express';
import ActiveGuichet from '../models/ActiveGuichet';

export const getActiveGuichets = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { agence_id } = req.query;
    const where: any = { is_active: true };
    if (agence_id) where.agence_id = agence_id;

    const activeGuichets = await ActiveGuichet.schema(schema).findAll({ where });
    res.status(200).json({ activeGuichets });
  } catch (error: any) {
    console.error('Erreur getActiveGuichets:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const lockGuichet = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { nom_guichet, agence_id, user_id } = req.body;

    if (!nom_guichet || !agence_id || !user_id) {
      res.status(400).json({ error: 'nom_guichet, agence_id et user_id sont requis' });
      return;
    }

    // 1. Vérifier si le guichet est déjà occupé par quelqu'un d'autre
    const existing = await ActiveGuichet.schema(schema).findOne({
      where: { nom_guichet, agence_id, is_active: true }
    });

    if (existing) {
      if (existing.user_id === user_id) {
        res.status(200).json({ message: 'Vous occupez déjà ce guichet', activeGuichet: existing });
        return;
      }
      res.status(409).json({ error: 'Ce guichet est déjà occupé par un autre agent' });
      return;
    }

    // 2. Vérifier si l'utilisateur occupe déjà UN AUTRE guichet et le libérer
    await ActiveGuichet.schema(schema).destroy({
        where: { user_id, agence_id }
    });

    // 3. Créer le nouveau verrou
    const activeGuichet = await ActiveGuichet.schema(schema).create({
      nom_guichet,
      agence_id,
      user_id,
      is_active: true
    });

    res.status(201).json({ message: 'Guichet verrouillé avec succès', activeGuichet });
  } catch (error: any) {
    console.error('Erreur lockGuichet:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const unlockGuichet = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { user_id, nom_guichet, agence_id } = req.query;

    const where: any = {};
    if (user_id) where.user_id = user_id;
    if (nom_guichet) where.nom_guichet = nom_guichet;
    if (agence_id) where.agence_id = agence_id;

    if (Object.keys(where).length === 0) {
      res.status(400).json({ error: 'Au moins un critère est requis (user_id ou nom_guichet)' });
      return;
    }

    await ActiveGuichet.schema(schema).destroy({ where });
    res.status(200).json({ message: 'Guichet libéré' });
  } catch (error: any) {
    console.error('Erreur unlockGuichet:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};
