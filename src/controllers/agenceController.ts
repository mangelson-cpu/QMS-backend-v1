import { Request, Response } from 'express';
import Agence from '../models/Agence';

export const getAgences = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    // Sequelize: On force l'utilisation du schéma spécifique
    const agences = await Agence.schema(schema).findAll({ order: [['created_at', 'DESC']] });
    res.status(200).json({ agences });
  } catch (error) {
    console.error('Erreur getAgences:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des agences' });
  }
};

export const createAgence = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { nom, adresse, slug } = req.body;

    if (!nom) {
      res.status(400).json({ error: 'Le nom de l\'agence est requis' });
      return;
    }

    const agence = await Agence.schema(schema).create({ nom, adresse, slug });

    res.status(201).json({ message: 'Agence créée avec succès', agence });
  } catch (error: any) {
    console.error('Erreur createAgence:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'agence', details: error.message });
  }
};

export const updateAgence = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;
    const { nom, adresse, slug } = req.body;

    const agence = await Agence.schema(schema).findByPk(id as string);
    if (!agence) {
      res.status(404).json({ error: 'Agence introuvable' });
      return;
    }

    await agence.update({ nom, adresse, slug });

    res.status(200).json({ message: 'Agence modifiée avec succès', agence });
  } catch (error: any) {
    console.error('Erreur updateAgence:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'agence', details: error.message });
  }
};

export const deleteAgence = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;

    const agence = await Agence.schema(schema).findByPk(id as string);
    if (!agence) {
      res.status(404).json({ error: 'Agence introuvable' });
      return;
    }

    await agence.destroy();

    res.status(200).json({ message: 'Agence supprimée avec succès' });
  } catch (error: any) {
    console.error('Erreur deleteAgence:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'agence', details: error.message });
  }
};
