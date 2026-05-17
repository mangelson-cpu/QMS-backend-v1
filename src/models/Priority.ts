import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface PriorityAttributes {
  id: string;
  nom: string;
  valeur: number;
  couleur: string;
  icone: string | null;
}

interface PriorityCreationAttributes extends Optional<PriorityAttributes, 'id'> {}

class Priority extends Model<PriorityAttributes, PriorityCreationAttributes> implements PriorityAttributes {
  public id!: string;
  public nom!: string;
  public valeur!: number;
  public couleur!: string;
  public icone!: string | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Priority.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  valeur: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  couleur: {
    type: DataTypes.STRING,
    allowNull: false
  },
  icone: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'priorities',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Priority;
