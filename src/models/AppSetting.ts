import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface AppSettingAttributes {
  id: string;
  key: string;
  value: string;
}

interface AppSettingCreationAttributes extends Optional<AppSettingAttributes, 'id'> {}

class AppSetting extends Model<AppSettingAttributes, AppSettingCreationAttributes> implements AppSettingAttributes {
  public id!: string;
  public key!: string;
  public value!: string;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

AppSetting.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  key: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'app_settings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default AppSetting;
