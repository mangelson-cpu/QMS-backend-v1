import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface GuichetServiceAttributes {
  id: string;
  nom_guichet: string;
  service_id: string;
  agence_id: string;
}

interface GuichetServiceCreationAttributes extends Optional<GuichetServiceAttributes, 'id'> {}

class GuichetService extends Model<GuichetServiceAttributes, GuichetServiceCreationAttributes> implements GuichetServiceAttributes {
  public id!: string;
  public nom_guichet!: string;
  public service_id!: string;
  public agence_id!: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

GuichetService.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom_guichet: {
    type: DataTypes.STRING,
    allowNull: false
  },
  service_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  agence_id: {
    type: DataTypes.UUID,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'guichet_services',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default GuichetService;
