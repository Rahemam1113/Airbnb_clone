const mongoose = require("mongoose");//importing mongoose
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema ({// this is a schema for the table (like column names)
    title: {
        type: String,
        required: true,
    },
    description: String,
    image: {
        type: String,
        default: "https://unsplash.com/photos/white-and-brown-concrete-building-under-blue-sky-during-daytime-_TPTXZd9mOo",
        set: (v) => 
            v === "" 
              ? "https://unsplash.com/photos/white-and-brown-concrete-building-under-blue-sky-during-daytime-_TPTXZd9mOo"
              : v,
    },
    price: Number,
    location: String,
    country: String,
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
});

listingSchema.post("findOneAndDelete", async (listing) => {
    if(listing){
        await Review.deleteMany({_id : {$in: listing.reviews}})
    }
});

const Listing = mongoose.model("Listing", listingSchema);//Listing is the name of the table and listingSchema is the attributes name in the table 
module.exports = Listing;  //creates a module
