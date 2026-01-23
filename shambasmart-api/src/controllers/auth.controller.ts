import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterRequest, LoginRequest, ForgotPasswordRequest, LinkTelegramRequest } from '../types';
import Joi from 'joi';

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        name: Joi.string().required(),
        phone: Joi.string().required(),
        location: Joi.string().optional(),
        sub_county: Joi.string().optional(),
        primary_crops: Joi.array().items(Joi.string()).optional(),
        experience_level: Joi.string().optional(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        res.status(400).json({ error: error.details[0].message });
        return;
      }

      const { email, password, name, phone, location, sub_county, primary_crops, experience_level } = value;
      const userData = {
        name,
        phone,
        sub_county: sub_county || location,
        primary_crops,
        experience_level
      };
      const { data, error: authError } = await AuthService.register(email, password, userData);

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

  static async confirm(req: Request, res: Response): Promise<void> {
    try {
      // Supabase sends tokens in URL fragment, not query params
      res.send(`
        <html>
          <body>
            <h2>Email Confirmation</h2>
            <div id="content">Loading...</div>
            <script>
              // Parse tokens from URL fragment
              const hash = window.location.hash.substring(1);
              const params = new URLSearchParams(hash);
              const accessToken = params.get('access_token');
              const refreshToken = params.get('refresh_token');
              
              const contentDiv = document.getElementById('content');
              
              if (accessToken) {
                contentDiv.innerHTML = \`
                  <h3>Email Confirmed Successfully!</h3>
                  <p>Your account has been confirmed. You can now use the API.</p>
                  <p><strong>Access Token:</strong><br><code style="word-break: break-all;">\${accessToken}</code></p>
                  <p>This token expires in 1 hour.</p>
                  <p>You can now make authenticated requests to the API using this token in the Authorization header:</p>
                  <pre>Authorization: Bearer \${accessToken}</pre>
                \`;
              } else {
                contentDiv.innerHTML = \`
                  <p>Missing confirmation tokens. Please try registering again.</p>
                  <p>Current URL: \${window.location.href}</p>
                \`;
              }
            </script>
          </body>
        </html>
      `);
    } catch (error) {
      res.status(500).send(`
        <html>
          <body>
            <h2>Confirmation Error</h2>
            <p>There was an error confirming your email. Please try again.</p>
          </body>
        </html>
      `);
    }
  }

  static async reset(req: Request, res: Response): Promise<void> {
    try {
      // Supabase sends tokens in URL fragment, not query params
      // We need to handle this with client-side JavaScript
      res.send(`
        <html>
          <body>
            <h2>Password Reset</h2>
            <div id="content">Loading...</div>
            <script>
              // Parse tokens from URL fragment
              const hash = window.location.hash.substring(1);
              const params = new URLSearchParams(hash);
              const accessToken = params.get('access_token');
              const refreshToken = params.get('refresh_token');
              
              const contentDiv = document.getElementById('content');
              
              if (accessToken && refreshToken) {
                contentDiv.innerHTML = \`
                  <h3>Password Reset Ready</h3>
                  <p>Use these tokens to reset your password via the API:</p>
                  <p><strong>Access Token:</strong><br><code style="word-break: break-all;">\${accessToken}</code></p>
                  <p><strong>Refresh Token:</strong><br><code style="word-break: break-all;">\${refreshToken}</code></p>
                  <hr>
                  <h4>How to reset your password:</h4>
                  <p>Make a POST request to <code>/api/auth/reset-password</code> with:</p>
                  <pre>{
  "access_token": "\${accessToken}",
  "refresh_token": "\${refreshToken}",
  "password": "your_new_password"
}</pre>
                \`;
              } else {
                contentDiv.innerHTML = \`
                  <p>Missing reset tokens. Please try the forgot password process again.</p>
                  <p>Current URL: \${window.location.href}</p>
                \`;
              }
            </script>
          </body>
        </html>
      `);
    } catch (error) {
      res.status(500).send(`
        <html>
          <body>
            <h2>Reset Error</h2>
            <p>There was an error with the password reset. Please try again.</p>
          </body>
        </html>
      `);
    }
  }
}
