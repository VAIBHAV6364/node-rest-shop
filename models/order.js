const mongoose = require('mongoose');  //MongoDB object modeling tool

const orderSchema = mongoose.Schema({
    _id : mongoose.Schema.Types.ObjectId,  //Unique identifier for each product
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },  //Reference to the Product model, required field
    quantity: { type: Number, default: 1 }  //Quantity of the product
});

module.exports = mongoose.model('Order', orderSchema);  //Exports the Product model based on the product schema
// it takes two arguments name and the schema
// it is convention that the name of the model should have the first letter as Caps.