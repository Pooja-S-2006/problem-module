const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  category: {
    type: String,
    required: true,
    ref: 'Category'
  },
  tags: [{
    type: String,
    trim: true
  }],
  inputFormat: {
    type: String,
    required: true
  },
  outputFormat: {
    type: String,
    required: true
  },
  constraints: [{
    type: String
  }],
  examples: [{
    input: String,
    output: String,
    explanation: String
  }],
  testCases: [{
    input: {
      type: String,
      required: true
    },
    output: {
      type: String,
      required: true
    },
    isHidden: {
      type: Boolean,
      default: false
    },
    weight: {
      type: Number,
      default: 1
    }
  }],
  solution: {
    approach: String,
    timeComplexity: String,
    spaceComplexity: String,
    referenceCode: [{
      language: String,
      code: String
    }]
  },
  hints: [{
    title: String,
    content: String
  }],
  statistics: {
    totalSubmissions: {
      type: Number,
      default: 0
    },
    correctSubmissions: {
      type: Number,
      default: 0
    },
    averageTime: Number,
    averageMemory: Number
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for search
problemSchema.index({ title: 'text', description: 'text', tags: 'text' });
problemSchema.index({ difficulty: 1 });
problemSchema.index({ category: 1 });
problemSchema.index({ createdAt: -1 });

// Virtual for success rate
problemSchema.virtual('successRate').get(function() {
  if (this.statistics.totalSubmissions === 0) return 0;
  return (this.statistics.correctSubmissions / this.statistics.totalSubmissions) * 100;
});

// Method to update statistics
problemSchema.methods.updateStatistics = async function(submissionResult) {
  this.statistics.totalSubmissions += 1;
  
  if (submissionResult.passed) {
    this.statistics.correctSubmissions += 1;
  }
  
  if (submissionResult.executionTime) {
    if (!this.statistics.averageTime) {
      this.statistics.averageTime = submissionResult.executionTime;
    } else {
      this.statistics.averageTime = 
        (this.statistics.averageTime * (this.statistics.totalSubmissions - 1) + submissionResult.executionTime) / 
        this.statistics.totalSubmissions;
    }
  }
  
  if (submissionResult.memoryUsage) {
    if (!this.statistics.averageMemory) {
      this.statistics.averageMemory = submissionResult.memoryUsage;
    } else {
      this.statistics.averageMemory = 
        (this.statistics.averageMemory * (this.statistics.totalSubmissions - 1) + submissionResult.memoryUsage) / 
        this.statistics.totalSubmissions;
    }
  }
  
  return this.save();
};

// Static method to get popular problems
problemSchema.statics.getPopular = function(limit = 10) {
  return this.find({ isPublic: true, isActive: true })
    .sort({ 'statistics.totalSubmissions': -1 })
    .limit(limit)
    .select('title difficulty category tags statistics');
};

// Static method to get recommended problems
problemSchema.statics.getRecommended = function(userDifficulty, limit = 10) {
  return this.find({ 
    difficulty: userDifficulty, 
    isPublic: true, 
    isActive: true 
  })
  .sort({ 'statistics.successRate': -1 })
  .limit(limit)
  .select('title difficulty category tags statistics');
};

module.exports = mongoose.model('Problem', problemSchema);
