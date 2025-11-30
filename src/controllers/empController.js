const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Employee = require('../models/Employee');

exports.listEmployees = async (req, res) => {
  try {
    const { department, position, q } = req.query;
    const filter = {};
    if (department) filter.department = department;
    if (position) filter.position = position;
    if (q) filter.$or = [
      { first_name: new RegExp(q, 'i') },
      { last_name: new RegExp(q, 'i') },
      { email: new RegExp(q, 'i') }
    ];

    const employees = await Employee.find(filter);
    const out = employees.map(e => ({
      employee_id: e._id,
      first_name: e.first_name,
      last_name: e.last_name,
      email: e.email,
      position: e.position,
      salary: e.salary,
      date_of_joining: e.date_of_joining,
      department: e.department,
      profile_pic: e.profile_pic ? `/uploads/${e.profile_pic}` : null
    }));
    return res.status(200).json(out);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

exports.createEmployee = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ status: false, errors: errors.array() });

  try {
    const data = req.body;
    if (req.file) data.profile_pic = req.file.filename;
    const emp = new Employee(data);
    await emp.save();
    return res.status(201).json({ message: 'Employee created successfully.', employee_id: emp._id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

exports.getEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ status: false, message: 'Invalid ID' });

    const emp = await Employee.findById(id);
    if (!emp) return res.status(404).json({ status: false, message: 'Employee not found' });

    return res.status(200).json({
      employee_id: emp._id,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      position: emp.position,
      salary: emp.salary,
      date_of_joining: emp.date_of_joining,
      department: emp.department,
      profile_pic: emp.profile_pic ? `/uploads/${emp.profile_pic}` : null
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

exports.updateEmployee = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ status: false, message: 'Invalid ID' });
  try {
    const data = req.body;
    if (req.file) data.profile_pic = req.file.filename;
    data.updated_at = new Date();
    await Employee.findByIdAndUpdate(id, data);
    return res.status(200).json({ message: 'Employee details updated successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

exports.deleteEmployee = async (req, res) => {
  const { eid } = req.query;
  if (!eid) return res.status(400).json({ status: false, message: 'Provide eid query param' });
  if (!mongoose.Types.ObjectId.isValid(eid)) return res.status(400).json({ status: false, message: 'Invalid ID' });
  try {
    await Employee.findByIdAndDelete(eid);
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

exports.searchEmployees = async (req, res) => {
  try {
    const { department, position } = req.query;
    const filter = {};
    
    if (department) filter.department = new RegExp(department, 'i');
    if (position) filter.position = new RegExp(position, 'i');
    
    if (!department && !position) {
      return res.status(400).json({ 
        status: false, 
        message: 'Please provide department or position query parameter' 
      });
    }

    const employees = await Employee.find(filter);
    const out = employees.map(e => ({
      employee_id: e._id,
      first_name: e.first_name,
      last_name: e.last_name,
      email: e.email,
      position: e.position,
      salary: e.salary,
      date_of_joining: e.date_of_joining,
      department: e.department,
      profile_pic: e.profile_pic ? `/uploads/${e.profile_pic}` : null
    }));
    return res.status(200).json(out);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};