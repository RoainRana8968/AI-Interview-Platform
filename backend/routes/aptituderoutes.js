// routes/aptitude.js
// Complete Aptitude API with MongoDB integration

const express = require('express');
const router = express.Router();
const Question = require('../models/aptitudequesSchema');
const { userauth } = require('../authorization/userauthorization');


/**
 * GET /aptitude/questions
 * Fetch all questions with optional filters
 * Query params: difficulty, category, topic, limit, skip
 */
router.get('/questions', async (req, res) => {
  try {
    const { difficulty, category, topic, limit = 50, skip = 0 } = req.query;

    // Build filter object
    const filter = {};

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    if (category) {
      filter.category = category;
    }

    if (topic) {
      filter.topic = topic;
    }

    // Fetch questions from database
    const questions = await Question.find(filter)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort({ createdAt: -1 });

    const totalCount = await Question.countDocuments(filter);

    res.json({
      success: true,
      count: questions.length,
      totalCount,
      questions,
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch questions',
    });
  }
});

/**
 * GET /aptitude/questions/:id
 * Fetch a single question by ID
 */
router.get('/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
    }

    const question = await Question.findById(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      question,
    });
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch question',
    });
  }
});

/**
 * GET /aptitude/questions-by-category/:category
 * Fetch questions by category
 */
router.get('/questions-by-category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const questions = await Question.find({ category })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort({ difficulty: 1 });

    const totalCount = await Question.countDocuments({ category });

    res.json({
      success: true,
      count: questions.length,
      totalCount,
      questions,
    });
  } catch (error) {
    console.error('Error fetching questions by category:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch questions',
    });
  }
});

/**
 * GET /aptitude/questions-by-difficulty/:difficulty
 * Fetch questions by difficulty level
 */
router.get('/questions-by-difficulty/:difficulty', async (req, res) => {
  try {
    const { difficulty } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const validDifficulties = ['easy', 'medium', 'hard'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid difficulty level. Must be: easy, medium, or hard',
      });
    }

    const questions = await Question.find({ difficulty })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort({ topic: 1 });

    const totalCount = await Question.countDocuments({ difficulty });

    res.json({
      success: true,
      count: questions.length,
      totalCount,
      questions,
    });
  } catch (error) {
    console.error('Error fetching questions by difficulty:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch questions',
    });
  }
});

/**
 * GET /aptitude/topics
 * Get all available topics
 */
router.get('/topics', async (req, res) => {
  try {
    const topics = await Question.distinct('topic');

    res.json({
      success: true,
      topics,
    });
  } catch (error) {
    console.error('Error fetching topics:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch topics',
    });
  }
});

/**
 * GET /aptitude/categories
 * Get all available categories
 */
router.get('/categories', async (req, res) => {
  try {
    const categories = await Question.distinct('category');

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch categories',
    });
  }
});

/**
 * GET /aptitude/stats
 * Get statistics about questions
 */
router.get('/stats', async (req, res) => {
  try {
    const totalQuestions = await Question.countDocuments();

    const byDifficulty = await Question.aggregate([
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 },
        },
      },
    ]);

    const byCategory = await Question.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    const byTopic = await Question.aggregate([
      {
        $group: {
          _id: '$topic',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      totalQuestions,
      byDifficulty,
      byCategory,
      byTopic,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch stats',
    });
  }
});

/**
 * POST /aptitude/check-answer
 * Check if the user's answer is correct
 */
router.post('/check-answer', async (req, res) => {
  try {
    const { questionId, selectedOption } = req.body;

    if (!questionId || selectedOption === undefined) {
      return res.status(400).json({
        success: false,
        error: 'questionId and selectedOption are required',
      });
    }

    if (!questionId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
    }

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    const isCorrect = question.correctOption === selectedOption;

    res.json({
      success: true,
      isCorrect,
      correctOption: question.correctOption,
      explanation: question.explanation,
      selectedOption,
    });
  } catch (error) {
    console.error('Error checking answer:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to check answer',
    });
  }
});

/**
 * POST /aptitude/submit-quiz
 * Submit entire quiz and get results
 */
router.post('/submit-quiz', async (req, res) => {
  try {
    const { answers } = req.body; // answers = [{ questionId, selectedOption }, ...]

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        error: 'answers must be an array',
      });
    }

    if (answers.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No answers provided',
      });
    }

    let correctCount = 0;
    const results = [];

    // Process each answer
    for (const { questionId, selectedOption } of answers) {
      if (!questionId.match(/^[0-9a-fA-F]{24}$/)) {
        continue;
      }

      const question = await Question.findById(questionId);

      if (question) {
        const isCorrect = question.correctOption === selectedOption;

        if (isCorrect) correctCount++;

        results.push({
          questionId,
          question: question.questionText,
          selectedOption,
          correctOption: question.correctOption,
          isCorrect,
          explanation: question.explanation,
          difficulty: question.difficulty,
          topic: question.topic,
        });
      }
    }

    const totalQuestions = results.length;
    const score = totalQuestions > 0 ? ((correctCount / totalQuestions) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      totalQuestions,
      correctCount,
      wrongCount: totalQuestions - correctCount,
      score: `${score}%`,
      results,
    });
  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to submit quiz',
    });
  }
});

/**
 * POST /aptitude/create-question (Admin only)
 * Create a new question
 */
router.post('/create-question', async (req, res) => {
  try {
    const { category, topic, difficulty, questionText, options, correctOption, explanation } = req.body;

    // Validate required fields
    if (!category || !topic || !difficulty || !questionText || !options || correctOption === undefined || !explanation) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required',
      });
    }

    // Validate options
    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({
        success: false,
        error: 'Must provide exactly 4 options',
      });
    }

    // Validate correctOption
    if (correctOption < 0 || correctOption > 3) {
      return res.status(400).json({
        success: false,
        error: 'correctOption must be between 0 and 3',
      });
    }

    const newQuestion = new Question({
      category,
      topic,
      difficulty,
      questionText,
      options,
      correctOption,
      explanation,
    });

    await newQuestion.save();

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      question: newQuestion,
    });
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create question',
    });
  }
});

/**
 * PUT /aptitude/update-question/:id (Admin only)
 * Update an existing question
 */
router.put('/update-question/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { category, topic, difficulty, questionText, options, correctOption, explanation } = req.body;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
    }

    const updateData = {};

    if (category) updateData.category = category;
    if (topic) updateData.topic = topic;
    if (difficulty) updateData.difficulty = difficulty;
    if (questionText) updateData.questionText = questionText;
    if (options) {
      if (!Array.isArray(options) || options.length !== 4) {
        return res.status(400).json({
          success: false,
          error: 'Must provide exactly 4 options',
        });
      }
      updateData.options = options;
    }
    if (correctOption !== undefined) {
      if (correctOption < 0 || correctOption > 3) {
        return res.status(400).json({
          success: false,
          error: 'correctOption must be between 0 and 3',
        });
      }
      updateData.correctOption = correctOption;
    }
    if (explanation) updateData.explanation = explanation;

    const updatedQuestion = await Question.findByIdAndUpdate(id, updateData, { new: true });

    if (!updatedQuestion) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      message: 'Question updated successfully',
      question: updatedQuestion,
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update question',
    });
  }
});

/**
 * DELETE /aptitude/delete-question/:id (Admin only)
 * Delete a question
 */
router.delete('/delete-question/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid question ID',
      });
    }

    const deletedQuestion = await Question.findByIdAndDelete(id);

    if (!deletedQuestion) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete question',
    });
  }
});

// router.get('/logicquiz',userauth, logicques);

module.exports = router;
