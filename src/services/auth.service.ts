// src/services/auth.service.ts
import { LoginCredentials, RegisterData, User } from '../types/user.types';
import { ROLES } from '../constants/roles';
import { MOCK_USERS, MOCK_CREDENTIALS } from './mockData';

let usersDB: User[] = [...MOCK_USERS];

export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    await new Promise(r => setTimeout(r, 800)); // Simula latencia de red
    const match = MOCK_CREDENTIALS.find(
      c => c.email === credentials.email && c.password === credentials.password
    );
    if (!match) throw new Error('Credenciales incorrectas. Verifica tu email y contraseña.');
    const user = usersDB.find(u => u.id === match.userId);
    if (!user) throw new Error('Usuario no encontrado.');
    if (!user.isActive) throw new Error('Tu cuenta está desactivada. Contacta al soporte.');
    return user;
  },

  async loginAsGuest(): Promise<User> {
    await new Promise(r => setTimeout(r, 400));
    return {
      id: 'guest',
      name: 'Invitado',
      email: '',
      role: ROLES.GUEST,
      createdAt: new Date().toISOString(),
      isActive: true,
      purchaseHistory: [],
    };
  },

  async register(data: RegisterData): Promise<User> {
    await new Promise(r => setTimeout(r, 1000));
    const existing = usersDB.find(u => u.email === data.email);
    if (existing) throw new Error('Este email ya está registrado.');
    const newUser: User = {
      id: `u${Date.now()}`,
      name: data.name,
      email: data.email,
      role: ROLES.USER,
      phone: data.phone,
      createdAt: new Date().toISOString(),
      isActive: true,
      purchaseHistory: [],
    };
    usersDB.push(newUser);
    return newUser;
  },

  async getUsers(): Promise<User[]> {
    await new Promise(r => setTimeout(r, 500));
    return [...usersDB];
  },

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    await new Promise(r => setTimeout(r, 600));
    const idx = usersDB.findIndex(u => u.id === id);
    if (idx === -1) throw new Error('Usuario no encontrado.');
    usersDB[idx] = { ...usersDB[idx], ...data };
    return usersDB[idx];
  },

  async deleteUser(id: string): Promise<void> {
    await new Promise(r => setTimeout(r, 500));
    usersDB = usersDB.filter(u => u.id !== id);
  },
};
