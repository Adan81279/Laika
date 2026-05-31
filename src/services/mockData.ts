// src/services/mockData.ts
import { Event, Artist, Venue } from '../types/event.types';
import { User } from '../types/user.types';
import { MerchandiseItem, TicketTier } from '../types/ticket.types';
import { ROLES } from '../constants/roles';
import { TICKET_TYPES } from '../constants/ticketTypes';
import { colors } from '../theme/colors';

export const MOCK_ARTISTS: Artist[] = [
  {
    id: 'a1',
    name: 'Bad Bunny',
    genre: 'latin',
    imageUrl: 'https://picsum.photos/seed/badbunny/300/300',
    bio: 'El artista más escuchado a nivel mundial, referente del trap y reggaetón.',
  },
  {
    id: 'a2',
    name: 'Dua Lipa',
    genre: 'pop',
    imageUrl: 'https://picsum.photos/seed/dualipa/300/300',
    bio: 'Pop star británica con influencias del disco y dance-pop moderno.',
  },
  {
    id: 'a3',
    name: 'Metallica',
    genre: 'rock',
    imageUrl: 'https://picsum.photos/seed/metallica/300/300',
    bio: 'Leyenda del metal con más de 40 años de trayectoria mundial.',
  },
  {
    id: 'a4',
    name: 'Calvin Harris',
    genre: 'electronic',
    imageUrl: 'https://picsum.photos/seed/calvinharris/300/300',
    bio: 'DJ y productor escocés, uno de los más influyentes del dance mundial.',
  },
  {
    id: 'a5',
    name: 'Natanael Cano',
    genre: 'regional',
    imageUrl: 'https://picsum.photos/seed/natanael/300/300',
    bio: 'Pionero del corrido tumbado, fusionando música regional con trap.',
  },
  {
    id: 'a6',
    name: 'Karol G',
    genre: 'latin',
    imageUrl: 'https://picsum.photos/seed/karolg/300/300',
    bio: 'La Bichota, artista colombiana líder del género urbano femenino.',
  },
  {
    id: 'a7',
    name: 'The Weeknd',
    genre: 'pop',
    imageUrl: 'https://picsum.photos/seed/weeknd/300/300',
    bio: 'Artista canadiense que fusiona R&B, synthpop y música alternativa.',
  },
  {
    id: 'a8',
    name: 'Marshmello',
    genre: 'electronic',
    imageUrl: 'https://picsum.photos/seed/marshmello/300/300',
    bio: 'DJ y productor conocido por mezclar EDM con pop y trap.',
  },
];

export const MOCK_VENUES: Venue[] = [
  {
    id: 'v1',
    name: 'Foro Sol',
    city: 'Ciudad de México',
    country: 'México',
    address: 'Viaducto Río de la Piedad s/n, Iztacalco',
    capacity: 65000,
  },
  {
    id: 'v2',
    name: 'Palacio de los Deportes',
    city: 'Ciudad de México',
    country: 'México',
    address: 'Av. Río Churubusco, Granjas México',
    capacity: 22000,
  },
  {
    id: 'v3',
    name: 'Estadio BBVA',
    city: 'Monterrey',
    country: 'México',
    address: 'Av. Pablo González, San Nicolás de los Garza',
    capacity: 53500,
  },
  {
    id: 'v4',
    name: 'Arena Guadalajara',
    city: 'Guadalajara',
    country: 'México',
    address: 'Av. Federalismo Norte 3000, Guadalajara',
    capacity: 16000,
  },
];

export const MOCK_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Bad Bunny: Nadie Sabe Lo Que Va a Pasar Mañana',
    description: 'El concierto más esperado del año. Bad Bunny regresa a México con su gira mundial, trayendo todos sus éxitos y sorpresas únicas. Una noche inolvidable de música urbana y espectáculo.',
    date: '2024-08-15T21:00:00',
    venue: MOCK_VENUES[0],
    artists: [MOCK_ARTISTS[0]],
    genres: ['latin'],
    imageUrl: 'https://picsum.photos/seed/event1/800/400',
    bannerUrl: 'https://picsum.photos/seed/event1banner/1200/600',
    isActive: true,
    isFeatured: true,
    tags: ['urbano', 'reggaeton', 'trap', 'latinx'],
    createdAt: '2024-01-10',
  },
  {
    id: 'e2',
    title: 'Dua Lipa: Future Nostalgia Tour',
    description: 'La reina del pop moderno llega al Foro Sol con su espectacular tour "Future Nostalgia". Luces, bailarines y los mejores éxitos del disco y dance-pop.',
    date: '2024-09-22T20:30:00',
    venue: MOCK_VENUES[1],
    artists: [MOCK_ARTISTS[1]],
    genres: ['pop'],
    imageUrl: 'https://picsum.photos/seed/event2/800/400',
    bannerUrl: 'https://picsum.photos/seed/event2banner/1200/600',
    isActive: true,
    isFeatured: true,
    tags: ['pop', 'dance', 'disco', 'internacional'],
    createdAt: '2024-01-15',
  },
  {
    id: 'e3',
    title: 'Metallica: M72 World Tour',
    description: 'La leyenda del metal regresa con su histórico M72 World Tour. Setlist rotativo, producción épica y más de 3 horas de música en vivo.',
    date: '2024-10-05T19:00:00',
    venue: MOCK_VENUES[2],
    artists: [MOCK_ARTISTS[2]],
    genres: ['rock'],
    imageUrl: 'https://picsum.photos/seed/event3/800/400',
    bannerUrl: 'https://picsum.photos/seed/event3banner/1200/600',
    isActive: true,
    isFeatured: false,
    tags: ['metal', 'rock', 'clasico', 'internacional'],
    createdAt: '2024-01-20',
  },
  {
    id: 'e4',
    title: 'Electronic Vibes Festival',
    description: 'El festival de música electrónica más grande de México. Calvin Harris y Marshmello encabezan un lineup épico de 12 horas de música no stop.',
    date: '2024-11-16T18:00:00',
    venue: MOCK_VENUES[0],
    artists: [MOCK_ARTISTS[3], MOCK_ARTISTS[7]],
    genres: ['electronic'],
    imageUrl: 'https://picsum.photos/seed/event4/800/400',
    bannerUrl: 'https://picsum.photos/seed/event4banner/1200/600',
    isActive: true,
    isFeatured: true,
    tags: ['edm', 'festival', 'electronica', 'djs'],
    createdAt: '2024-02-01',
  },
  {
    id: 'e5',
    title: 'Karol G: Mañana Será Bonito Tour',
    description: 'La Bichota presenta en México su tour más ambicioso. Efectos especiales, trajes únicos y todos los hits que la hicieron la artista del año.',
    date: '2024-12-07T21:00:00',
    venue: MOCK_VENUES[1],
    artists: [MOCK_ARTISTS[5]],
    genres: ['latin'],
    imageUrl: 'https://picsum.photos/seed/event5/800/400',
    bannerUrl: 'https://picsum.photos/seed/event5banner/1200/600',
    isActive: true,
    isFeatured: false,
    tags: ['reggaeton', 'pop latino', 'urbano'],
    createdAt: '2024-02-10',
  },
  {
    id: 'e6',
    title: 'The Weeknd: After Hours Til Dawn Tour',
    description: 'Abel Tesfaye presenta la continuación de su épico tour. Una experiencia audiovisual única que mezcla sus mejores éxitos de toda su carrera.',
    date: '2024-09-10T20:00:00',
    venue: MOCK_VENUES[3],
    artists: [MOCK_ARTISTS[6]],
    genres: ['pop'],
    imageUrl: 'https://picsum.photos/seed/event6/800/400',
    bannerUrl: 'https://picsum.photos/seed/event6banner/1200/600',
    isActive: true,
    isFeatured: false,
    tags: ['rnb', 'pop', 'synthpop'],
    createdAt: '2024-02-15',
  },
  {
    id: 'e7',
    title: 'Natanael Cano: Corridos Power',
    description: 'El creador del corrido tumbado presenta su show más grande. Colaboraciones sorpresa y los temas que definieron una generación.',
    date: '2024-08-30T21:30:00',
    venue: MOCK_VENUES[2],
    artists: [MOCK_ARTISTS[4]],
    genres: ['regional'],
    imageUrl: 'https://picsum.photos/seed/event7/800/400',
    bannerUrl: 'https://picsum.photos/seed/event7banner/1200/600',
    isActive: true,
    isFeatured: false,
    tags: ['corrido', 'regional mexicano', 'trap'],
    createdAt: '2024-02-20',
  },
  {
    id: 'e8',
    title: 'Urban Collab Night: Bad Bunny × Karol G',
    description: 'La colaboración más esperada. Dos de los artistas más grandes del género urbano comparten escenario por primera vez en México.',
    date: '2024-12-31T22:00:00',
    venue: MOCK_VENUES[0],
    artists: [MOCK_ARTISTS[0], MOCK_ARTISTS[5]],
    genres: ['latin'],
    imageUrl: 'https://picsum.photos/seed/event8/800/400',
    bannerUrl: 'https://picsum.photos/seed/event8banner/1200/600',
    isActive: true,
    isFeatured: true,
    tags: ['colaboracion', 'urbano', 'nochevieja', 'especial'],
    ageRestriction: 18,
    createdAt: '2024-03-01',
  },
];

export const MOCK_TICKET_TIERS: Record<string, TicketTier[]> = {
  e1: [
    { type: TICKET_TYPES.GENERAL, name: 'General', description: 'Área abierta, máxima energía', price: 890, benefits: ['Área general', 'Food & drinks', 'Pantallas LED'], availability: 15000, maxPerPurchase: 10, color: colors.ticket.general, icon: '🎟️', requiresSeatSelection: false },
    { type: TICKET_TYPES.VIP, name: 'VIP', description: 'Asiento preferencial y acceso anticipado', price: 2400, originalPrice: 2800, benefits: ['Asiento VIP asignado', 'Acceso 1h antes', 'Bar VIP incluido', 'Meet & Greet'], availability: 2000, maxPerPurchase: 6, color: colors.ticket.vip, icon: '⭐', requiresSeatSelection: true },
    { type: TICKET_TYPES.PLATINUM, name: 'Platinum', description: 'La experiencia definitiva frente al escenario', price: 5500, benefits: ['Asiento premium', 'Lounge privado', 'Open bar premium', 'Meet & Greet VIP + foto', 'Kit mercancía', 'Estacionamiento'], availability: 500, maxPerPurchase: 4, color: colors.ticket.platinum, icon: '💎', requiresSeatSelection: true },
  ],
  e2: [
    { type: TICKET_TYPES.GENERAL, name: 'General', description: 'Baila sin parar en el área general', price: 1200, benefits: ['Área general', 'Zona dance', 'Barras de bebidas'], availability: 8000, maxPerPurchase: 10, color: colors.ticket.general, icon: '🎟️', requiresSeatSelection: false },
    { type: TICKET_TYPES.VIP, name: 'VIP', description: 'Vive el show en primera fila', price: 3200, benefits: ['Asiento VIP', 'Barra incluida', 'Acceso anticipado', 'Meet & Greet'], availability: 1500, maxPerPurchase: 6, color: colors.ticket.vip, icon: '⭐', requiresSeatSelection: true },
    { type: TICKET_TYPES.PLATINUM, name: 'Platinum', description: 'Backstage pass incluido', price: 7800, benefits: ['Asiento front row', 'Backstage pass', 'Open bar', 'Foto con Dua Lipa', 'Merch exclusiva'], availability: 200, maxPerPurchase: 2, color: colors.ticket.platinum, icon: '💎', requiresSeatSelection: true },
  ],
};

// Genera tiers por defecto para eventos sin configuración específica
MOCK_EVENTS.forEach(event => {
  if (!MOCK_TICKET_TIERS[event.id]) {
    MOCK_TICKET_TIERS[event.id] = [
      { type: TICKET_TYPES.GENERAL, name: 'General', description: 'Acceso al área general del evento', price: 750, benefits: ['Área general', 'Barras', 'Pantallas'], availability: 10000, maxPerPurchase: 10, color: colors.ticket.general, icon: '🎟️', requiresSeatSelection: false },
      { type: TICKET_TYPES.VIP, name: 'VIP', description: 'Zona preferencial con asiento', price: 2000, benefits: ['Asiento VIP', 'Barra incluida', 'Acceso anticipado'], availability: 1000, maxPerPurchase: 6, color: colors.ticket.vip, icon: '⭐', requiresSeatSelection: true },
      { type: TICKET_TYPES.PLATINUM, name: 'Platinum', description: 'Experiencia premium completa', price: 4500, benefits: ['Asiento premium', 'Open bar', 'Meet & Greet', 'Merch'], availability: 300, maxPerPurchase: 4, color: colors.ticket.platinum, icon: '💎', requiresSeatSelection: true },
    ];
  }
});

export const MOCK_MERCHANDISE: MerchandiseItem[] = [
  { id: 'm1', eventId: 'e1', name: 'Camiseta Bad Bunny Tour', description: 'Camiseta oficial del tour con diseño exclusivo', price: 650, imageUrl: 'https://picsum.photos/seed/merch1/300/300', stock: 200, sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], category: 'shirt' },
  { id: 'm2', eventId: 'e1', name: 'Poster Firmado', description: 'Poster A2 de colección con firma impresa', price: 450, imageUrl: 'https://picsum.photos/seed/merch2/300/300', stock: 100, category: 'poster' },
  { id: 'm3', eventId: 'e1', name: 'Gorra Snapback', description: 'Gorra bordada con logo del tour', price: 380, imageUrl: 'https://picsum.photos/seed/merch3/300/300', stock: 150, category: 'accessory' },
  { id: 'm4', eventId: 'e2', name: 'Camiseta Dua Lipa', description: 'Camiseta Future Nostalgia edición limitada', price: 720, imageUrl: 'https://picsum.photos/seed/merch4/300/300', stock: 180, sizes: ['XS', 'S', 'M', 'L', 'XL'], category: 'shirt' },
  { id: 'm5', eventId: 'e2', name: 'Tote Bag', description: 'Bolsa de tela con arte del tour', price: 280, imageUrl: 'https://picsum.photos/seed/merch5/300/300', stock: 250, category: 'accessory' },
  { id: 'm6', eventId: 'e3', name: 'Camiseta Metallica M72', description: 'Tour shirt oficial negra con artwork del album', price: 850, imageUrl: 'https://picsum.photos/seed/merch6/300/300', stock: 300, sizes: ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'], category: 'shirt' },
  { id: 'm7', eventId: 'e4', name: 'Pulsera LED Festival', description: 'Pulsera luminosa edición festival Electronic Vibes', price: 180, imageUrl: 'https://picsum.photos/seed/merch7/300/300', stock: 500, category: 'accessory' },
  { id: 'm8', eventId: 'e8', name: 'Kit Colaboración Especial', description: 'Set coleccionable Bad Bunny × Karol G NYE 2024', price: 1200, imageUrl: 'https://picsum.photos/seed/merch8/300/300', stock: 50, category: 'other' },
];

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Admin Sistema',
    email: 'admin@ticketmaster.mx',
    role: ROLES.ADMIN,
    phone: '+52 55 1234 5678',
    createdAt: '2024-01-01',
    isActive: true,
    purchaseHistory: [],
  },
  {
    id: 'u2',
    name: 'María González',
    email: 'maria@email.com',
    role: ROLES.USER,
    phone: '+52 55 9876 5432',
    createdAt: '2024-01-15',
    isActive: true,
    purchaseHistory: [
      { id: 'ph1', eventId: 'e1', eventName: 'Bad Bunny: Nadie Sabe...', ticketType: 'vip', quantity: 2, totalPrice: 4800, purchaseDate: '2024-02-01', status: 'confirmed', seatNumbers: ['A-12', 'A-13'] },
    ],
  },
  {
    id: 'u3',
    name: 'Carlos Mendoza',
    email: 'carlos@email.com',
    role: ROLES.USER,
    phone: '+52 81 2345 6789',
    createdAt: '2024-02-01',
    isActive: true,
    purchaseHistory: [
      { id: 'ph2', eventId: 'e3', eventName: 'Metallica: M72 World Tour', ticketType: 'general', quantity: 4, totalPrice: 3000, purchaseDate: '2024-02-15', status: 'confirmed' },
    ],
  },
  {
    id: 'u4',
    name: 'Sofía Ramírez',
    email: 'sofia@email.com',
    role: ROLES.USER,
    phone: '+52 33 3456 7890',
    createdAt: '2024-03-01',
    isActive: true,
    purchaseHistory: [],
  },
  {
    id: 'u5',
    name: 'Luis Torres',
    email: 'luis@email.com',
    role: ROLES.USER,
    phone: '+52 55 4567 8901',
    createdAt: '2024-03-10',
    isActive: false,
    purchaseHistory: [],
  },
];

// Credenciales mock para login
export const MOCK_CREDENTIALS = [
  { email: 'admin@ticketmaster.mx', password: 'admin123', userId: 'u1' },
  { email: 'maria@email.com', password: 'user123', userId: 'u2' },
  { email: 'carlos@email.com', password: 'user123', userId: 'u3' },
];
