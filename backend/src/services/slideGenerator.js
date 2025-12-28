import puppeteer from 'puppeteer';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Generate slide images from slide data
 */
export async function generateSlideImages(slides, outputDir) {
  mkdirSync(outputDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const slidePaths = [];

  try {
    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      const slidePath = join(outputDir, `slide${i + 1}.png`);
      
      const imageBuffer = await generateSingleSlide(slide, browser);
      writeFileSync(slidePath, imageBuffer);
      slidePaths.push(slidePath);
    }
  } finally {
    await browser.close();
  }

  return slidePaths;
}

/**
 * Generate a single slide image
 */
async function generateSingleSlide(slide, browser) {
  const page = await browser.newPage();
  
  // Set viewport size (16:9 aspect ratio for video)
  await page.setViewport({
    width: 1920,
    height: 1080,
    deviceScaleFactor: 2 // Higher DPI for better quality
  });

  const html = generateSlideHTML(slide);

  await page.setContent(html, { waitUntil: 'networkidle0' });
  
  const screenshot = await page.screenshot({
    type: 'png',
    fullPage: false
  });

  await page.close();
  return screenshot;
}

/**
 * Generate HTML template for a slide
 */
function generateSlideHTML(slide) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      width: 1920px;
      height: 1080px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      padding: 80px;
      color: white;
    }
    .slide-container {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 24px;
      padding: 80px;
      max-width: 1600px;
      width: 100%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      color: #1a1a1a;
      text-align: center;
    }
    .slide-title {
      font-size: 64px;
      font-weight: 700;
      margin-bottom: 40px;
      color: #667eea;
      line-height: 1.2;
    }
    .slide-text {
      font-size: 48px;
      font-weight: 400;
      line-height: 1.6;
      color: #333;
    }
    .disclaimer {
      font-size: 32px;
      color: #666;
      margin-top: 40px;
      font-style: italic;
    }
  </style>
</head>
<body>
  <div class="slide-container">
    <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
    <p class="slide-text">${escapeHtml(slide.text)}</p>
    ${slide.text.toLowerCase().includes('disclaimer') ? '<p class="disclaimer">This is not professional advice. Please consult experts for legal, medical, or financial matters.</p>' : ''}
  </div>
</body>
</html>
  `;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

