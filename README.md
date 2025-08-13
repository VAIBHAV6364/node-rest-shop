1> CREATE THE PROJECT DIRECTORY
    - mkdir node-rest-shop

2> CHANGE DIRECTORY TO THAT DIRECTORY
    - cd node-rest-shop

3> INSTALL node package manager {npm} (if not already done)
    
4> INITIALIZE NPM
    - npm init
        * customize different parameters
            package name: (rest-shop)
            version: (1.0.0)
            description: A Node.js RESTful API Tutorial Project (Build a simple shop API)
            entry point: (index.js)                      Note - it does not really matter for this project
            .
            .
            keywords: node restful api
            .
            .
            author: Vaibhav R
            license: (ISC)
            .
            .

5> INSTALL Node.js IF NOT ALREADY DONE

6> INSTALL EXPRESS
    - npm install --save express      * (NOTE: --save creates an entry point to the package.json file) (express is a framework to work with node.js)

7> configure server.js
        NOTES:
        * require = allows to import following Node.js syntax
        * process.env.(.....) = allows express to access variables and values stored in .env File without hardcoding them when deployed
        * then a function to load the server is written ( it should contain an active listener to listen for anything)

8> configure app.js
        NOTES:
        * it splits the express application to make it easier to manage APIs
        * app.use() = the use() method sets up a middleware so any incoming request has to go through use() and agree to its parameters passed in it.
        * export the app.js file for server to access it

* import the exported app in the server.js , you can ignore the js extension while importing cause it automatically looks for JS files.

* pass  app to createServer() method in server.js

9> run it 
    - node server.js
###############################################################################################################

1> create new folder: api
   create a sub-folder: api/routes 

2> create products.js inside routes

3> import express
 import/create a router          * A router is a subpackage of express that allows to handle different routes efficiently / proper by different endpoints using different HTTP words

 * const productRoutes = require('./api/routes/products');
        imports the module located at ./api/routes/products.js (or .ts, or a folder with an index.js inside) into your file. It loads whatever is exported from that module and assigns it to the variable productRoutes, so you can use its functions, objects, or routes in your app

###############################################################################################################

1> INSTALL NODEMON              (To prevent restarting server everytime, just automating the restarting server)
    - npm install nodemon

2> go to package.json and add start script
    - "scripts": {
        .
        .
        "start": "nodemon server.js"
    }

    //* this will automatically run the server.js file when "npm start" is run, instead of running "nodemon server.js" only when nodemon is globally installed

###############################################################################################################
*LOGGING

1> INSTALL MORGAN
    - npm install --save morgan

2> IMPORT IT INTO THE app.js
    - const morgan = require('morgan');
    - app.use(morgan('dev'));

//* morgan logs the activitites like GET, POST, PATCH, DELETE activity done in post as lines in Terminal.

#####################################################################################################################################
ERROR HANDLING

// ADD ERROR HANDLING BLOCK IN THE app.js AFTER TE PRODUCTS AND ORDERS MIDDLEWARE ARE HANDLED WHICH MEANS ERROR HANDLING FOR EG:(eg: when an improper url is passed) ONLY REACHES THE ERROR HANDLING PART IS REACHED ONLY IF AND ONLY IF THE PRODUCT AND ORDER MIDDLEWARE ARE NOT REACHED.

app.use((req, res, next) => {
    const error = new Error('Not Found, May be improper URL');           //works for not found error i.e, 404
    error.status('404');
    next(error);  //Passes the error to the next middleware
});


app.use((error, req, res, next) => {      // For all other any kind of error handler
    res.status(error.status || 500);  //If error status is not defined, set it to 500
    res.json({
        error: {
            message: error.message  //Sends the error message in JSON format
        }
    });
});

#####################################################################################################################################
PARSING THE BODY OF THE INCOMING REQUEST

1> INSTALL BODY-PARSER
    - npm install --save body-parser

2> IN app.js
    - const bodyParser = require('body-parser);
    - app.use(bodyParser.urlencoded({extended: false}))    // after bodyParser the urlencoded is a parameter and "extended: false" means it returns simple bodies for urlencoded data
    "extended: true" means it will return extended data rich bodies.

#####################################################################################################################################
CORS
*CORS sends a header that tells the dient its clright you can accen a resource at a different port and browser allows.
*We have to make sure that we send the right headers
*we have to handle course before any route is reached , here in app.js before products / orders route is reached CORS must be handled.

    -   app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*"); //Allows all origins to access the resources
    // if we want to allow only specific origins, we can replace "*" with the specific origin URL like "http://example.com"
    res.header("Access-Control_allow_Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization"); //Allows specific headers in the request
    //if all headers should be allowed the "*" can be used
    if(req.method === 'OPTIONS'){                      // method is a parameter that allows us to access the HTTP method of the request  
            // Browser will always send a OPTIONS request first when a POST request is made to check if the server allows it
            res.header("Access-Control_Allow_Methods", "PUT, POST, PATCH, DELETE, GET"); //Allows specific methods in the request
            return res.status(200).json({});  //Returns an empty JSON response with status 200
    }  
    next();  //If the request is not an OPTIONS request, continue to the next middleware                                          
});
//CORS errors are not seen in POSTMAN because POSTMAN is a testing tool and does not enforce CORS like browsers do. Browsers enforce CORS to prevent security issues when making requests to different origins. POSTMAN does not have this restriction, so it can make requests without CORS errors

#####################################################################################################################################
MONGODB and MONGOOSE
*mongoose is a package that allows to work with data and properties easily

1> INSTALLING MONGOOSE
    - npm install --save mongoose

2> In app.js
    import mongoose
    -   const mongoose = required('mongoose');
    -   mongoose.connect('mongodb-URL');

    note: save password as process.env.MONGODB-PASSWORD in the url, then
    create a file called nodemon.json
    -   {
        "env": {
            "MONGODB-PASSWORD": "20sc76*VAIBHAV"
        }
    }

3> IN APP.JS
    inside mongoose.connect add
    {
        useNewUrlParser: true,
        useUnifiedTopology: true                    //this uses the mongo db client to connect to the cluster which is the recommended way of doing it.
    }

#################################################################################################################################################
MONGO SCHEMA

1> CREATE A NEW FOLDER CALLED models

2> CREATE INSIDE IT products.js
        const mongoose = require('mongoose');  //MongoDB object modeling tool

        const productShema = mongoose.Schema({
            _id : mongoose.Schema.Types.ObjectId,  //Unique identifier for each product
            name: { type: String, required: true },  //Product name, required field
            price: Number
        });

        module.exports = mongoose('Product', productShema);  //Exports the Product model based on the product schema
        // it takes two arguments name and the schema
        // it is convention that the name of the model should have the first letter as Caps.


3> in routes/product.js
    - import mongoose
            const mongoose = require('mongoose');
    - const Product = require('../models/product);

4> then in post route 
    create an instance of Product
    - const product = new Product({
        _id: new mongoose.Types.ObjectId(),
        name: req.body.name,
        price: req.body.price
    });

    product.save()                                                      // method provided by mongoose on mongoose models
    .then(result => {
        console.log(result);
    })
    .catch(err => console.log(err));      

5> for GET route

        router.get('/:productId', (req, res, next) => {
    const id = req.params.productId;  // req.params is an object containing route parameters
    Product.findById(id)  // method provided by mongoose on mongoose models
    .exec()  // executes the query and returns a promise
    .then(doc => {
        console.log("From database", doc);
        if(doc){
            res.status(200).json(doc);  //Returns the product with status 200
        }
        else {
            res.status(404).json({message: 'No valid entry found for provided ID'});  //Returns 404 if no product found
        }
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({error: err});  //Returns 500 if there is an error
    });
        });

6> update similarly general get route to fetch all products

7> update similarly delete route

8> update similarly patch route

###############################################################################################################
VALIDATION 

1> make the name and price as required fields in the schema
    -  name: { type: String, required: true },  //Product name, required field
       price: {type: Number, required: true },  //Product price, required field

2> CONTROLLING WHAT FIELDS ARE OUTPUTTED AND ADDING META DATA TO GET RESPONSES
    -   ONLY NEW CHANGE HERE:
            router.get('/', (req, res, next) => {          // syntax :  router.get('/path', handler)
    Product.find()
    .select('name price _id')  //Selects only the name, price and _id fields from the product documents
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
                        _id: doc._id,
                        request: {
                            type: 'GET',
                            url: 'http://localhost:3000/products/' + doc._id  //URL to get the product details
                        }
                    }
                })
            }
            res.status(200).json(response);  //Returns the list of products with status 200


3> SAME THING FOR POST
    -    product.save()                                                      // method provided by mongoose on mongoose models
    .then(result => {
        console.log(result);
        res.status(201).json({
        message: 'Created product successfully',
        createdProduct: {
            name: result.name,
            price: result.price,
            _id: result._id,
            request: {
                type: 'GET',
                url: 'http://localhost:3000/products/' + result._id  //URL to get the product details
            }
        }
    });
    })


4> same thing for patch

5> same thing for delete

6> TO AVOID DEPRECATED warning /ERROR
in app.js
below mongoose.connect
    - mongoose.Promise = global.Promise;  //Use global Promise library for mongoose

##################################################################################################################################################
CREATING A SCHEMA FOR ORDERS

1> Inside models folder create order.js
    - const mongoose = require('mongoose');  //MongoDB object modeling tool

        const orderSchema = mongoose.Schema({
            _id : mongoose.Schema.Types.ObjectId,  //Unique identifier for each product
            product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },  //Reference to the Product model, required field
            quantity: { type: Number, default: 1 }  //Quantity of the product
        });

        module.exports = mongoose.model('Product', productShema);

2> in orders.js
- update get route
- update post route

- now in post route we dont want prodcuts that dont exist to be posted as order hence
    - import Product
    - add checks to ensure the product exists
    -   router.post('/', (req, res, next) => {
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
    });

3> in the same way update DELETE route and particular order GET route

###################################################################################################################################################
INTEGRATING PRODUCT DETAILS WITHIN ORDER DETAILS, I.E POPULATING ORDERS
VIA populate() method

in orders.js for get request
    - after select() method
        - .populate('product')           //to fetch all details of products
                                or
        - .populate('product', 'name price')


##################################################################################################################################################
UPLOADING IMAGE ON POST

1> INSTALL MULTER
    * MULTER accepts form type data not only json type binary data.
    * hence for image multer is needed
        - npm install --save multer

2> GO TO products.js in /routes
    - const multer = require('multer');
    - const upload = multer({dest: 'uploads/'});

3> then in post route
    - router.post('/', upload.single('productImage'), (req, res, next) => {             // upload single is a method provided by multer to handle single file uploads        // 'productImage' is the name of the file field in the form
    

    console.log(req.file);  //Logs the uploaded file information

4> RUNNING INSTRUCTIONS :>> RUN THIS IN POSTMAN USING FORM TYPE INPUT AND NOT JSON TYPE / BODY TYPE.

5> TO CUSTOMIZE HOW THE FILE / IN THIS CASE IMAGE IS STORED
    INSIDE PRODUCTS.JS
        -  const storage = multer.diskStorage({
            destination: function(req, file, cb){
                cb(null, './uploads/');       //null is the space to specify for error
            }
            filename: function(req, file, cb){
                cb(null, new Date().toISOString() + file.originalname);      // or simply a plain file.filename or file.fieldname will also suffize
            }
        })

    
    *change upload scheme
    const upload = multer({storage: storage});  //Creates a multer instance with the specified storage configuration

*NOTE:
TO LIMIT THE SIZE OF IMAGE / SIZE
    -   const upload = multer({storage: storage, limits:{
        fileSize: 1024 * 1024 * 5        // Limiting it to 5 Mb
    }});

###################################################################################################################################################
FILTERING TO PUT CONSTRAINTS ON IMAGE FILE SUCH AS ONLY ALLOWING JPEG AND PNG

    - const fileFilter = (req, file, cb) => {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png'){
            cb(null, true);
        }
        else{
            cb(null, false);
        }
    };

*change upload function
    - const upload = multer({
        storage: storage, 
        limits:{
        fileSize: 1024 * 1024 * 5        // Limiting it to 5 Mb
    },
    fileFilter: fileFilter
    });

###################################################################################################################################################
GETTING THE IMAGe FILES DURING GET ReQUEST AND DURING POST TO POST IT

1> in models/product.js
 - add the producImage field
        productImage: {type: String, required: true} //Product price, required field         //String type because it stores a url to the image

2> in routes/products.js
    - add the productImage field to post route

3> in routes/products.js
    -   in individual and overall get request change .select() method
            .select('name price _id productImage')  //Selects only the name, price and _id and productImage fields from the product document

    -   in individual and overall get request add productImage retrieval to return block

4> TO ACCESS THE UPLOADED IMAGE IN THE BROWSER
    - go to app.js
    - add the line (new middleware to access images)
            
            app.use(express.static('uploads'));         
            
            // will access the image at link http://localhost:3000/template1.jpg which is not the correct full link

                                        ( or )


            app.use('/uploads', express.static('uploads'));

            // will access the image at the link http://localhost:3000/uploads/template1.jpg which is the correct full link


###################################################################################################################################################
.env file configuration

1> INSTALLATION
    -   npm install dotenv

2> CREATE A .env FILE AND ADD MONGODB URL

3> IN app.js 
    - ADD
            - require('dotenv').config();

4> CONNECT
    mongoose.connect(process.env.MONGO_ATLAS_URI);