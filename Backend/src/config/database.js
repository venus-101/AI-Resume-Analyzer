const mongoose = require('mongoose') // connects express server and mongodb databse

async function connectToDB(params) {
   try{
    await mongoose.connect(process.env.MONGO_URI);
   console.log("Connected to DB");
   }
   catch(err){
    console.log(err);
   }
}

module.exports = connectToDB;