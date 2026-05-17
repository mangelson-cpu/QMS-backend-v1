import { Request, Response } from 'express';
import Filiale from '../models/Filiale';

export const createFiliale = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nom_filiale } = req.body;

    if (!nom_filiale) {
      res.status(400).json({ error: 'Le nom de la filiale est requis' });
      return;
    }

    // On génère le nom du schéma à partir du nom de la filiale
    // "Baobab Paris" -> "baobab_paris"
    const schema_name = nom_filiale.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');

    // La création déclenchera automatiquement le hook afterCreate
    // qui s'occupe de créer le schéma et les tables!
    const filiale = await Filiale.create({ 
      nom: nom_filiale,
      schema_name 
    });
    res.status(201).json({
      message: 'Filiale créée avec succès, son schéma de base de données a été généré.',
      filiale
    });
  } catch (error: any) {
    console.error('Erreur createFiliale:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la filiale', details: error.message });
  }
};

export const getFiliales = async (req: Request, res: Response): Promise<void> => {
  try {
    const filiales = await Filiale.findAll({ order: [['createdAt', 'DESC']] });
    res.status(200).json({ filiales });
  } catch (error) {
    console.error('Erreur getFiliales:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des filiales' });
  }
};
