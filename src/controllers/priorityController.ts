import { Request, Response } from 'express';
import Priority from '../models/Priority';

export const getPriorities = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const priorities = await Priority.schema(schema).findAll({ order: [['valeur', 'ASC']] });
    res.status(200).json({ priorities });
  } catch (error: any) {
    console.error('Erreur getPriorities:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const createPriority = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { nom, valeur, couleur } = req.body;
    if (!nom) { res.status(400).json({ error: 'Le nom est requis' }); return; }
    const priority = await Priority.schema(schema).create({ nom, valeur, couleur });
    res.status(201).json({ message: 'Priorité créée', priority });
  } catch (error: any) {
    console.error('Erreur createPriority:', error);
    res.status(500).json({ error: 'Erreur lors de la création', details: error.message });
  }
};

export const updatePriority = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;
    const { nom, valeur, couleur } = req.body;
    const priority = await Priority.schema(schema).findByPk(id as string);
    if (!priority) { res.status(404).json({ error: 'Priorité introuvable' }); return; }
    await priority.update({ nom, valeur, couleur });
    res.status(200).json({ message: 'Priorité modifiée', priority });
  } catch (error: any) {
    console.error('Erreur updatePriority:', error);
    res.status(500).json({ error: 'Erreur lors de la modification', details: error.message });
  }
};

export const deletePriority = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;
    const priority = await Priority.schema(schema).findByPk(id as string);
    if (!priority) { res.status(404).json({ error: 'Priorité introuvable' }); return; }
    await priority.destroy();
    res.status(200).json({ message: 'Priorité supprimée' });
  } catch (error: any) {
    console.error('Erreur deletePriority:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression', details: error.message });
  }
};
