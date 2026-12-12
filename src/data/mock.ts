export type Formation = {
  id: number;
  title: string;
  subject: string;
  level: string;
  teacher: string;
  price: number;
  rating: number;
  students: number;
  progress?: number;
  image: string;
};

export const formations: Formation[] = [
  { id: 1, title: "Mathématiques 3AC — Préparation intensive", subject: "Mathématiques", level: "3AC", teacher: "Yassine Amrani", price: 150, rating: 4.9, students: 1248, progress: 68, image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=80" },
  { id: 2, title: "Physique-Chimie Baccalauréat", subject: "Physique-Chimie", level: "2BAC", teacher: "Sara Benali", price: 200, rating: 4.8, students: 986, progress: 42, image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80" },
  { id: 3, title: "Anglais pratique — Niveau débutant", subject: "Langues", level: "Tous niveaux", teacher: "Adam Collins", price: 120, rating: 4.7, students: 1540, progress: 81, image: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=900&q=80" },
  { id: 4, title: "Python pour débutants", subject: "Informatique", level: "Collège", teacher: "Nadia El Mansouri", price: 180, rating: 4.9, students: 2130, progress: 55, image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80" },
  { id: 5, title: "Cybersécurité : les fondamentaux", subject: "Informatique", level: "Lycée", teacher: "Omar Kettani", price: 220, rating: 4.8, students: 742, image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80" },
  { id: 6, title: "SVT — Révision du Baccalauréat", subject: "SVT", level: "2BAC", teacher: "Meryem Idrissi", price: 160, rating: 4.6, students: 630, image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=900&q=80" },
  { id: 7, title: "Français : dissertation & argumentation", subject: "Français", level: "2BAC", teacher: "Hajar Tazi", price: 130, rating: 4.7, students: 890, image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80" },
  { id: 8, title: "Bases de données avec SQL", subject: "Informatique", level: "Universitaire", teacher: "Mehdi Alaoui", price: 240, rating: 4.9, students: 512, image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=900&q=80" },
  { id: 9, title: "Géographie du Maroc", subject: "Géographie", level: "3AC", teacher: "Imane Rafi", price: 0, rating: 4.5, students: 1840, image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&q=80" },
  { id: 10, title: "Réussir son Bac d'Économie", subject: "Economie", level: "2BAC", teacher: "Samir Chraibi", price: 190, rating: 4.8, students: 1064, image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=80" },
];

export const students = [
  { name: "Aya Bennani", level: "3AC", avatar: "https://i.pravatar.cc/96?img=47" },
  { name: "Youssef Karim", level: "2BAC", avatar: "https://i.pravatar.cc/96?img=12" },
  { name: "Inès Amrani", level: "1BAC", avatar: "https://i.pravatar.cc/96?img=32" },
  { name: "Adam El Idrissi", level: "3AC", avatar: "https://i.pravatar.cc/96?img=11" },
];

export const revenueData = [
  { month: "Jan", revenue: 8400 }, { month: "Fév", revenue: 11200 },
  { month: "Mar", revenue: 9800 }, { month: "Avr", revenue: 14600 },
  { month: "Mai", revenue: 13800 }, { month: "Jun", revenue: 19200 },
];

export const progressData = [
  { name: "Jan", progress: 22 }, { name: "Fév", progress: 35 },
  { name: "Mar", progress: 48 }, { name: "Avr", progress: 58 },
  { name: "Mai", progress: 64 }, { name: "Jun", progress: 68 },
];
