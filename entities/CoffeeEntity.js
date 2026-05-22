const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const coffeeSchema = new Schema({
        coffee_type: {
            type: String,
            required: true
        },
        coffee_description: {
            type: String,
            required: true
        },
        product_name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        feature_1: {
            type: String,
            required: false
        },
        feature_2: {
            type: String,
            required: false
        },
        feature_3: {
            type: String,
            required: false
        }
    },{ timestamps: true }
);
module.exports = mongoose.model('Coffee', coffeeSchema);