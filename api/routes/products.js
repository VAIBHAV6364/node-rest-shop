const express = require("express");
const router = express.Router();
const mongoose = require('mongoose');  //MongoDB object modeling tool
const multer = require('multer');  //Middleware for handling multipart/form-data, used for uploading files

//cutomizing how the image is stored
const storage = multer.diskStorage({
            destination: function(req, file, cb){
                cb(null, './uploads');       //null is the space to specify for error
            },
            filename: function(req, file, cb){
                cb(null, file.originalname);      // or simply a plain file.fileName or file.fieldName will also suffize
            }
        });

const fileFilter = (req, file, cb) => {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png'){
            cb(null, true);
        }
        else{
            cb(null, false);
        }
    };

const upload = multer({                             //Creates a multer instance with the specified storage configuration
        storage: storage, 
    fileFilter: fileFilter
    });  


const Product = require('../../models/product');  //Importing the Product model


router.get('/', (req, res, next) => {          // syntax :  router.get('/path', handler)
    Product.find()
    .select('name price _id productImage')  //Selects only the name, price and _id and productImage fields from the product documents
    .exec()
    .then(docs => {
        console.log(docs);
        if(docs.length > 0){
            const response = {
                count : docs.length,  //Returns the count of products
                products : docs.map(doc => {
                    return {
                        name: doc.name,
                        price: doc.price,
                        productImage: doc.productImage,
                        _id: doc._id,
                        request: {
                            type: 'GET',
                            url: 'http://localhost:3000/products/' + doc._id  //URL to get the product details
                        }
                    }
                })
            }
            res.status(200).json(response);  //Returns the list of products with status 200

            //older code
            //res.status(200).json(docs);  //Returns the list of products with status 200
        }
        else{
            res.status(200).json({
            message: 'No entries found'})
        } 
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({error: err});  //Returns 500 if there is an error
    })


    /* older code
    res.status(200).json({
        message: 'Handling GET requests to /products'
    });
    */
});

router.post('/', upload.single('productImage'), (req, res, next) => {             // upload single is a method provided by multer to handle single file uploads        // 'productImage' is the name of the file field in the form
    /* //earlier code
    const product = {
        name: req.body.name,  // req.body contains the parsed body of the request
        price: req.body.price
    }
    */

    console.log(req.file);  //Logs the uploaded file information

    const product = new Product({
        _id: new mongoose.Types.ObjectId(),
        name: req.body.name,
        price: req.body.price,
        productImage: req.file.path  //Stores the path of the uploaded image
    });

    product.save()                                                      // method provided by mongoose on mongoose models
    .then(result => {
        console.log(result);
        res.status(201).json({
        message: 'Created product successfully',
        createdProduct: {
            name: result.name,
            price: result.price,
            productImage: result.productImage,
            _id: result._id,
            request: {
                type: 'GET',
                url: 'http://localhost:3000/products/' + result._id  //URL to get the product details
            }
        }
    });
    })
    .catch(err =>{
         console.log(err)
         res.status(500).json({error: err});  //Returns 500 if there is an error
});   

    /* //older code
    res.status(201).json({
        message: 'Handling POST requests to /products',
        createdProduct: product
    });
    */
});

router.get('/:productId', (req, res, next) => {
    const id = req.params.productId;  // req.params is an object containing route parameters
    Product.findById(id)  // method provided by mongoose on mongoose models
    .select('name price _id productImage')  //Selects only the name, price and _id and productImage fields from the product document
    .exec()  // executes the query and returns a promise
    .then(doc => {
        console.log("From database", doc);
        if(doc){
            res.status(200).json({
                request: {
                    _id: doc._id,
                    name: doc.name,
                    price: doc.price,
                    productImage: doc.productImage,
                    message: 'Product details fetched successfully',
                    type: 'GET',
                    description: 'Get All Product Details!',
                    url: 'http://localhost:3000/products/' + doc._id  //URL to get the product details
                }
            });  //Returns the product with status 200
        }
        else {
            res.status(404).json({message: 'No valid entry found for provided ID'});  //Returns 404 if no product found
        }
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({error: err});  //Returns 500 if there is an error
    });
    
    /* // older code
    if(id === 'special'){
        res.status(200).json({
            message: 'You discovered the special ID',
            id: id
        });
    }
    else {
        res.status(200).json({
            message: 'You passed an ID',
            id: id
        });
    }
        */
});


router.patch('/:productId', (req, res, next) => {
    const id = req.params.productId;
    // to update all records of a particular field
    // Product.updateOne({_id: id}, { $set: { name: req.body.name, price: req.body.price } })  // method provided by mongoose on mongoose models
    
    //to update only the specific fields that are passed in the request body
    const updateOps = {};  // Object to hold the fields to be updated
    for(const ops of req.body){  // Loop through the request body
        updateOps[ops.propName] = ops.value;  // Add the field and value to the updateOps object
    }
    Product.updateOne({_id: id}, { $set: updateOps })  // method provided by mongoose on mongoose models
    .exec()
    .then(result => {
        console.log(result);
        console.log("Product updated successfully!");
        console.log(id);
        console.log(updateOps);
        res.status(200).json({
            message: 'Product updated successfully!',
            request: {
                type: 'GET',
                url: 'http://localhost:3000/products/' + id  //URL to get the updated product details
            },
            updatedProduct: {
                _id: id,
                name: updateOps.name,
                price: updateOps.price
            }
        });
        })

    .catch(err => {
        console.log("Product Not updated successfully!");
        console.log(id);
        console.log(updateOps);
        console.log(err);
        res.status(500).json({error: err});  //Returns 500 if there is an error
    });

    // patching format
    //since updateOps we are operating it as an array iterating it 
    /* [
    {"propName":"name", "value":"Second Stark"}
    ]
    */

    /* // older code
    res.status(200).json({
         message: 'Updated product!'
    });
    */
});


router.delete('/:productId', (req, res, next) => {
    const id = req.params.productId;
    Product.deleteOne({_id: id})  // method provided by mongoose on mongoose models
    .exec()
    .then(result => {
        console.log(result);
        res.status(200).json({
            message: 'Deleted product successfully!',
            request: {
                type: 'POST',
                url: 'http://localhost:3000/products',
                body: { name: 'String', price: 'Number' }  //Body format for creating a new product
            }
        });
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({error: err});  //Returns 500 if there is an error
    })
    
    /* //older code
    res.status(200).json({
        message: 'Deleted product!',
        id: id
    });
    */
});

module.exports = router;  // exports the router so that it can be used in app.js