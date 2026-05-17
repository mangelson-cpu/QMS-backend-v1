import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';

export type TicketStatus = "waiting" | "ready" | "called" | "done" | "cancelled";

export interface TicketAttributes {
  id: string;
  numero_ticket: string;
  service_id: string;
  agence_id: string;
  nom_guichet?: string | null;
  user_id?: string | null;
  sous_service_id?: string | null;
  priority_id?: string | null;
  niveau: string;
  status: TicketStatus;
  date_debut?: Date | null;
  date_fin?: Date | null;
}

interface TicketCreationAttributes extends Optional<TicketAttributes, 'id' | 'status' | 'niveau'> {}

class Ticket extends Model<TicketAttributes, TicketCreationAttributes> implements TicketAttributes {
  public id!: string;
  public numero_ticket!: string;
  public service_id!: string;
  public agence_id!: string;
  public nom_guichet!: string | null;
  public user_id!: string | null;
  public sous_service_id!: string | null;
  public priority_id!: string | null;
  public niveau!: string;
  public status!: TicketStatus;
  public date_debut!: Date | null;
  public date_fin!: Date | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Ticket.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  numero_ticket: {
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
  },
  nom_guichet: {
    type: DataTypes.STRING,
    allowNull: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  sous_service_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  priority_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  niveau: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'normal'
  },
  status: {
    type: DataTypes.ENUM('waiting', 'ready', 'called', 'done', 'cancelled'),
    allowNull: false,
    defaultValue: 'waiting'
  },
  date_debut: {
    type: DataTypes.DATE,
    allowNull: true
  },
  date_fin: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'tickets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Ticket;
