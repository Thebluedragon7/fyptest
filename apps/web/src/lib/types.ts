export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  createdAt: string;
}

export interface Human {
  id: string;
  name: string;
  age: number;
  email: string;
  phone: string;
  verified: boolean;
  createdAt: string;
  cars?: Car[];
}

export interface Car {
  id: string;
  name: string;
  model: string;
  image: string;
  humanId: string | null;
  createdAt: string;
  human?: Human | null;
}

export interface TokenRecord {
  id: string;
  createdAt: string;
  humanId: string;
  human?: Human | null;
}

export interface Stats {
  humans: number;
  cars: number;
  admins: number;
  tokens: number;
}

export interface SessionResponse {
  user: AdminUser;
}

export interface AuthResponse extends SessionResponse {
  human: Human;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface AdminCreateInput {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
}

export interface AdminUpdateInput {
  firstName?: string;
  lastName?: string;
  username?: string;
  password?: string;
}

export interface HumanCreateInput {
  name: string;
  age: number;
  email: string;
  phone: string;
  password: string;
  verified: boolean;
}

export interface HumanUpdateInput {
  name?: string;
  age?: number;
  email?: string;
  phone?: string;
  password?: string;
  verified?: boolean;
}

export interface CarCreateInput {
  name: string;
  model: string;
  humanId: string;
  image: File;
}

export interface CarUpdateInput {
  name?: string;
  model?: string;
  humanId?: string;
  image?: File;
}
