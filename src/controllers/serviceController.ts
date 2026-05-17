import { Request, Response } from 'express';
import Service from '../models/Service';
import SousService from '../models/SousService';

export const getServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const services = await Service.schema(schema).findAll({ 
      order: [['created_at', 'DESC']]
    });

    // Charger les sous-services séparément
    const sousServices = await SousService.schema(schema).findAll();

    // Associer les sous-services aux services en JS
    const servicesData = services.map(s => {
      const sData = s.toJSON() as any;
      sData.sous_service = sousServices
        .filter(ss => (ss as any).service_id === sData.id)
        .map(ss => ss.toJSON());
      return sData;
    });

    res.status(200).json({ services: servicesData });
  } catch (error: any) {
    console.error('Erreur getServices:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const createService = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { nom_service } = req.body;
    if (!nom_service) { res.status(400).json({ error: 'Le nom du service est requis' }); return; }
    const service = await Service.schema(schema).create({ nom_service });
    res.status(201).json({ message: 'Service créé avec succès', service });
  } catch (error: any) {
    console.error('Erreur createService:', error);
    res.status(500).json({ error: 'Erreur lors de la création', details: error.message });
  }
};

export const updateService = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;
    const { nom_service } = req.body;
    const service = await Service.schema(schema).findByPk(id as string);
    if (!service) { res.status(404).json({ error: 'Service introuvable' }); return; }
    await service.update({ nom_service });
    res.status(200).json({ message: 'Service modifié', service });
  } catch (error: any) {
    console.error('Erreur updateService:', error);
    res.status(500).json({ error: 'Erreur lors de la modification', details: error.message });
  }
};

export const deleteService = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;
    const service = await Service.schema(schema).findByPk(id as string);
    if (!service) { res.status(404).json({ error: 'Service introuvable' }); return; }
    await service.destroy();
    res.status(200).json({ message: 'Service supprimé' });
  } catch (error: any) {
    console.error('Erreur deleteService:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression', details: error.message });
  }
};

// === Sous-Services ===

export const getSousServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { serviceId } = req.params;
    const sousServices = await SousService.schema(schema).findAll({
      where: { service_id: serviceId },
      order: [['created_at', 'ASC']]
    });
    res.status(200).json({ sousServices });
  } catch (error: any) {
    console.error('Erreur getSousServices:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const createSousService = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { serviceId } = req.params;
    const { nom_sous_service } = req.body;
    if (!nom_sous_service) { res.status(400).json({ error: 'Le nom est requis' }); return; }
    const sousService = await SousService.schema(schema).create({ nom_sous_service, service_id: serviceId as string });
    res.status(201).json({ message: 'Sous-service créé', sousService });
  } catch (error: any) {
    console.error('Erreur createSousService:', error);
    res.status(500).json({ error: 'Erreur lors de la création', details: error.message });
  }
};

export const deleteSousService = async (req: Request, res: Response): Promise<void> => {
  try {
    const schema = req.tenantSchema!;
    const { id } = req.params;
    const ss = await SousService.schema(schema).findByPk(id as string);
    if (!ss) { res.status(404).json({ error: 'Sous-service introuvable' }); return; }
    await ss.destroy();
    res.status(200).json({ message: 'Sous-service supprimé' });
  } catch (error: any) {
    console.error('Erreur deleteSousService:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression', details: error.message });
  }
};
