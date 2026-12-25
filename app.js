const express = require("express");//importing express
const app = express();//using express
const mongoose = require("mongoose");//importing mongoose
const Listing = require("./models/listing.js");//importing listing.js 
const path = require("path");//importing path
const methodOverride = require("method-override");//importing methodoverride
const ejsMate = require("ejs-mate");//importing ejsmate which make the template easier
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");
const { wrap } = require("module");

const listings = require("./routes/listings.js");


//when working locally use this "mongodb://127.0.0.1:27017/wanderlust"
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
// const MONGO_URL = "mongodb+srv://mdhameed47gh_db_user:GdGXsVqPWwJouh9O@cluster0.wrruvld.mongodb.net/"; //stores the MongoDB connection address in a constant named MONGO_URL
//below is for online 
// const MONGO_URL = process.env.MONGODB_URI;

main()//this main is called for the connection to. establish 
.then(() => {
    console.log("connected to DB");
})
.catch((err) => {
    console.log(err);
});//handling error

async function main(){
    await mongoose.connect(MONGO_URL);//connection to the mongo db 
}

app.set("view engine", "ejs"); //setting up view engine which help dynamically update on ejs
app.set("views", path.join(__dirname,"views"))//this sets the path  to views folder
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));//this serves the css files / static files from public folder

app.get("/", (req,res) => {
    res.send("This is Root");//an API 
})



const validateReview  = (req, res, next)=>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=> el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

app.use("/listings", listings);

//Reviews
//Post Review route
app.post("/listings/:id/reviews", validateReview, wrapAsync(async(req, res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    res.redirect(`/listings/${listing._id}`);
}));

//Delete Review Route
app.delete("/listings/:id/reviews/:reviewId", 
    wrapAsync(async (req, res) => {
        let { id, reviewId } = req.params;

        await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
        await Review.findByIdAndDelete(reviewId);

        res.redirect(`/listings/${id}`)
}));


app.use((req, res, next)=>{
    next(new ExpressError(404, "Page Not Found"));
})

app.use((err, req, res, next)=>{
    let {statusCode=500, message ="something went wrong"} = err;
    // res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs", { message });
})

app.listen(8080, () => {
    console.log("server is active");//this make a port 
});


