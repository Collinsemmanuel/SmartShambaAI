import { Router } from 'express';
import { supabase } from '../config/supabase';
import { authLimiter } from '../middleware/rate-limit.middleware';
import Joi from 'joi';

const router = Router();

// Apply strict rate limiting to auth routes
router.use(authLimiter);

// Register
router.post('/register', async (req, res) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
      name: Joi.string().required(),
      phone: Joi.string().required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password, name, phone } = value;

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, phone }
      }
    });

    if (authError) {
      return res.status(400).json({ error: authError.message });
    }

    res.json({ message: 'Registration successful', user: data.user });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      return res.status(400).json({ error: authError.message });
    }

    res.json({ 
      message: 'Login successful', 
      user: data.user,
      session: data.session 
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Logout successful' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(value.email);
    
    if (resetError) {
      return res.status(400).json({ error: resetError.message });
    }

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    res.status(500).json({ error: 'Password reset failed' });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const schema = Joi.object({
      access_token: Joi.string().required(),
      refresh_token: Joi.string().required(),
      password: Joi.string().min(6).required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: value.password
    });

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Password reset failed' });
  }
});

// Link Telegram account
router.post('/link-telegram', async (req, res) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      telegram_id: Joi.string().required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Generate one-time code
    const linkCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Update user with telegram_id and link code
    const { data, error: updateError } = await supabase
      .from('users')
      .update({ 
        telegram_id: value.telegram_id,
        telegram_link_code: linkCode,
        telegram_link_expires: new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 min
      })
      .eq('email', value.email)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ error: 'Failed to link account' });
    }

    res.json({ 
      message: 'Account linked successfully',
      link_code: linkCode,
      expires_in: '10 minutes'
    });
  } catch (error) {
    res.status(500).json({ error: 'Account linking failed' });
  }
});

export default router;
