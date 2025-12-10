const express = require('express');
const router = express.Router();

const authRoute= require('./auth.route')
const usersRoute = require('./users.route')
const employeeRoute = require('./employee.route')

router.use('/auth', authRoute)
router.use('/users', usersRoute)
router.use('/employees', employeeRoute)


module.exports= router