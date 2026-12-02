const authcontroller = require('../controllers/authController');
const express = require('express');
const router = express.Router();
router.route('/signup').post(authcontroller.signup);
router.post('/login',authcontroller.login);
router.get('/logout',authcontroller.logout);
router.post('/forgotPassword',authcontroller.forgotPassword)
router.use(authcontroller.protect)
router.post('/updatePassword',authcontroller.updatePassword);

module.exports = router