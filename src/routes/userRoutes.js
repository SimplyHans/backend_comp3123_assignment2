const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/signup',
  body('username').notEmpty().withMessage('username required'),
  body('email').isEmail().withMessage('valid email required'),
  body('password').isLength({ min: 6 }).withMessage('password min 6 chars'),
  userController.signup
);

router.post('/login',
  // accept either username OR email (client can send email or username)
  userController.login
);

module.exports = router;
