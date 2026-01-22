import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterRequest, LoginRequest, ForgotPasswordRequest, LinkTelegramRequest } from '../types';
import Joi from 'joi';

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const schema = Joi.object<RegisterRequest>({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        name: Joi.string().required(),
        phone: Joi.string().required()
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { email, password, name, phone } = value;
      const { data, error: authError } = await AuthService.register(email, password, { name, phone });

      if (authError) {
        res.status(400).json({ error: authError.message });
        return;
      }

      res.json({ message: 'Registration successful', user: (data as any)?.user });
    } catch (error) {
      res.status(500).json({ error: 'Registration failed' });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const schema = Joi.object<LoginRequest>({
        email: Joi.string().email().required(),
        password: Joi.string().required()
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { email, password } = value;
      const { data, error: authError } = await AuthService.login(email, password);

      if (authError) {
        res.status(400).json({ error: authError.message });
        return;
      }

      res.json({ 
        message: 'Login successful', 
        user: (data as any)?.user,
        session: (data as any)?.session 
      });
    } catch (error) {
      res.status(500).json({ error: 'Login failed' });
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    try {
      const { error } = await AuthService.logout();
      
      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({ message: 'Logout successful' });
    } catch (error) {
      res.status(500).json({ error: 'Logout failed' });
    }
  }

  static async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const schema = Joi.object<ForgotPasswordRequest>({
        email: Joi.string().email().required()
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { error: resetError } = await AuthService.forgotPassword(value.email);
      
      if (resetError) {
        res.status(400).json({ error: resetError.message });
        return;
      }

      res.json({ message: 'Password reset email sent' });
    } catch (error) {
      res.status(500).json({ error: 'Password reset failed' });
    }
  }

  static async linkTelegram(req: Request, res: Response): Promise<void> {
    try {
      const schema = Joi.object<LinkTelegramRequest>({
        email: Joi.string().email().required(),
        telegram_id: Joi.string().required()
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { data, error: linkError, linkCode } = await AuthService.linkTelegram(
        value.email, 
        value.telegram_id
      );

      if (linkError) {
        res.status(400).json({ error: 'Failed to link account' });
        return;
      }

      res.json({ 
        message: 'Account linked successfully',
        link_code: linkCode,
        expires_in: '10 minutes'
      });
    } catch (error) {
      res.status(500).json({ error: 'Account linking failed' });
    }
  }
}
