const Coffee = require('../entities/CoffeeEntity');

const fetchCoffeeById = async (coffeeId) => {
    let coffee = await Coffee.findOne({ _id: coffeeId });
    return coffee;
}

const fetchCoffeeByType = async (type) => {
    let coffee = await Coffee.find({ coffee_type: type });
    return coffee;
}

const fetchAllCoffees = async () => {
    let coffees = await Coffee.find();
    return coffees;
}

exports.fetchCoffeeById = fetchCoffeeById;
exports.fetchAllCoffees = fetchAllCoffees;
exports.fetchCoffeeByType = fetchCoffeeByType;