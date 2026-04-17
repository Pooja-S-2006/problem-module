const express = require('express');
const router = express.Router();
const Problem = require('../models/Problem');
const problemValidation = require('../middleware/validation');
const logger = require('../utils/logger');

// Get all problems with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      difficulty,
      category,
      tags,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = { isPublic: true, isActive: true };
    
    if (difficulty) {
      filter.difficulty = difficulty;
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (tags) {
      filter.tags = { $in: tags.split(',') };
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (page - 1) * limit;

    const problems = await Problem.find(filter)
      .select('title description difficulty category tags statistics createdAt')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Problem.countDocuments(filter);

    res.json({
      problems,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    logger.error('Error fetching problems:', error);
    res.status(500).json({ error: 'Failed to fetch problems' });
  }
});

// Get problem by ID
router.get('/:id', async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id)
      .populate('category', 'name')
      .populate('createdBy', 'username');

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    if (!problem.isPublic || !problem.isActive) {
      return res.status(403).json({ error: 'Problem not accessible' });
    }

    // Don't send hidden test cases to users
    const problemData = problem.toObject();
    problemData.testCases = problem.testCases.filter(tc => !tc.isHidden);

    res.json(problemData);

  } catch (error) {
    logger.error('Error fetching problem:', error);
    res.status(500).json({ error: 'Failed to fetch problem' });
  }
});

// Create new problem
router.post('/', problemValidation.createProblem, async (req, res) => {
  try {
    const problem = new Problem({
      ...req.body,
      createdBy: req.user?.id || '507f1f77bcf86cd799439011' // Default user for demo
    });

    await problem.save();
    
    logger.info(`Problem created: ${problem._id}`);
    res.status(201).json(problem);

  } catch (error) {
    logger.error('Error creating problem:', error);
    res.status(500).json({ error: 'Failed to create problem' });
  }
});

// Update problem
router.put('/:id', problemValidation.updateProblem, async (req, res) => {
  try {
    const problem = await Problem.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    logger.info(`Problem updated: ${problem._id}`);
    res.json(problem);

  } catch (error) {
    logger.error('Error updating problem:', error);
    res.status(500).json({ error: 'Failed to update problem' });
  }
});

// Delete problem
router.delete('/:id', async (req, res) => {
  try {
    const problem = await Problem.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    logger.info(`Problem deleted: ${problem._id}`);
    res.json({ message: 'Problem deleted successfully' });

  } catch (error) {
    logger.error('Error deleting problem:', error);
    res.status(500).json({ error: 'Failed to delete problem' });
  }
});

// Get problem statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id)
      .select('statistics');

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    res.json({
      totalSubmissions: problem.statistics.totalSubmissions,
      correctSubmissions: problem.statistics.correctSubmissions,
      successRate: problem.statistics.totalSubmissions > 0 
        ? (problem.statistics.correctSubmissions / problem.statistics.totalSubmissions) * 100 
        : 0,
      averageTime: problem.statistics.averageTime,
      averageMemory: problem.statistics.averageMemory
    });

  } catch (error) {
    logger.error('Error fetching problem stats:', error);
    res.status(500).json({ error: 'Failed to fetch problem statistics' });
  }
});

// Submit solution and update statistics
router.post('/:id/submit', async (req, res) => {
  try {
    const { passed, executionTime, memoryUsage } = req.body;
    
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    await problem.updateStatistics({
      passed: passed || false,
      executionTime: executionTime,
      memoryUsage: memoryUsage
    });

    logger.info(`Solution submitted for problem ${req.params.id}: ${passed ? 'PASSED' : 'FAILED'}`);
    
    res.json({
      message: 'Solution submitted successfully',
      statistics: problem.statistics
    });

  } catch (error) {
    logger.error('Error submitting solution:', error);
    res.status(500).json({ error: 'Failed to submit solution' });
  }
});

// Get popular problems
router.get('/popular/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const problems = await Problem.getPopular(parseInt(limit));
    
    res.json(problems);

  } catch (error) {
    logger.error('Error fetching popular problems:', error);
    res.status(500).json({ error: 'Failed to fetch popular problems' });
  }
});

// Get recommended problems
router.get('/recommended/list', async (req, res) => {
  try {
    const { difficulty = 'medium', limit = 10 } = req.query;
    
    const problems = await Problem.getRecommended(difficulty, parseInt(limit));
    
    res.json(problems);

  } catch (error) {
    logger.error('Error fetching recommended problems:', error);
    res.status(500).json({ error: 'Failed to fetch recommended problems' });
  }
});

module.exports = router;
