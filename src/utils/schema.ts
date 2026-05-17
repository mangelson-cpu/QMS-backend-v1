import { sequelize } from "../config/db";
import Agence from "../models/Agence";
import Service from "../models/Service";
import SousService from "../models/SousService";
import Priority from "../models/Priority";
import Evaluation from "../models/Evaluation";
import Guichet from "../models/Guichet";
import Ticket from "../models/Ticket";
import GuichetService from "../models/GuichetService";
import ActiveGuichet from "../models/ActiveGuichet";
import AgencePriority from "../models/AgencePriority";
import AppSetting from "../models/AppSetting";
import AgenceSetting from "../models/AgenceSetting";

export const createSchemaForFiliale = async (schemaName: string) => {
    try {
        // 1. Créer le schéma PostgreSQL
        await sequelize.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
        console.log(`Schema "${schemaName}" created or already exists.`);

        // 2. Synchroniser chaque modèle spécifique dans ce schéma
        const models: any[] = [
            Agence,
            Service,
            SousService,
            Priority,
            Evaluation,
            Guichet,
            Ticket,
            GuichetService,
            ActiveGuichet,
            AgencePriority,
            AppSetting,
            AgenceSetting
        ];

        for (const model of models) {
            await model.schema(schemaName).sync({ alter: true });
        }

        console.log(`All tenant models synced to schema "${schemaName}".`);
    } catch (error) {
        console.error(`Error creating schema ${schemaName}:`, error);
        throw error;
    }
};
