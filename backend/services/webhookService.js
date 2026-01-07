import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

export const triggerWebhook = async (job) => {
  try {
    const webhookUrl = process.env.WEBHOOK_URL;
    if (!webhookUrl) {
      console.error('WEBHOOK_URL not configured');
      return;
    }

    const payload = {
      jobId: job.id,
      taskName: job.taskName,
      status: job.status,
      priority: job.priority,
      payload: job.payload ? JSON.parse(job.payload) : null,
      completedAt: job.completedAt
    };

    await axios.post(webhookUrl, payload, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log(`Webhook triggered for job ${job.id}`);
  } catch (error) {
    console.error('Webhook failed:', error.message);
  }
};