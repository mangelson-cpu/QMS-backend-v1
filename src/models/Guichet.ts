import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface GuichetAttributes {
  id: string;
  nom_guichet: string;
  appellation: string | null;
  agence_id: string;
}

interface GuichetCreationAttributes extends Optional<GuichetAttributes, 'id'> {}

class Guichet extends Model<GuichetAttributes, GuichetCreationAttributes> implements GuichetAttributes {
  public id!: string;
  public nom_guichet!: string;
  public appellation!: string | null;
  public agence_id!: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Guichet.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom_guichet: {
    type: DataTypes.STRING,
    allowNull: false
  },
  appellation: {
    type: DataTypes.STRING,
    allowNull: true
  },
  agence_id: {
    type: DataTypes.UUID,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'guichets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Guichet;
