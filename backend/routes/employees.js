import express from 'express';
import Employee from '../models/Employee.js';

const router = express.Router();

// GET all employees (supports search, filtering, and sorting)
router.get('/', async (req, res, next) => {
  try {
    const { search, department, role, status, sortBy, sortOrder } = req.query;
    const filter = {};

    // Apply Search (case-insensitive search on firstName, lastName, and email)
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
      ];
    }

    // Apply Filters
    if (department) filter.department = department;
    if (role) filter.role = role;
    if (status) filter.status = status;

    // Apply Sorting
    let sort = { createdAt: -1 }; // Default sort: newest first
    if (sortBy) {
      const order = sortOrder === 'asc' ? 1 : -1;
      sort = { [sortBy]: order };
    }

    const employees = await Employee.find(filter).sort(sort);
    res.json(employees);
  } catch (error) {
    next(error);
  }
});

// GET single employee by ID
router.get('/:id', async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    // Cast error (e.g., invalid ObjectId)
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid employee ID format' });
    }
    next(error);
  }
});

// POST create a new employee
router.post('/', async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, role, department, salary, status } = req.body;

    // Check unique email first to give a friendly error message
    const existingEmployee = await Employee.findOne({ email: email?.toLowerCase() });
    if (existingEmployee) {
      return res.status(400).json({ error: 'An employee with this email address already exists' });
    }

    const newEmployee = new Employee({
      firstName,
      lastName,
      email,
      phone,
      role,
      department,
      salary,
      status,
    });

    const savedEmployee = await newEmployee.save();
    res.status(201).json(savedEmployee);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    next(error);
  }
});

// PUT update an employee by ID
router.put('/:id', async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, role, department, salary, status } = req.body;

    // Check if the employee exists
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Check for email collision
    if (email && email.toLowerCase() !== employee.email.toLowerCase()) {
      const emailCollision = await Employee.findOne({ email: email.toLowerCase() });
      if (emailCollision) {
        return res.status(400).json({ error: 'An employee with this email address already exists' });
      }
    }

    // Update details
    employee.firstName = firstName ?? employee.firstName;
    employee.lastName = lastName ?? employee.lastName;
    employee.email = email ?? employee.email;
    employee.phone = phone ?? employee.phone;
    employee.role = role ?? employee.role;
    employee.department = department ?? employee.department;
    employee.salary = salary ?? employee.salary;
    employee.status = status ?? employee.status;

    const updatedEmployee = await employee.save();
    res.json(updatedEmployee);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid employee ID format' });
    }
    next(error);
  }
});

// DELETE an employee by ID
router.delete('/:id', async (req, res, next) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    if (!deletedEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ message: 'Employee successfully removed', id: req.params.id });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid employee ID format' });
    }
    next(error);
  }
});

export default router;
