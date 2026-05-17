import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export interface EvaluationAttributes {
  id: string;
  note: number;
  commentaire?: string | null;
  ticket_id: string;
  device_id?: string | null;
}

interface EvaluationCreationAttributes extends Optional<EvaluationAttributes, 'id'> {}

class Evaluation extends Model<EvaluationAttributes, EvaluationCreationAttributes> implements EvaluationAttributes {
  public id!: string;
  public note!: number;
  public commentaire!: string | null;
  public ticket_id!: string;
  public device_id!: string | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Evaluation.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  note: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  commentaire: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ticket_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  device_id: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'evaluations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Evaluation;
