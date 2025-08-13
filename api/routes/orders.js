const express = require("express");
const router = express.Router();
const mongoose = require('mongoose');

const Order = require('../../models/order');  //Importing the Order model
const Product = require('../../models/product'); //Importing the Product model

router.get('/', (req, res, next) => {
    Order.find()  //Finds all orders in the database
    .populate('product', 'name price')  //Populates the product field with the name and price from the Product model
    .select('product quantity') 
    .exec()  //Executes the query and returns a promise
    .then(docs => {
        res.status(200).json({
            count: docs.length,  //Returns the count of orders 
            orders: docs.map(doc => {
                return {
                    _id: doc._id,
                    product: doc.product,
                    quantity: doc.quantity,
                    request: {
                        type: 'GET',
                        url: 'http://localhost:3000/orders/' + doc._id  //URL to get the order details
                    }
                }
            })
        });
    })
    .catch(err => {
        res.status(500).json({
            error: err  //Returns 500 if there is an error
        });
    });
    
    /* //older code
    res.status(200).json({
        message: 'Orders were fetched'
    });
    */
});

router.post('/', (req, res, next) => {
    // 1. Get the productId from the request body
    const productId = req.body.productId;

    // 2. Validate the productId format before querying the database
    // This prevents potential database errors from invalid IDs
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
            message: 'Invalid productId format.'
        });
    }

    // 3. Find the product by the ID from the request body
    Product.findById(productId)
        .then(product => {
            if (!product) {
                // If the product doesn't exist, return a 404 error
                return res.status(404).json({
                    message: 'Product not found. The provided productId is not valid.'
                });
            }

            // 4. If the product exists, create a new order
            const order = new Order({
                _id: new mongoose.Types.ObjectId(),
                quantity: req.body.quantity,
                product: productId // Use the validated productId
            });

            // 5. Save the new order
            return order.save();
        })
        .then(result => {
            // 6. Respond with the created order details
            console.log(result);
            res.status(201).json({
                message: 'Order was created successfully.',
                createdOrder: {
                    _id: result._id,
                    product: result.product,
                    quantity: result.quantity,
                    request: {
                        type: 'GET',
                        url: 'http://localhost:3000/orders/' + result._id
                    }
                }
            });
        })
        .catch(err => {
            // 7. Handle any errors that occurred during the process
            console.error(err);
            res.status(500).json({
                error: err,
                message: 'An error occurred while creating the order.'
            });
        });

    /* //older code
    res.status(201).json({
        message: 'Order was created',
        createdOrder: order
    });
    */
});

router.get('/:orderId', (req, res, next) => {
    Order.findById(req.params.orderId)
    .populate('product')
    .exec()
    .then(order => {
        res.status(200).json({
            order: order,
            request: {
                type: 'GET',
                url: 'http:/localhost:3000/orders/' + order._id
            }
        });
    })
    .catch(err => {
        res.status(500).json({
            error: err,
            message: 'An error occurred while fetching the order.'
        });
    });

    /* //older code
    res.status(200).json({
        message: 'Orders details',
        orderId : req.params.orderId
    });
    */
});

router.delete('/:orderId', (req, res, next) => {
   Order.deleteOne({_id: req.params.orderId})  //Deletes the order with the specified ID
    .exec()
    .then(result => {
        res.status(200).json({
            message: 'Order deleted successfully',
            request: {
                message: 'Create a new order',
                type: 'POST',
                url: 'http://localhost:3000/orders',
                body: { productId: 'ID', quantity: 'Number' }  //Body format for creating a new order
            }
        });
    })
    .catch(err => {
        res.status(500).json({
            error: err,
            message: 'An error occurred while deleting the order.'
        });
    });

   /* //older code
    res.status(200).json({
        message: 'Orders deleted',
        orderId : req.params.orderId
    });
    */
});

module.exports = router;  // exports the router so that it can be used in app.js