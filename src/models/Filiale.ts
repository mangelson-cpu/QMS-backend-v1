import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/db';
import { createSchemaForFiliale } from '../utils/schema';

export interface FilialeAttributes {
  id: string;
  nom: string;
  adresse?: string | null;
  schema_name: string;
}

interface FilialeCreationAttributes extends Optional<FilialeAttributes, 'id'> {}

class Filiale extends Model<FilialeAttributes, FilialeCreationAttributes> implements FilialeAttributes {
  public id!: string;
  public nom!: string;
  public adresse!: string | null;
  public schema_name!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Filiale.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  adresse: {
    type: DataTypes.STRING,
    allowNull: true
  },
  schema_name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  }
}, {
  sequelize,
  tableName: 'filiales',
  schema: 'public',
  timestamps: true,
  hooks: {
    afterCreate: async (filiale: Filiale) => {
      // Lorsqu'une filiale est créée, on crée son schéma et ses tables
      await createSchemaForFiliale(filiale.schema_name);
    }
  }
});

export default Filiale;
