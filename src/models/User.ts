import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface UserAttributes {
  id: string;
  nom_user: string;
  email: string;
  password?: string;
  role: 'super_admin' | 'admin' | 'user';
  filiale_id?: string | null;
  agence_id?: string | null;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public nom_user!: string;
  public email!: string;
  public password!: string;
  public role!: 'super_admin' | 'admin' | 'user';
  public filiale_id!: string | null;
  public agence_id!: string | null;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom_user: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('super_admin', 'admin', 'user'),
    defaultValue: 'user'
  },
  filiale_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'filiales',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  },
  agence_id: {
    type: DataTypes.UUID,
    allowNull: true,
    // Pas de clé étrangère stricte ici car agences est dans un autre schéma dynamique
  }
}, {
  sequelize,
  tableName: 'users',
  schema: 'public',
  timestamps: true
});

export default User;
