const dns = require('dns').promises;   // or just require('dns') in older Node
dns.setServers(['8.8.8.8', '1.1.1.1']);   // to fix DNS refused block error

const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();
const app = express();
app.use(express.json());

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// Schema
const employeeSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true },
  department: { 
    type: String, 
    required: true, 
    enum: ["HR","IT","Finance","Marketing"] 
  },
  designation: { type: String, required: true },
  salary: { type: Number, required: true, min: 1 },
  dateOfJoining: { type: Date, required: true },
  employmentType: { 
    type: String, 
    required: true, 
    enum: ["Full-time","Part-time","Contract"] 
  },
  status: { 
    type: String, 
    enum: ["Active","Inactive"], 
    default: "Active" 
  }
});

const Employee = mongoose.model("Employee", employeeSchema);


// ================= ROUTES =================

// Create
app.post("/employees", async (req, res) => {
  try {
    const emp = await Employee.create(req.body);
    res.status(201).json(emp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Search
app.get("/employees/search", async (req, res) => {
  try {
    const { name, department } = req.query;
    let query = {};

    if (name) query.fullName = { $regex: name, $options: "i" };
    if (department) query.department = department;

    const result = await Employee.find(query);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Get All
app.get("/employees", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get by ID
app.get("/employees/:id", async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Not found" });
    res.status(200).json(emp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update
app.put("/employees/:id", async (req, res) => {
  try {
    const emp = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!emp) return res.status(404).json({ message: "Not found" });
    res.status(200).json(emp);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete
app.delete("/employees/:id", async (req, res) => {
  try {
    const emp = await Employee.findByIdAndDelete(req.params.id);
    if (!emp) return res.status(404).json({ message: "Not found" });
    res.status(200).json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));