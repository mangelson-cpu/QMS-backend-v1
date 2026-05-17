import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface AgenceAttributes {
  id: string;
  nom: string;
  adresse: string | null;
  slug?: string;
}

interface AgenceCreationAttributes extends Optional<AgenceAttributes, 'id'> {}

class Agence extends Model<AgenceAttributes, AgenceCreationAttributes> implements AgenceAttributes {
  public id!: string;
  public nom!: string;
  public adresse!: string | null;
  public slug!: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Agence.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  adresse: {
    type: DataTypes.STRING,
    allowNull: true
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'agences',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Agence;
