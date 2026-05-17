import bcrypt from 'bcryptjs';
import User from '../models/User';

export const seedSuperAdmin = async () => {
    try {
        const superAdminExists = await User.findOne({ where: { email: 'super_admin@qms.com' } });

        if (!superAdminExists) {
            const hashedPassword = await bcrypt.hash('password123', 10);
            
            await User.create({
                nom_user: 'Super Admin',
                email: 'super_admin@qms.com',
                password: hashedPassword,
                role: 'super_admin',
                filiale_id: null,
                agence_id: null
            });

            console.log('Super admin created successfully.');
        } else {
            console.log('Super admin already exists.');
        }
    } catch (error) {
        console.error('Error seeding super admin:', error);
    }
};
