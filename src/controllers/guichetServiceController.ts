import { Request, Response } from 'express';
import GuichetService from '../models/GuichetService';
import Agence from '../models/Agence';
import Service from '../models/Service';

export const getGuichetServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = (req as any).tenantSchema!;
    const { agence_id } = req.query;
    
    // 1. Récupérer les affectations
    const where: any = {};
    if (agence_id) where.agence_id = agence_id;
    const assignments = await GuichetService.schema(schema).findAll({ where });

    // 2. Récupérer les services et l'agence pour avoir les noms
    const [services, agence] = await Promise.all([
      Service.schema(schema).findAll(),
      agence_id ? Agence.schema(schema).findByPk(agence_id as string) : null
    ]);

    // 3. Associer manuellement en JS
    const data = assignments.map(a => {
      const aData = a.toJSON() as any;
      aData.service = services.find(s => s.id === aData.service_id);
      aData.agence = agence;
      return aData;
    });

    res.status(200).json({ guichetServices: data });
  } catch (error: any) {
    console.error('Erreur getGuichetServices:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const saveGuichetServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = (req as any).tenantSchema!;
    const { nom_guichet, agence_id, service_ids } = req.body;

    // Supprimer les anciennes affectations
    await GuichetService.schema(schema).destroy({ where: { nom_guichet, agence_id } });

    // Insérer les nouvelles
    if (service_ids && service_ids.length > 0) {
      const rows = service_ids.map((sid: string) => ({ nom_guichet, service_id: sid, agence_id }));
      await GuichetService.schema(schema).bulkCreate(rows);
    }

    res.status(200).json({ message: 'Affectations enregistrées' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur', details: error.message });
  }
};

export const deleteGuichetServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = (req as any).tenantSchema!;
    const { nom_guichet, agence_id } = req.query;
    await GuichetService.schema(schema).destroy({ where: { nom_guichet: nom_guichet as string, agence_id: agence_id as string } });
    res.status(200).json({ message: 'Affectations supprimées' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur', details: error.message });
  }
};
