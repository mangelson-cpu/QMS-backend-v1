import { Request, Response } from 'express';
import Agence from '../models/Agence';
import AgenceSetting from '../models/AgenceSetting';
import bcrypt from 'bcryptjs';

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

export const updateKioskPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { password, agence_id } = req.body;
    
    // Déterminer l'agence cible
    let targetAgenceId = agence_id;
    if (req.user.role === 'admin') {
      targetAgenceId = req.user.agence_id;
    }

    if (!targetAgenceId) {
      res.status(400).json({ error: 'ID de l\'agence manquant' });
      return;
    }

    let hashedPassword = null;
    if (password && password.trim() !== '') {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Insérer ou mettre à jour le mot de passe dans agence_settings
    const [setting, created] = await AgenceSetting.schema(schema).findOrCreate({
      where: { agence_id: targetAgenceId },
      defaults: {
        agence_id: targetAgenceId,
        kiosk_password: hashedPassword
      }
    });

    if (!created) {
      await setting.update({ kiosk_password: hashedPassword });
    }

    res.status(200).json({
      message: hashedPassword ? 'Mot de passe de la borne mis à jour !' : 'Mot de passe supprimé (borne déverrouillée).',
      valid: true
    });

  } catch (error: any) {
    console.error('Erreur updateKioskPassword:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement du mot de passe', details: error.message });
  }
};

