import { v4 as uuidv4 } from 'uuid';
import { generateVideo } from './videoService.js';

// In-memory job storage (for MVP - use Redis in production)
const jobStore = new Map();

// Simple job queue (for MVP - use Bull with Redis in production)
const jobQueue = [];

/**
 * Add video generation job to queue
 */
export async function addVideoJob({ explanation, language }) {
  const jobId = uuidv4();
  
  const job = {
    id: jobId,
    status: 'queued',
    progress: 0,
    explanation,
    language,
    createdAt: new Date().toISOString(),
    videoId: null,
    error: null
  };

  jobStore.set(jobId, job);
  jobQueue.push(jobId);

  // Process job asynchronously
  processJob(jobId).catch(error => {
    const job = jobStore.get(jobId);
    if (job) {
      job.status = 'failed';
      job.error = error.message;
      jobStore.set(jobId, job);
    }
  });

  return jobId;
}

/**
 * Process a video generation job
 */
async function processJob(jobId) {
  const job = jobStore.get(jobId);
  if (!job) {
    throw new Error('Job not found');
  }

  try {
    job.status = 'processing';
    job.progress = 10;
    jobStore.set(jobId, job);

    // Generate video
    const videoId = jobId; // Use jobId as videoId
    const videoPath = await generateVideo(job.explanation, job.language, videoId);

    job.status = 'completed';
    job.progress = 100;
    job.videoId = videoId;
    job.videoPath = videoPath;
    job.completedAt = new Date().toISOString();
    jobStore.set(jobId, job);

    console.log(`✅ Job ${jobId} completed successfully`);
  } catch (error) {
    job.status = 'failed';
    job.error = error.message;
    jobStore.set(jobId, job);
    console.error(`❌ Job ${jobId} failed:`, error);
    throw error;
  }
}

/**
 * Get job status
 */
export async function getJobStatus(jobId) {
  return jobStore.get(jobId) || null;
}

/**
 * Get all jobs (for debugging)
 */
export async function getAllJobs() {
  return Array.from(jobStore.values());
}

