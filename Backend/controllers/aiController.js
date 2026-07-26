const axios = require('axios');

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

const DEFAULT_ANALYSIS = {
  priority: 'Medium',
  department: 'General Services',
  summary: 'Complaint received for processing',
  autoResponse: 'Thank you for your complaint. Our team will review it shortly.'
};

// ============================================================
// Core AI analysis logic. Not a route handler — this is the
// shared piece used both by the on-demand "AI Analyze" button
// (analyzeComplaint below) and automatically inside
// complaintController.addComplaint, so the result gets stored
// with the complaint instead of only ever being shown once and
// discarded.
// ============================================================
const getComplaintAnalysis = async ({ title, description, category }) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return { aiEnabled: false, analysis: DEFAULT_ANALYSIS };
  }

  const prompt = `You are an AI complaint analysis system for a municipal corporation. Analyze the following complaint and return ONLY valid JSON.

Complaint Title: ${title}
Complaint Description: ${description}
Selected Category: ${category || 'Not specified'}

Return JSON in this exact format:
{
  "priority": "High/Medium/Low/Urgent",
  "department": "Which department should handle this",
  "summary": "Brief 1-line summary of the complaint",
  "autoResponse": "A helpful auto-response message for the user"
}

Priority Guidelines:
- Urgent: Life-threatening, dangerous, immediate action needed
- High: Major inconvenience, affecting many people
- Medium: Moderate issue, needs attention
- Low: Minor issue, can be scheduled

Departments: Water Department, Electricity Department, Sanitation Department, Road Department, Garbage Department, General Services`;

  try {
    const response = await axios.post(OPENROUTER_API_URL, {
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'system',
          content: 'You are an AI complaint analyzer. Respond only with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    let aiContent = response.data.choices[0].message.content;
    aiContent = aiContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const analysis = JSON.parse(aiContent);

    return { aiEnabled: true, analysis };

  } catch (error) {
    console.error('AI Analysis error:', error.message);
    return { aiEnabled: false, analysis: DEFAULT_ANALYSIS };
  }
};

// @route POST /api/ai/analyze
// @desc On-demand AI analysis (e.g. the "AI Analyze" button before submit)
const analyzeComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required for analysis'
      });
    }

    const { aiEnabled, analysis } = await getComplaintAnalysis({ title, description, category });

    res.status(200).json({
      success: true,
      aiEnabled,
      analysis
    });

  } catch (error) {
    console.error('Analyze route error:', error.message);
    res.status(200).json({
      success: true,
      aiEnabled: false,
      analysis: DEFAULT_ANALYSIS
    });
  }
};

// @route POST /api/ai/summary
// @desc Generate complaint summary
const generateSummary = async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Description is required'
      });
    }

    const prompt = `Summarize this complaint in ONE short sentence (max 15 words): "${description}"`;

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(200).json({
        success: true,
        summary: description.substring(0, 100) + '...'
      });
    }

    const response = await axios.post(OPENROUTER_API_URL, {
      model: 'google/gemini-2.0-flash-001',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 100
    }, {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });

    const summary = response.data.choices[0].message.content;

    res.status(200).json({
      success: true,
      summary
    });

  } catch (error) {
    console.error('Summary error:', error.message);
    res.status(200).json({
      success: true,
      summary: description.substring(0, 100) + '...'
    });
  }
};

module.exports = {
  analyzeComplaint,
  generateSummary,
  getComplaintAnalysis
};
