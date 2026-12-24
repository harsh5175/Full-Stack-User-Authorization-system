const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const signToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    }
  );

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};
    const errors = {};

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Full name must be at least 2 characters long.';
    } else if (trimmedName.length > 80) {
      errors.name = 'Full name cannot exceed 80 characters.';
    }

    if (!normalizedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!rawPassword) {
      errors.password = 'Password is required.';
    } else if (rawPassword.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (confirmPassword !== undefined && rawPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
        errors: {
          email: 'This email address is already registered.',
        },
      });
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: rawPassword,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. You can now log in.',
      user: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const errors = {};

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!normalizedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!rawPassword) {
      errors.password = 'Password is required.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(rawPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user);
    const decoded = jwt.decode(token);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      expiresAt: decoded?.exp ? new Date(decoded.exp * 1000).toISOString() : null,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeJSON(),
  });
};

module.exports = { registerUser, loginUser, getProfile };
