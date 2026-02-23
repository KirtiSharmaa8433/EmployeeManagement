const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const Employee = require("./employeeModel");

const app = express();
app.use(express.json());


// ---------------- DATABASE CONNECTION ----------------
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("DB Error:", err));


// ---------------- CREATE EMPLOYEE ----------------
app.post("/employees", async (req, res) => {
  try {
    const employee = new Employee(req.body);
    await employee.save();
    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// ---------------- GET ALL EMPLOYEES ----------------
app.get("/employees", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---------------- SEARCH EMPLOYEE ----------------
// IMPORTANT: Must come before /:id
app.get("/employees/search", async (req, res) => {
  try {
    const { name, department } = req.query;
    let filter = {};

    if (name) {
      filter.fullName = { $regex: name, $options: "i" };
    }

    if (department) {
      filter.department = department;
    }

    const employees = await Employee.find(filter);
    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---------------- GET EMPLOYEE BY ID ----------------
app.get("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---------------- UPDATE EMPLOYEE ----------------
app.put("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// ---------------- DELETE EMPLOYEE ----------------
app.delete("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});