const authcontroller = require('../controllers/authController');
const userController = require('../controllers/userController');
const express = require('express');
const router = express.Router();
router.route('/signup').post(authcontroller.signup);
router.post('/login',authcontroller.login);
router.get('/logout',authcontroller.logout);
router.post('/forgotPassword',authcontroller.forgotPassword)
router.patch('/resetPassword/:token',authcontroller.resetPassword)
router.use(authcontroller.protect)
router.patch('/updatePassword',authcontroller.updatePassword);
router.get('/',userController.getAll);
router.patch('/updateMe',
    userController.uploadUserPhoto,
    userController.resizeUserPhoto,
    userController.updateMe);
router.get('/me',userController.getMe,userController.getUser)
module.exports = router