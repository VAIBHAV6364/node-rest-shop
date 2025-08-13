const mongoose = require('mongoose');  //MongoDB object modeling tool

const productShema = mongoose.Schema({
    _id : mongoose.Schema.Types.ObjectId,  //Unique identifier for each product
    name: { type: String, required: true },  //Product name, required field
    price: {type: Number, required: true }, 
    productImage: {type: String, required: true} //Product price, required field         //String type because it stores a url to the image
});

module.exports = mongoose.model('Product', productShema);  //Exports the Product model based on the product schema
// it takes two arguments name and the schema
// it is convention that the name of the model should have the first letter as Caps.