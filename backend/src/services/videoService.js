import ffmpeg from 'fluent-ffmpeg';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { generateVideoScript } from './aiService.js';
import { generateAudio, combineSlideTexts } from './ttsService.js';
import { generateSlideImages } from './slideGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Main video generation pipeline
 */
export async function generateVideo(explanation, language = 'english', videoId) {
  const tempDir = process.env.TEMP_DIR || join(__dirname, '../../temp');
  const videoDir = process.env.VIDEO_DIR || join(__dirname, '../../videos');
  
  // Ensure directories exist
  mkdirSync(tempDir, { recursive: true });
  mkdirSync(videoDir, { recursive: true });

  const workDir = join(tempDir, videoId);
  mkdirSync(workDir, { recursive: true });

  try {
    // Step 1: Generate video script (slides JSON)
    console.log('📝 Generating video script...');
    const slides = await generateVideoScript(explanation, language);
    
    if (!Array.isArray(slides) || slides.length === 0) {
      throw new Error('Failed to generate valid video script');
    }

    // Step 2: Generate TTS audio
    console.log('🔊 Generating audio narration...');
    const narrationText = combineSlideTexts(slides);
    const audioPath = join(workDir, 'narration.mp3');
    await generateAudio(narrationText, language, audioPath);

    // Step 3: Generate slide images
    console.log('🖼️  Generating slide images...');
    const slideImages = await generateSlideImages(slides, join(workDir, 'slides'));

    // Step 4: Generate video using FFmpeg
    console.log('🎬 Generating video...');
    const outputVideoPath = join(videoDir, `${videoId}.mp4`);
    await combineSlidesAndAudio(slideImages, audioPath, outputVideoPath);

    console.log('✅ Video generation complete!');
    return outputVideoPath;
  } catch (error) {
    console.error('Video generation error:', error);
    throw error;
  }
}

/**
 * Combine slide images and audio into final video using FFmpeg
 */
async function combineSlidesAndAudio(slideImages, audioPath, outputPath) {
  return new Promise((resolve, reject) => {
    // Get audio duration first to calculate slide durations
    ffmpeg.ffprobe(audioPath, (err, metadata) => {
      if (err) {
        return reject(new Error(`Failed to probe audio: ${err.message}`));
      }

      const audioDuration = metadata.format.duration;
      const slideCount = slideImages.length;
      const durationPerSlide = audioDuration / slideCount;

      console.log(`Audio duration: ${audioDuration}s, Slides: ${slideCount}, Duration per slide: ${durationPerSlide}s`);

      // Generate individual video segments for each slide
      // Then concatenate them
      const tempVideos = [];

      // Process all slides in parallel using promises
      const slidePromises = slideImages.map((slidePath, index) => {
        return new Promise((resolveSlide, rejectSlide) => {
          const tempVideoPath = slidePath.replace('.png', '_temp.mp4');
          tempVideos.push(tempVideoPath);

          ffmpeg(slidePath)
            .inputOptions(['-loop', '1', '-t', durationPerSlide.toString()])
            .videoCodec('libx264')
            .outputOptions([
              '-pix_fmt yuv420p',
              '-vf scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2'
            ])
            .output(tempVideoPath)
            .on('end', () => {
              console.log(`✅ Slide ${index + 1}/${slideCount} processed`);
              resolveSlide(tempVideoPath);
            })
            .on('error', (err) => {
              console.error(`Error processing slide ${index + 1}:`, err);
              rejectSlide(new Error(`Failed to process slide ${index + 1}: ${err.message}`));
            })
            .run();
        });
      });

      // Wait for all slides to be processed
      Promise.all(slidePromises)
        .then(() => {
          // All slides processed, now concatenate
          concatenateVideos(tempVideos, audioPath, outputPath, resolve, reject);
        })
        .catch(reject);
    });
  });
}

/**
 * Concatenate video segments and add audio
 */
function concatenateVideos(videoPaths, audioPath, outputPath, resolve, reject) {
  // Create concat file for FFmpeg
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  const concatFile = join(__dirname, '../../temp/concat.txt');
  
  const concatContent = videoPaths.map(path => `file '${path}'`).join('\n');
  writeFileSync(concatFile, concatContent);

  ffmpeg()
    .input(concatFile)
    .inputOptions(['-f', 'concat', '-safe', '0'])
    .input(audioPath)
    .outputOptions([
      '-c:v libx264',
      '-preset medium',
      '-crf 23',
      '-c:a aac',
      '-b:a 192k',
      '-shortest',
      '-pix_fmt yuv420p'
    ])
    .output(outputPath)
    .on('start', (cmd) => {
      console.log('FFmpeg concatenation command:', cmd);
    })
    .on('progress', (progress) => {
      console.log(`Concatenating: ${Math.round(progress.percent || 0)}%`);
    })
    .on('end', () => {
      console.log('Video file created successfully');
      resolve(outputPath);
    })
    .on('error', (err) => {
      console.error('FFmpeg concatenation error:', err);
      reject(new Error(`FFmpeg concatenation failed: ${err.message}`));
    })
    .run();
}

