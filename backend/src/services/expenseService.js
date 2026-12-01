const mongoose = require('mongoose');
const Trip = require('../models/Trip');
const Expense = require('../models/Expense');
const { ALLOWED_CATEGORIES, ALLOWED_CURRENCIES } = require('../models/Expense');

/**
 * Validate input fields for creating or updating an expense.
 */
const validateExpenseInput = (data, isUpdate = false) => {
  const errors = [];

  // Category
  if (!isUpdate || data.category !== undefined) {
    if (!data.category || typeof data.category !== 'string') {
      errors.push('Category is required.');
    } else if (!ALLOWED_CATEGORIES.includes(data.category.toLowerCase().trim())) {
      errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`);
    }
  }

  // Amount
  if (!isUpdate || data.amount !== undefined) {
    if (data.amount === undefined || data.amount === null || data.amount === '') {
      errors.push('Amount is required.');
    } else {
      const num = Number(data.amount);
      if (isNaN(num) || !isFinite(num) || num <= 0) {
        errors.push('Amount must be a finite positive number greater than 0.');
      }
    }
  }

  // Currency
  if (data.currency !== undefined) {
    if (typeof data.currency !== 'string' || !ALLOWED_CURRENCIES.includes(data.currency.toUpperCase().trim())) {
      errors.push(`Currency must be one of: ${ALLOWED_CURRENCIES.join(', ')}.`);
    }
  }

  // Description
  if (!isUpdate || data.description !== undefined) {
    if (!data.description || typeof data.description !== 'string' || data.description.trim() === '') {
      errors.push('Description is required and cannot be empty.');
    } else if (data.description.trim().length > 250) {
      errors.push('Description cannot exceed 250 characters.');
    }
  }

  // Expense Date
  if (!isUpdate || data.expenseDate !== undefined) {
    if (!data.expenseDate) {
      errors.push('Expense date is required.');
    } else {
      const parsedDate = new Date(data.expenseDate);
      if (isNaN(parsedDate.getTime())) {
        errors.push('Expense date must be a valid date.');
      }
    }
  }

  return errors;
};

/**
 * Create a new Expense belonging to a user's Trip.
 */
const createExpense = async (userId, tripId, data) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    const error = new Error('Invalid trip ID format.');
    error.statusCode = 404;
    throw error;
  }

  // Verify trip belongs to user
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const error = new Error('Trip not found.');
    error.statusCode = 404;
    throw error;
  }

  const validationErrors = validateExpenseInput(data, false);
  if (validationErrors.length > 0) {
    const error = new Error(validationErrors.join(' '));
    error.statusCode = 400;
    throw error;
  }

  const payload = {
    tripId,
    userId,
    category: data.category.toLowerCase().trim(),
    amount: Number(Number(data.amount).toFixed(2)),
    currency: data.currency ? data.currency.toUpperCase().trim() : (trip.currency || 'INR'),
    description: data.description.trim(),
    expenseDate: new Date(data.expenseDate),
  };

  const expense = await Expense.create(payload);
  return expense;
};

/**
 * Retrieve all expenses for a trip belonging to the authenticated user.
 */
const getExpenses = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    const error = new Error('Invalid trip ID format.');
    error.statusCode = 404;
    throw error;
  }

  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const error = new Error('Trip not found.');
    error.statusCode = 404;
    throw error;
  }

  return await Expense.find({ tripId, userId }).sort({ expenseDate: -1, createdAt: -1 });
};

/**
 * Retrieve a single expense by ID, strictly enforcing user and trip ownership.
 */
const getExpenseById = async (userId, tripId, expenseId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId) || !mongoose.Types.ObjectId.isValid(expenseId)) {
    return null;
  }

  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    return null;
  }

  return await Expense.findOne({ _id: expenseId, tripId, userId });
};

/**
 * Update an existing expense belonging to the authenticated user's trip.
 */
const updateExpense = async (userId, tripId, expenseId, updateData) => {
  if (!mongoose.Types.ObjectId.isValid(tripId) || !mongoose.Types.ObjectId.isValid(expenseId)) {
    return null;
  }

  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    return null;
  }

  const expense = await Expense.findOne({ _id: expenseId, tripId, userId });
  if (!expense) {
    return null;
  }

  // Protect immutable fields
  const safeData = { ...updateData };
  delete safeData._id;
  delete safeData.tripId;
  delete safeData.userId;
  delete safeData.createdAt;
  delete safeData.updatedAt;

  const validationErrors = validateExpenseInput(safeData, true);
  if (validationErrors.length > 0) {
    const error = new Error(validationErrors.join(' '));
    error.statusCode = 400;
    throw error;
  }

  if (safeData.category !== undefined) expense.category = safeData.category.toLowerCase().trim();
  if (safeData.amount !== undefined) expense.amount = Number(Number(safeData.amount).toFixed(2));
  if (safeData.currency !== undefined) expense.currency = safeData.currency.toUpperCase().trim();
  if (safeData.description !== undefined) expense.description = safeData.description.trim();
  if (safeData.expenseDate !== undefined) expense.expenseDate = new Date(safeData.expenseDate);

  await expense.save();
  return expense;
};

/**
 * Delete an expense belonging to the authenticated user's trip.
 */
const deleteExpense = async (userId, tripId, expenseId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId) || !mongoose.Types.ObjectId.isValid(expenseId)) {
    return false;
  }

  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    return false;
  }

  const result = await Expense.deleteOne({ _id: expenseId, tripId, userId });
  return result.deletedCount === 1;
};

/**
 * Calculate dynamic expense summary and budget analytics for a trip.
 * Safe currency handling: does NOT silently combine incompatible currencies.
 */
const getExpenseSummary = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    const error = new Error('Invalid trip ID format.');
    error.statusCode = 404;
    throw error;
  }

  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const error = new Error('Trip not found.');
    error.statusCode = 404;
    throw error;
  }

  const expenses = await Expense.find({ tripId, userId });
  const primaryCurrency = trip.currency || 'INR';

  // Initialize all category totals
  const categoryTotals = {
    transport: 0,
    accommodation: 0,
    food: 0,
    activities: 0,
    shopping: 0,
    other: 0,
  };

  let totalSpent = 0;
  const unconvertedExpenses = [];

  for (const exp of expenses) {
    if (exp.currency === primaryCurrency) {
      totalSpent += exp.amount;
      if (categoryTotals[exp.category] !== undefined) {
        categoryTotals[exp.category] += exp.amount;
      } else {
        categoryTotals.other += exp.amount;
      }
    } else {
      // Incompatible currency: do NOT invent exchange rates
      unconvertedExpenses.push({
        id: exp._id,
        category: exp.category,
        amount: exp.amount,
        currency: exp.currency,
        description: exp.description,
      });
    }
  }

  // Round values cleanly to 2 decimal places
  totalSpent = Number(totalSpent.toFixed(2));
  for (const cat of Object.keys(categoryTotals)) {
    categoryTotals[cat] = Number(categoryTotals[cat].toFixed(2));
  }

  // Calculate remaining budget
  let remaining = null;
  if (trip.budget && trip.budget > 0) {
    remaining = Number((trip.budget - totalSpent).toFixed(2));
  }

  return {
    tripId: trip._id,
    currency: primaryCurrency,
    budget: trip.budget > 0 ? trip.budget : null,
    totalSpent,
    remaining,
    categoryTotals,
    expenseCount: expenses.length,
    matchingExpenseCount: expenses.length - unconvertedExpenses.length,
    hasCrossCurrencyExpenses: unconvertedExpenses.length > 0,
    unconvertedExpenses:
      unconvertedExpenses.length > 0
        ? {
            count: unconvertedExpenses.length,
            items: unconvertedExpenses,
            note: 'Expenses in currencies different from the Trip primary currency are tracked separately to avoid inaccurate sums without real-time exchange rates.',
          }
        : null,
  };
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  validateExpenseInput,
};
