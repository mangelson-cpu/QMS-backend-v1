import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface ActiveGuichetAttributes {
  id: string;
  nom_guichet: string;
  agence_id: string;
  user_id: string;
  is_active: boolean;
}

interface ActiveGuichetCreationAttributes extends Optional<ActiveGuichetAttributes, 'id' | 'is_active'> {}

class ActiveGuichet extends Model<ActiveGuichetAttributes, ActiveGuichetCreationAttributes> implements ActiveGuichetAttributes {
  public id!: string;
  public nom_guichet!: string;
  public agence_id!: string;
  public user_id!: string;
  public is_active!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

ActiveGuichet.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom_guichet: {
    type: DataTypes.STRING,
    allowNull: false
  },
  agence_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  sequelize,
  tableName: 'active_guichets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default ActiveGuichet;
