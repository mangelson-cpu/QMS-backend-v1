import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface AgenceSettingAttributes {
  id: string;
  agence_id: string;
  kiosk_password: string | null;
}

interface AgenceSettingCreationAttributes extends Optional<AgenceSettingAttributes, 'id'> {}

class AgenceSetting extends Model<AgenceSettingAttributes, AgenceSettingCreationAttributes> implements AgenceSettingAttributes {
  public id!: string;
  public agence_id!: string;
  public kiosk_password!: string | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

AgenceSetting.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  agence_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true
  },
  kiosk_password: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'agence_settings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default AgenceSetting;
