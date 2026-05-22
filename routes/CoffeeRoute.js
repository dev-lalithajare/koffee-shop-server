const express = require('express');
const { body, query } = require('express-validator/check');
const coffeeController = require('../controllers/CoffeeController');
const isAuth = require('../middleware/RequestValidationFilter');
const router = express.Router();


router.get(
  '/catalog',
  isAuth,
  coffeeController.getCatalog
);

router.get(
  '/id/:coffeeId',
  isAuth,
  coffeeController.getCoffeeById
);

router.get(
  '/type/:coffeeType',
  isAuth,
  coffeeController.getCoffeeByType
);

module.exports = router;