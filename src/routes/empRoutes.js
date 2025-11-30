const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const empController = require('../controllers/empController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload').single('profile_pic'); // field name from frontend

// All employee endpoints protected by JWT (per recommendation)
router.get('/employees', auth, empController.listEmployees);

router.post('/employees',
  auth,
  upload,
  body('first_name').notEmpty(),
  body('last_name').notEmpty(),
  body('email').isEmail(),
  body('position').notEmpty(),
  body('salary').isNumeric(),
  body('date_of_joining').isISO8601(),
  body('department').notEmpty(),
  empController.createEmployee
);

router.get('/employees/:id', auth, empController.getEmployee);

router.put('/employees/:id',
  auth,
  upload,
  empController.updateEmployee
);

router.delete('/employees', auth, empController.deleteEmployee); // expects ?eid=xxx

router.get('/employees/search', auth, empController.searchEmployees);

module.exports = router;
