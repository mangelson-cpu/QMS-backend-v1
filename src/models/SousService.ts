import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface SousServiceAttributes {
  id: string;
  nom_sous_service: string;
  service_id: string;
}

interface SousServiceCreationAttributes extends Optional<SousServiceAttributes, 'id'> {}

class SousService extends Model<SousServiceAttributes, SousServiceCreationAttributes> implements SousServiceAttributes {
  public id!: string;
  public nom_sous_service!: string;
  public service_id!: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

SousService.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom_sous_service: {
    type: DataTypes.STRING,
    allowNull: false
  },
  service_id: {
    type: DataTypes.UUID,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'sous_services',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default SousService;
