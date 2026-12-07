
const tourController = require('../controllers/tourController');
const authController = require('../controllers/authController');
const express = require('express');
const router = express.Router();

router.route('/').get(tourController.getAllTour).post(authController.protect,tourController.createTour);
router.route('/top-5-cheap')
.get(tourController.aliasTopTours,tourController.getAllTour);

router.route('/:id').get(tourController.getTour).patch(
    authController.protect,
    tourController.uploadTourImages,
    tourController.resizeTourImages,
    tourController.updateTour)


router.post('/',authController.protect,tourController.createTour)



module.exports =router