import bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { LoginCredentials, User } from '@/types';

// Demo password hash for 'admin123'
const DEMO_PASSWORD_HASH = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

export class AuthService {
  private static instance: AuthService;
  private jwtSecret: string;
  
  private constructor() {
    this.jwtSecret = process.env.NEXTAUTH_SECRET || 'fallback-secret-key-change-in-production';
  }
  
  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Get admin credentials from environment or use defaults
  private getAdminCredentials() {
    return {
      email: process.env.ADMIN_EMAIL || 'admin@demo.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
    };
  }

  // Create user object based on current admin credentials
  private createAdminUser(email: string): User {
    return {
      id: '1',
      email: email,
      name: 'Admin User',
      role: 'admin',
    };
  }

  async login(credentials: LoginCredentials): Promise<User | null> {
    try {
      const adminCredentials = this.getAdminCredentials();
      
      // Check if credentials match admin credentials
      if (credentials.email !== adminCredentials.email) {
        return null;
      }

      // For demo purposes, we'll check against both the hash and plain text
      let isPasswordValid = false;
      
      // If using default password 'admin123', check against hash
      if (adminCredentials.password === 'admin123') {
        isPasswordValid = await bcrypt.compare(credentials.password, DEMO_PASSWORD_HASH);
      } else {
        // For custom passwords from env, do plain text comparison (you should hash these in production)
        isPasswordValid = credentials.password === adminCredentials.password;
      }
      
      if (!isPasswordValid) {
        return null;
      }

      // Create and return user
      const user = this.createAdminUser(credentials.email);
      return user;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  }

  async validateSession(token: string): Promise<User | null> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as jwt.JwtPayload & {
        userId: string;
        email: string;
        role: string;
      };
      
      // Create user object from token data
      const user: User = {
        id: decoded.userId,
        email: decoded.email,
        name: 'Admin User',
        role: decoded.role as 'admin' | 'user',
      };
      
      return user;
    } catch (error) {
      console.error('Token validation error:', error);
      return null;
    }
  }

  generateToken(user: User): string {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      this.jwtSecret,
      { expiresIn: '24h' }
    );
  }
}
