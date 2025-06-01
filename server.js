const express= require('express');
const dotenv= require('dotenv');
const mongoose =require('mongoose')
const cors= require('cors');
const recipeRoutes=require('./routes/recipes');
const authRoutes=require("./routes/auth")

dotenv.config();

const app= express();

//MWs
app.use(cors());
app.use(express.json());
app.use("/api/recipes",recipeRoutes);
app.use("/api/auth",authRoutes);
//THE MOON HAUNTS YOU just joking its a mongoose with a knife
mongoose.connect(process.env.MONGO_URI).then(()=>console.log("Connected to Mongodb")).catch((error)=>console.error("failed cause:",error))

//routes
app.get('/',(req,res)=>{
    res.send("API walking");
});

const PORT= process.env.PORT || 5000;

app.listen(PORT,()=>{console.log(`server running on port ${PORT}`)});