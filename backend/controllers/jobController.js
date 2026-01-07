import { getDB } from '../config/db.js';
import { triggerWebhook } from '../services/webhookService.js';

export const createJob = async (req, res) => {
  const { taskName, payload, priority } = req.body;
  
  console.log('Creating job with data:', { taskName, payload, priority }); // Debug log
  
  // Validate required fields
  if (!taskName || !priority) {
    return res.status(400).json({ error: 'Task name and priority are required' });
  }

  const validPriorities = ['Low', 'Medium', 'High'];
  if (!validPriorities.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` });
  }

  try {
    const db = await getDB();
    
    let payloadStr = null;
    if (payload) {
      if (typeof payload === 'string') {
        try {
          JSON.parse(payload);
          payloadStr = payload;
        } catch (e) {
          return res.status(400).json({ error: 'Invalid JSON in payload field' });
        }
      } else if (typeof payload === 'object') {
        payloadStr = JSON.stringify(payload);
      }
    }

    const result = await db.run(
      `INSERT INTO jobs (taskName, payload, priority, status) 
       VALUES (?, ?, ?, 'pending')`,
      [taskName, payloadStr, priority]
    );

    const newJob = await db.get('SELECT * FROM jobs WHERE id = ?', [result.lastID]);
    
    console.log('Job created successfully:', newJob);
    res.status(201).json(newJob);
  } catch (error) {
    console.error('Create job error:', error);
    
    if (error.message.includes('constraint failed')) {
      if (error.message.includes('priority')) {
        return res.status(400).json({ 
          error: 'Invalid priority value. Must be Low, Medium, or High' 
        });
      }
    }
    
    res.status(500).json({ 
      error: 'Failed to create job: ' + error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

export const getJobs = async (req, res) => {
  const { status, priority } = req.query;
  let query = 'SELECT * FROM jobs';
  const params = [];

  if (status) {
    query += params.length ? ' AND status = ?' : ' WHERE status = ?';
    params.push(status);
  }

  if (priority) {
    query += params.length ? ' AND priority = ?' : ' WHERE priority = ?';
    params.push(priority);
  }

  query += ' ORDER BY createdAt DESC';

  try {
    const db = await getDB();
    const jobs = await db.all(query, params);
    res.json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

export const getJobById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const db = await getDB();
    const job = await db.get('SELECT * FROM jobs WHERE id = ?', [id]);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
};

export const runJob = async (req, res) => {
  const { id } = req.params;
  
  try {
    const db = await getDB();
    const job = await db.get('SELECT * FROM jobs WHERE id = ?', [id]);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (job.status !== 'pending') {
      return res.status(400).json({ error: 'Job is not in pending state' });
    }

    await db.run(
      'UPDATE jobs SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      ['running', id]
    );

    setTimeout(async () => {
      try {
        const completedAt = new Date().toISOString();
        await db.run(
          `UPDATE jobs SET status = ?, completedAt = ?, updatedAt = CURRENT_TIMESTAMP 
           WHERE id = ?`,
          ['completed', completedAt, id]
        );

        const updatedJob = await db.get('SELECT * FROM jobs WHERE id = ?', [id]);
        triggerWebhook(updatedJob);
      } catch (error) {
        console.error('Job execution failed:', error);
      }
    }, 3000);

    res.json({ message: 'Job started successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to start job' });
  }
};