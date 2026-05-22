const CoffeeRepository = require('../repository/CoffeeRepo');

exports.getCatalog = async (req, res, next) => {
    try {
        const coffees = await CoffeeRepository.fetchAllCoffees();
        return res.status(200).json({
            message: 'Coffees fetched successfully.',
            coffees: coffees
        });
    } catch (err) {
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};

exports.getCoffeeById = async (req, res, next) => {
    const coffeeId = req.params.coffeeId;
    try {
        const coffee = await CoffeeRepository.fetchCoffeeById(coffeeId);
        if (coffee) {
            return res.status(200).json({
                message: 'Coffee fetched successfully.',
                coffee: coffee
            });
        } else {
            return res.status(404).json({
                message: 'Coffee not found'
            });
        }
    } catch (err) {
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};   

exports.getCoffeeByType = async (req, res, next) => {
    const coffeeType = req.params.coffeeType;
    try {
        const coffee = await CoffeeRepository.fetchCoffeeByType(coffeeType);
        if (coffee) {
            return res.status(200).json({
                message: 'Coffee fetched successfully.',
                coffee: coffee
            });
        } else {
            return res.status(404).json({
                message: 'Coffee not found'
            });
        }
    } catch (err) {
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};   

exports.addCoffee = async (req, res, next) => {
    const coffeeData = req.body;
    try {
        const newCoffee = await CoffeeRepository.createCoffee(coffeeData);
        return res.status(201).json({
            message: 'Coffee added successfully.',
            coffee: newCoffee
        });
    }   catch (err) {
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};     

exports.updateCoffee = async (req, res, next) => {
    const coffeeId = req.params.coffeeId;
    const coffeeData = req.body;
    try {
        const updatedCoffee = await CoffeeRepository.updateCoffee(coffeeId, coffeeData);
        if (updatedCoffee) {
            return res.status(200).json({
                message: 'Coffee updated successfully.',
                coffee: updatedCoffee
            });
        } else {
            return res.status(404).json({
                message: 'Coffee not found'
            });
        }
    }   catch (err) {
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};     

exports.deleteCoffee = async (req, res, next) => {
    const coffeeId = req.params.coffeeId;
    try {
        const deleted = await CoffeeRepository.deleteCoffee(coffeeId);
        if (deleted) {
            return res.status(200).json({
                message: 'Coffee deleted successfully.'
            });
        } else {
            return res.status(404).json({
                message: 'Coffee not found'
            });
        }
    }   catch (err) {
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};  

