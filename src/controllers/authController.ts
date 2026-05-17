import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import User from '../models/User';
import Filiale from '../models/Filiale';
import { sequelize } from '../config/db';


// Association User -> Filiale
User.belongsTo(Filiale, { foreignKey: 'filiale_id', as: 'filiale' });

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email et mot de passe requis' });
      return;
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      res.status(404).json({ error: 'Utilisateur non trouvé' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      res.status(401).json({ error: 'Mot de passe incorrect' });
      return;
    }

    // Générer le token JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        filiale_id: user.filiale_id,
        agence_id: user.agence_id
      },
      process.env.JWT_SECRET as string,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        nom_user: user.nom_user,
        email: user.email,
        role: user.role,
        filiale_id: user.filiale_id,
        agence_id: user.agence_id
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la connexion' });
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      res.status(404).json({ error: 'Utilisateur introuvable' });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error('Get Me error:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { nom_user, email, old_password, new_password } = req.body;

    const user = await User.findByPk(userId);
    if (!user) { res.status(404).json({ error: 'Utilisateur introuvable' }); return; }

    // Vérifier l'ancien mot de passe si on veut changer le mdp
    if (new_password) {
      if (!old_password) { res.status(400).json({ error: 'Ancien mot de passe requis' }); return; }
      const isValid = await bcrypt.compare(old_password, user.password);
      if (!isValid) { res.status(401).json({ error: 'Ancien mot de passe incorrect' }); return; }
      user.password = await bcrypt.hash(new_password, 10);
    }

    if (nom_user) user.nom_user = nom_user;
    if (email) user.email = email;
    await user.save();

    res.status(200).json({ 
      message: 'Profil mis à jour avec succès', 
      user: { id: user.id, nom_user: user.nom_user, email: user.email, role: user.role } 
    });
  } catch (error: any) {
    console.error('UpdateProfile error:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nom_user, email, password, role, filiale_id, agence_id } = req.body;

    if (!nom_user || !email || !password) {
      res.status(400).json({ error: 'Nom, email et mot de passe requis' }); return;
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) { res.status(409).json({ error: 'Cet email est déjà utilisé' }); return; }

    let finalRole = role || 'user';
    let finalFilialeId = filiale_id;
    let finalAgenceId = agence_id;

    if (req.user.role === 'admin') {
      finalRole = 'user'; // L'admin ne peut créer que des 'user'
      finalFilialeId = req.user.filiale_id;
      finalAgenceId = req.user.agence_id || agence_id;
    } else if (req.user.role === 'super_admin') {
      if (role && !['super_admin', 'admin', 'user'].includes(role)) {
        res.status(400).json({ error: 'Rôle invalide' }); return;
      }
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ nom_user, email, password: hashed, role: finalRole, filiale_id: finalFilialeId, agence_id: finalAgenceId });

    res.status(201).json({ 
      message: 'Utilisateur créé avec succès',
      user: { id: user.id, nom_user: user.nom_user, email: user.email, role: user.role }
    });
  } catch (error: any) {
    console.error('CreateUser error:', error);
    res.status(500).json({ error: 'Erreur lors de la création', details: error.message });
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { nom_user, email, new_password, role, filiale_id, agence_id } = req.body;

    const user = await User.findByPk(id as string);
    if (!user) { res.status(404).json({ error: 'Utilisateur introuvable' }); return; }

    if (req.user.role === 'admin') {
      // Un admin ne peut pas modifier un super_admin ni un utilisateur d'une autre filiale
      if (user.role === 'super_admin') {
        res.status(403).json({ error: 'Accès refusé' });
        return;
      }
      if (user.filiale_id !== req.user.filiale_id) {
        res.status(403).json({ error: 'Cet utilisateur n\'appartient pas à votre filiale' });
        return;
      }
      // Un admin ne peut pas promouvoir en super_admin ou admin (seul 'user' est autorisé pour lui)
      if (role && role !== 'user') {
        res.status(403).json({ error: 'Un administrateur ne peut assigner que le rôle user' });
        return;
      }
    }

    if (nom_user) user.nom_user = nom_user;
    if (email) user.email = email;
    
    if (req.user.role === 'super_admin' && role) {
      user.role = role;
    } else if (req.user.role === 'admin' && role === 'user') {
      user.role = role;
    }

    if (req.user.role === 'super_admin') {
      if (filiale_id !== undefined) user.filiale_id = filiale_id;
      if (agence_id !== undefined) user.agence_id = agence_id;
    }

    if (new_password) {
      user.password = await bcrypt.hash(new_password, 10);
    }

    await user.save();
    res.status(200).json({ message: 'Utilisateur mis à jour' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    // Construction de la condition de filtre
    const whereCondition: any = {
      id: { [Op.ne]: req.user.id }
    };
    if (req.user.role === 'admin') {
      // L'admin ne voit que les membres de sa filiale
      whereCondition.filiale_id = req.user.filiale_id;
      // Et il ne voit pas les super_admin
      whereCondition.role = ['admin', 'user'];
    }

    // 1. Récupérer les users avec la filiale
    const users = await User.findAll({ 
      where: whereCondition,
      attributes: { exclude: ['password'] }, 
      order: [['createdAt', 'DESC']],
      include: [{ model: Filiale, as: 'filiale', attributes: ['id', 'nom', 'schema_name'] }]
    });

    // 2. Pour chaque user avec un agence_id, résoudre le nom de l'agence
    const usersData = await Promise.all(users.map(async (u) => {
      const userData = u.toJSON() as any;
      
      if (userData.agence_id && userData.filiale?.schema_name) {
        try {
          const [results] = await sequelize.query(
            `SELECT id, nom FROM "${userData.filiale.schema_name}".agences WHERE id = :agenceId LIMIT 1`,
            { replacements: { agenceId: userData.agence_id } }
          );
          if (results && (results as any[]).length > 0) {
            userData.agence = (results as any[])[0];
          }
        } catch { /* agence non trouvée */ }
      }
      
      return userData;
    }));

    res.status(200).json({ users: usersData });
  } catch (error: any) {
    console.error('getUsers error:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

