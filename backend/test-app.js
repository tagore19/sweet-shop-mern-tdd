// test-app: exports express app (no listen) for use in tests
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/sweetshop";
mongoose.set('strictQuery', false);
mongoose.connect(MONGO_URL).catch(e => {
  // connection errors will be handled in tests if using in-memory server
  console.error("Mongo connect error (test-app):", e.message);
});
const sweetSchema = new mongoose.Schema({
  name:{type:String, required:true},
  category:{type:String, default:"misc"},
  price:{type:Number, required:true, min:0},
  quantity:{type:Number, required:true, min:0},
  description:{type:String, default:""}
}, {timestamps:true});
const Sweet = mongoose.models.Sweet || mongoose.model("Sweet", sweetSchema);
// routes
app.post("/api/v1/sweets", async (req,res)=>{
  try{
    const s = new Sweet(req.body);
    await s.save();
    res.status(201).json(s);
  }catch(err){ res.status(400).json({error:err.message}); }
});
app.get("/api/v1/sweets", async (req,res)=>{
  const {search, category, min_price, max_price, sort_by, order} = req.query;
  const q = {};
  if(search) q.name = {$regex: search, $options: "i"};
  if(category) q.category = category;
  if(min_price) q.price = {...q.price, $gte: Number(min_price)};
  if(max_price) q.price = {...q.price, $lte: Number(max_price)};
  let cursor = Sweet.find(q);
  if(sort_by){
    const sortObj = {};
    sortObj[sort_by] = order === "desc" ? -1 : 1;
    cursor = cursor.sort(sortObj);
  }
  const sweets = await cursor.exec();
  res.json(sweets);
});
app.get("/api/v1/sweets/:id", async (req,res)=>{
  const s = await Sweet.findById(req.params.id);
  if(!s) return res.status(404).json({error:"Not found"});
  res.json(s);
});
app.put("/api/v1/sweets/:id", async (req,res)=>{
  const s = await Sweet.findByIdAndUpdate(req.params.id, req.body, {new:true, runValidators:true});
  if(!s) return res.status(404).json({error:"Not found"});
  res.json(s);
});
app.delete("/api/v1/sweets/:id", async (req,res)=>{
  const s = await Sweet.findByIdAndDelete(req.params.id);
  if(!s) return res.status(404).json({error:"Not found"});
  res.status(204).send();
});
app.post("/api/v1/sweets/:id/purchase", async (req,res)=>{
  const qty = Number(req.body.quantity || 0);
  if(qty <= 0) return res.status(400).json({error:"Quantity must be > 0"});
  const session = await mongoose.startSession();
  try{
    session.startTransaction();
    const sweet = await Sweet.findById(req.params.id).session(session);
    if(!sweet){ await session.abortTransaction(); return res.status(404).json({error:"Not found"}); }
    if(sweet.quantity < qty){ await session.abortTransaction(); return res.status(400).json({error:"Insufficient stock"}); }
    sweet.quantity -= qty;
    await sweet.save({session});
    await session.commitTransaction();
    res.json(sweet);
  }catch(err){
    await session.abortTransaction();
    res.status(500).json({error:err.message});
  }finally{ session.endSession(); }
});
app.post("/api/v1/sweets/:id/restock", async (req,res)=>{
  const qty = Number(req.body.quantity || 0);
  if(qty <= 0) return res.status(400).json({error:"Quantity must be > 0"});
  const sweet = await Sweet.findByIdAndUpdate(req.params.id, {$inc: {quantity: qty}}, {new:true});
  if(!sweet) return res.status(404).json({error:"Not found"});
  res.json(sweet);
});
module.exports = app;
