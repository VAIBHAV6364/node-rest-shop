const express = require("express");
const app = express();
require('dotenv').config();

const productRoutes = require('./api/routes/products');
const ordersRoutes = require('./api/routes/orders');
const bodyParser = require('body-parser');  //Middleware to parse incoming request bodies
const mongoose = require('mongoose');  //MongoDB object modeling tool

const morgan = require('morgan');  //Logging middleware
app.use(morgan('dev'));  //Logs HTTP requests in the console

app.use('/uploads',express.static('uploads'));

app.use(bodyParser.urlencoded({extended: false}));  //Parse URL-encoded bodies (as sent by HTML forms)
app.use(bodyParser.json());  //Parse JSON bodies (as sent by API clients)


mongoose.connect(process.env.MONGO_ATLAS_URI);
mongoose.Promise = global.Promise;  //Use global Promise library for mongoose

app.use((req, res, next) => {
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
//CORS errors are not seen in POSTMAN because POSTMAN is a testing tool and does not enforce CORS like browsers do. Browsers enforce CORS to prevent security issues when making requests to different origins. POSTMAN does not have this restriction, so it can make requests without CORS errors.

app.use('/products', productRoutes);  //Directs all requests to /products to the productRoutes module in products.js so we dont have to use /products everytime, just use /

app.use('/orders', ordersRoutes);  //Directs all requests to /orders to the ordersRoutes module in orders.js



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

//Generic GET route  
/*
app.use((req, res, next) => {
    res.status(200).json({
        message: 'It works!'
    });
});
*/

module.exports = app;
