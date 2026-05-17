import { Request, Response, NextFunction } from 'express';
import Filiale from '../models/Filiale';

export const resolveTenant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let filialeId: string | undefined;

    // Si c'est un super_admin, on regarde le header x-filiale-id
    if (req.user && req.user.role === 'super_admin') {
      const headerFilialeId = req.headers['x-filiale-id'] as string;
      if (!headerFilialeId) {
        // Optionnel : ne pas bloquer si x-filiale-id n'est pas envoyé, juste continuer
        return next();
      }
      filialeId = headerFilialeId;
    } 
    // Sinon, on prend la filiale associée au compte (admin ou user)
    else if (req.user && req.user.filiale_id) {
      filialeId = req.user.filiale_id;
    } 
    else {
      res.status(403).json({ error: 'Aucune filiale associée à cet utilisateur' });
      return;
    }

    // On cherche le nom du schéma de cette filiale
    const filiale = await Filiale.findByPk(filialeId);
    if (!filiale) {
      res.status(404).json({ error: 'Filiale introuvable' });
      return;
    }

    // On injecte le nom du schéma dans la requête
    req.tenantSchema = filiale.schema_name;
    next();
  } catch (error) {
    console.error('Erreur resolveTenant:', error);
    res.status(500).json({ error: 'Erreur lors de la résolution de la filiale' });
  }
};
