import mongoose from 'mongoose';
import Customer from '../models/Customer.js';

const STATUSES = ['New', 'Contacted', 'Converted', 'Lost'];

function validateObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid MongoDB record ID');
    error.statusCode = 400;
    throw error;
  }
}

function validateCustomer(input, isUpdate = false) {
  const allowed = ['name', 'email', 'phone', 'company', 'interest', 'status', 'nextFollowUp', 'notes'];
  const updates = {};
  for (const key of allowed) {
    if (input[key] !== undefined) updates[key] = input[key];
  }
  if (!isUpdate) {
    if (!updates.name?.trim()) throw Object.assign(new Error('Name is required'), { statusCode: 400 });
    if (!updates.email?.trim()) throw Object.assign(new Error('Email is required'), { statusCode: 400 });
  }
  if (updates.email !== undefined) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
      throw Object.assign(new Error('A valid email address is required'), { statusCode: 400 });
    }
  }
  if (updates.status !== undefined && !STATUSES.includes(updates.status)) {
    throw Object.assign(new Error(`Status must be one of: ${STATUSES.join(', ')}`), { statusCode: 400 });
  }
  if (updates.nextFollowUp !== undefined && updates.nextFollowUp !== null && updates.nextFollowUp !== '') {
    const date = new Date(updates.nextFollowUp);
    if (Number.isNaN(date.getTime())) throw Object.assign(new Error('Invalid follow-up date'), { statusCode: 400 });
    updates.nextFollowUp = date;
  } else if (updates.nextFollowUp !== undefined) {
    updates.nextFollowUp = null;
  }
  return updates;
}

export async function createCustomer(req, res) {
  const customer = await Customer.create(validateCustomer(req.body));
  res.status(201).json(customer);
}

export async function getCustomers(req, res) {
  const { search = '', status, sort = '-createdAt', page = '1', limit = '100' } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { name: regex }, { email: regex }, { phone: regex }, { company: regex }, { interest: regex }
    ];
  }
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageLimit = Math.min(500, Math.max(1, Number.parseInt(limit, 10) || 100));
  const [customers, total] = await Promise.all([
    Customer.find(filter).sort(sort).skip((pageNumber - 1) * pageLimit).limit(pageLimit),
    Customer.countDocuments(filter)
  ]);
  res.json({ customers, total, page: pageNumber, pages: Math.ceil(total / pageLimit) });
}

export async function getCustomer(req, res) {
  validateObjectId(req.params.id);
  const customer = await Customer.findById(req.params.id);
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json(customer);
}

export async function updateCustomer(req, res) {
  validateObjectId(req.params.id);
  const updates = validateCustomer(req.body, true);
  const customer = await Customer.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json(customer);
}

export async function deleteCustomer(req, res) {
  validateObjectId(req.params.id);
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json({ message: 'Customer deleted successfully', customer });
}

export async function getStats(req, res) {
  const [total, newCustomers, converted, pending, statusCounts] = await Promise.all([
    Customer.countDocuments(),
    Customer.countDocuments({ status: 'New' }),
    Customer.countDocuments({ status: 'Converted' }),
    Customer.countDocuments({ nextFollowUp: { $ne: null }, status: { $nin: ['Converted', 'Lost'] } }),
    Customer.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])
  ]);
  res.json({
    totalCustomers: total,
    newCustomers,
    convertedCustomers: converted,
    pendingFollowUps: pending,
    statusCounts: statusCounts.reduce((result, item) => ({ ...result, [item._id]: item.count }), {})
  });
}

export async function getFollowUps(req, res) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  const [today, overdue, upcoming, completed] = await Promise.all([
    Customer.find({ nextFollowUp: { $gte: start, $lt: end }, status: { $ne: 'Converted' } }).sort({ nextFollowUp: 1 }),
    Customer.find({ nextFollowUp: { $lt: start }, status: { $nin: ['Converted', 'Lost'] } }).sort({ nextFollowUp: 1 }),
    Customer.find({ nextFollowUp: { $gte: end }, status: { $ne: 'Converted' } }).sort({ nextFollowUp: 1 }),
    Customer.find({ status: 'Converted' }).sort({ updatedAt: -1 })
  ]);
  res.json({ today, overdue, upcoming, completed });
}
