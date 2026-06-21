const { z } = require('zod');
const authService = require('./auth.service');

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const login = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  const { email, password } = parsed.data;
  const result = await authService.login(email, password);

  res.json({ success: true, data: result, message: 'Login successful' });
};

module.exports = { login };
