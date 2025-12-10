const express = require('express');
const router = express.Router();
const usersController = require("../controllers/user.controller");
const { authRequired, requireRole } = require('../middlewares/auth.middleware');

router.use(authRequired);

router.get(
  '/',
  usersController.getAllUsers
);

router.get(
  '/:id',
  usersController.getUserById
);
router.put(
  '/:id',
  requireRole('ADMIN'),
  usersController.updateUser
);

router.delete(
  '/:id',
  requireRole('ADMIN'),
  usersController.deleteUser
);

module.exports = router