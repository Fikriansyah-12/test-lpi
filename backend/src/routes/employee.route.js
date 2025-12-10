const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employee.controller');
const { auth } = require('../middlewares/auth.middleware');
const multer = require('multer');

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 300 * 1024 } 
});

router.get('/', employeeController.getAllEmployees);

router.get('/:id', employeeController.getEmployeeById);

router.post('/', auth, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'photoPath', maxCount: 1 }
]), employeeController.createEmployee);

router.put('/:id', auth, employeeController.updateEmployee);

router.delete('/:id', auth, employeeController.deleteEmployee);

router.post('/:id/photo', auth, upload.single('photo'), employeeController.uploadEmployeePhoto);

module.exports = router;
