import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface AgencePriorityAttributes {
  id: string;
  agence_id: string;
  priority_id: string;
  is_active: boolean;
}

interface AgencePriorityCreationAttributes extends Optional<AgencePriorityAttributes, 'id' | 'is_active'> {}

class AgencePriority extends Model<AgencePriorityAttributes, AgencePriorityCreationAttributes> implements AgencePriorityAttributes {
  public id!: string;
  public agence_id!: string;
  public priority_id!: string;
  public is_active!: boolean;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

AgencePriority.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  agence_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  priority_id: {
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
  tableName: 'agence_priorities',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default AgencePriority;
