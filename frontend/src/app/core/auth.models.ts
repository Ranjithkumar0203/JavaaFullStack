export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  role: string;
}

export interface Customer {
  id: number;
  name: string;
  company: string;
}

export interface CustomerRequest {
  name: string;
  company: string;
}
