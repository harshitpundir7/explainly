import { mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Create necessary directories
 */
export function createDirectories() {
  const baseDir = join(__dirname, '../..');
  const dirs = [
    join(baseDir, 'uploads'),
    join(baseDir, 'temp'),
    join(baseDir, 'audio')
  ];

  dirs.forEach(dir => {
    try {
      mkdirSync(dir, { recursive: true });
      console.log(`✅ Created directory: ${dir}`);
    } catch (error) {
      console.error(`❌ Failed to create directory ${dir}:`, error.message);
    }
  });
}

/**
 * Check if FFmpeg is installed
 */
export function checkFFmpeg() {
  try {
    const version = execSync('ffmpeg -version', { encoding: 'utf-8' });
    console.log('✅ FFmpeg is installed');
    return true;
  } catch (error) {
    console.error('❌ FFmpeg is not installed or not in PATH');
    console.error('Please install FFmpeg:');
    console.error('  macOS: brew install ffmpeg');
    console.error('  Ubuntu/Debian: sudo apt-get install ffmpeg');
    console.error('  Windows: Download from https://ffmpeg.org/');
    return false;
  }
}

// Run setup if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🔧 Setting up directories...');
  createDirectories();
  console.log('\n🔍 Checking FFmpeg...');
  checkFFmpeg();
}

