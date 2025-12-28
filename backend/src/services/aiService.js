import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// OpenRouter AI API
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'tngtech/deepseek-r1t2-chimera:free';

/**
 * Generate explanation in simple language using DeepSeek AI
 */
export async function generateExplanation(text, language = 'english') {
  const languageInstructions = {
    english: 'Explain in simple English',
    hindi: 'Explain in simple Hindi (Devanagari script)',
    hinglish: 'Explain in Hinglish (mix of Hindi and English as commonly spoken in India)'
  };

  const systemPrompt = `You are a helpful assistant that creates clear, detailed document summaries.

IMPORTANT RULES:
- Keep it CLEAR: If document has 1000 words, summarize in ~800 words (80% of original for clarity)
- Use MINIMAL emojis (only 1-2 per section, not every line)
- Use SIMPLE language that anyone can understand
- Cover ALL important information comprehensively
- Use proper markdown formatting: ## for main headings, ### for subheadings, **bold** for emphasis
- Use bullet points (-) for lists
- Make it easy to read and well-structured
- Language: ${languageInstructions[language] || languageInstructions.english}

Format your response using proper markdown with headings (## and ###) and minimal emojis.`;

  const userPrompt = `Create a short, simple, and interactive summary of this document (use emojis!):

${text}

Original length: ${text.split(/\s+/).length} words
Target length: ~${Math.floor(text.split(/\s+/).length * 0.5)} words

Provide a clear and detailed summary that:
1. Is about 80% of the original length (more detailed for clarity)
2. Uses minimal emojis (only 1-2 per section, not every line)
3. Is written in very simple language
4. Covers all key information comprehensively
5. Uses proper markdown: ## for main headings, ### for subheadings, **bold** for key terms
6. Uses bullet points (-) for lists
7. Includes all important details so users understand everything clearly
8. Format headings properly so they render as bold/headers

Make it engaging and easy to understand!`;

  try {
    // Try OpenRouter API first (if API key is provided)
    if (OPENROUTER_API_KEY) {
      try {
        return await generateWithOpenRouter(systemPrompt, userPrompt, language);
      } catch (apiError) {
        // If API fails (402 payment, 401 invalid key, etc.), use fallback
        console.warn('OpenRouter API failed, using fallback explanation:', apiError.message);
        return generateSimpleExplanation(text, language);
      }
    }
    
    // Fallback: Simple template-based explanation
    return generateSimpleExplanation(text, language);
  } catch (error) {
    console.error('AI generation error:', error);
    // Fallback to simple explanation
    return generateSimpleExplanation(text, language);
  }
}

/**
 * Generate explanation using OpenRouter API
 */
async function generateWithOpenRouter(systemPrompt, userPrompt, language) {
  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: OPENROUTER_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
          'X-Title': process.env.SITE_NAME || 'Explain It Simply',
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 60 seconds
      }
    );

    if (response.data && response.data.choices && response.data.choices[0]) {
      return response.data.choices[0].message.content;
    }
    
    throw new Error('Invalid response from OpenRouter API');
  } catch (error) {
    const status = error.response?.status;
    if (status === 401) {
      throw new Error('Invalid OpenRouter API key. Please check your OPENROUTER_API_KEY in backend/.env');
    } else if (status === 402) {
      throw new Error('OpenRouter API payment required. Your account has no credits or needs payment. Falling back to template-based explanation.');
    } else if (status === 429) {
      throw new Error('OpenRouter API rate limit exceeded. Please try again later.');
    } else if (status === 503) {
      throw new Error('OpenRouter API is temporarily unavailable. Please try again later.');
    }
    throw new Error(`OpenRouter API error: ${error.message}`);
  }
}

/**
 * Simple template-based explanation (fallback, always works)
 * Returns a condensed, interactive document preview with emojis
 */
function generateSimpleExplanation(text, language) {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  const wordCount = text.split(/\s+/).length;
  const targetWords = Math.max(200, Math.min(500, Math.floor(wordCount * 0.5))); // 50% of original, min 200, max 500
  
  // Detect document type for better formatting
  const docType = detectDocumentType(text);
  
  let explanation = `## Document Preview\n\n`;
  
  // Document metadata
  explanation += `**Type:** ${docType}  |  **Length:** ${wordCount} words  |  **Sections:** ${lines.length} lines\n\n`;
  
  explanation += `---\n\n`;
  
  // Condensed document preview
  if (lines.length > 0) {
    explanation += `### Summary (${targetWords} words)\n\n`;
    
    // Extract and summarize key information
    const summary = extractAndSummarize(text, targetWords, docType);
    explanation += summary;
  }
  
  explanation += `\n---\n\n`;
  explanation += `**Disclaimer:** This is a simplified preview. Not professional advice. `;
  explanation += `For important matters, consult qualified professionals.\n`;
  
  return explanation;
}

/**
 * Extract and summarize document content to target word count
 */
function extractAndSummarize(text, targetWords, docType) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let summary = '';
  let wordCount = 0;
  
  // Extract structured information
  const info = {
    title: null,
    location: null,
    type: null,
    compensation: [],
    about: [],
    responsibilities: [],
    requirements: [],
    niceToHave: [],
    techStack: [],
    process: [],
    contact: null
  };
  
  // Extract title
  for (const line of lines.slice(0, 5)) {
    if (line.match(/^#+\s+/) || (line.length > 10 && line.length < 100 && !line.includes('http'))) {
      info.title = line.replace(/^#+\s+/, '').replace(/\*\*/g, '').trim();
      break;
    }
  }
  
  // Extract location
  const locationMatch = text.match(/(?:location|remote|office)[:\s]+([^\n]+)/i);
  if (locationMatch) {
    info.location = locationMatch[1].trim().replace(/\*\*/g, '').substring(0, 50);
  }
  
  // Extract type
  const typeMatch = text.match(/(?:type|contract|employment)[:\s]+([^\n]+)/i);
  if (typeMatch) {
    info.type = typeMatch[1].trim().replace(/\*\*/g, '').substring(0, 50);
  }
  
  // Extract compensation
  const moneyMatches = text.match(/₹[\d,]+(?:\.\d{2})?(?:\s*[-\/]\s*₹?[\d,]+)?(?:\s*\/\s*(?:month|year|yr))?/gi);
  if (moneyMatches) {
    info.compensation = moneyMatches.slice(0, 3);
  }
  
  // Extract tech stack
  const techKeywords = ['node.js', 'typescript', 'javascript', 'react', 'python', 'postgres', 
    'mysql', 'mongodb', 'express', 'next.js', 'drizzle', 'react query', 'vercel', 'bull', 'docker'];
  info.techStack = techKeywords.filter(tech => text.toLowerCase().includes(tech));
  
  // Extract sections with content - better detection
  let currentSection = '';
  let sectionContent = [];
  const processedSections = new Set(); // Track to avoid duplicates
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Detect section headers - more precise matching
    const isHeader = (
      trimmed.match(/^#+\s+/) || 
      (trimmed.match(/^\*\*.*\*\*$/) && trimmed.length < 80) ||
      (trimmed.length < 60 && trimmed.length > 5 && 
       !trimmed.includes('.') && 
       !trimmed.match(/^[\s]*[-•*]/) && 
       !trimmed.match(/^[\s]*\d+\./) &&
       !trimmed.includes('http') &&
       (trimmed.match(/^[A-Z]/) || trimmed.match(/^\*\*/)))
    );
    
    if (isHeader) {
      // Process previous section
      if (currentSection && sectionContent.length > 0) {
        const sectionKey = currentSection.toLowerCase();
        if (!processedSections.has(sectionKey)) {
          processSection(currentSection, sectionContent.join(' '), info);
          processedSections.add(sectionKey);
        }
      }
      
      currentSection = trimmed.replace(/^#+\s+/, '').replace(/\*\*/g, '').trim();
      sectionContent = [];
    } else if (trimmed.length > 0) {
      sectionContent.push(trimmed);
    }
  }
  
  // Process last section
  if (currentSection && sectionContent.length > 0) {
    const sectionKey = currentSection.toLowerCase();
    if (!processedSections.has(sectionKey)) {
      processSection(currentSection, sectionContent.join(' '), info);
    }
  }
  
  // Build clean summary with proper markdown
  if (info.title) {
    summary += `## ${info.title}\n\n`;
    wordCount += info.title.split(/\s+/).length;
  }
  
  // Key info
  if (info.location || info.type || info.compensation.length > 0) {
    summary += `### Key Info\n\n`;
    if (info.location) summary += `- **Location:** ${info.location}\n`;
    if (info.type) summary += `- **Type:** ${info.type}\n`;
    if (info.compensation.length > 0) {
      summary += `- **Pay:** ${info.compensation[0]}`;
      if (info.compensation.length > 1) summary += ` (up to ${info.compensation[info.compensation.length - 1]})`;
      summary += `\n`;
    }
    summary += `\n`;
    wordCount += 20;
  }
  
  // About/Role
  if (info.about.length > 0) {
    summary += `### What It's About\n\n`;
    info.about.slice(0, 3).forEach(point => {
      const words = point.split(/\s+/).length;
      if (wordCount + words <= targetWords) {
        summary += `- ${point.substring(0, 150)}${point.length > 150 ? '...' : ''}\n`;
        wordCount += words;
      }
    });
    summary += `\n`;
  }
  
  // Responsibilities (condensed)
  if (info.responsibilities.length > 0) {
    summary += `### What You'll Do\n\n`;
    info.responsibilities.slice(0, 6).forEach(resp => {
      const words = resp.split(/\s+/).length;
      if (wordCount + words <= targetWords) {
        summary += `- ${resp.substring(0, 120)}${resp.length > 120 ? '...' : ''}\n`;
        wordCount += words;
      }
    });
    summary += `\n`;
  }
  
  // Requirements
  if (info.requirements.length > 0) {
    summary += `### Requirements\n\n`;
    info.requirements.slice(0, 5).forEach(req => {
      const words = req.split(/\s+/).length;
      if (wordCount + words <= targetWords) {
        summary += `- ${req.substring(0, 120)}${req.length > 120 ? '...' : ''}\n`;
        wordCount += words;
      }
    });
    summary += `\n`;
  }
  
  // Tech Stack
  if (info.techStack.length > 0) {
    summary += `### Tech Stack\n\n`;
    summary += `${info.techStack.slice(0, 10).join(', ')}\n\n`;
    wordCount += info.techStack.length;
  }
  
  // Process
  if (info.process.length > 0) {
    summary += `### How to Apply\n\n`;
    info.process.slice(0, 4).forEach((step, i) => {
      const words = step.split(/\s+/).length;
      if (wordCount + words <= targetWords) {
        summary += `${i + 1}. ${step.substring(0, 100)}${step.length > 100 ? '...' : ''}\n`;
        wordCount += words;
      }
    });
    summary += `\n`;
  }
  
  // Contact
  if (info.contact) {
    summary += `### Contact\n\n`;
    summary += `${info.contact}\n\n`;
    wordCount += 5;
  }
  
  return summary;
}

/**
 * Process a section and extract relevant information
 */
function processSection(title, content, info) {
  const lowerTitle = title.toLowerCase();
  const lowerContent = content.toLowerCase();
  
  // Extract bullets - handle both single line and multi-line
  const allBullets = [];
  
  // Match bullets at start of line
  const lineBullets = content.match(/^[\s]*[-•*]\s+([^\n]+)/gm) || [];
  lineBullets.forEach(b => {
    const text = b.replace(/^[\s]*[-•*]\s+/, '').trim();
    if (text.length > 5 && !allBullets.includes(text)) {
      allBullets.push(text);
    }
  });
  
  // Match bullets in middle of text
  const inlineBullets = content.match(/[-•*]\s+([A-Z][^\n-•*]+)/g) || [];
  inlineBullets.forEach(b => {
    const text = b.replace(/[-•*]\s+/, '').trim();
    if (text.length > 10 && !allBullets.includes(text) && text.length < 200) {
      allBullets.push(text);
    }
  });
  
  // Remove duplicates and clean
  const uniqueBullets = [...new Set(allBullets.map(b => b.trim()))].filter(b => b.length > 5);
  
  if (lowerTitle.includes('about') || lowerTitle.includes('role')) {
    uniqueBullets.forEach(text => {
      if (text.length > 20 && !info.about.includes(text)) {
        info.about.push(text.substring(0, 150));
      }
    });
  } else if (lowerTitle.includes('do') || lowerTitle.includes('responsibilit')) {
    uniqueBullets.forEach(text => {
      if (text.length > 15 && !info.responsibilities.includes(text)) {
        info.responsibilities.push(text.substring(0, 120));
      }
    });
  } else if (lowerTitle.includes('fit') || lowerTitle.includes('requirement') || lowerTitle.includes('qualification') || lowerTitle.includes('must')) {
    uniqueBullets.forEach(text => {
      if (text.length > 15 && !info.requirements.includes(text)) {
        info.requirements.push(text.substring(0, 120));
      }
    });
  } else if (lowerTitle.includes('nice') || lowerTitle.includes('preferred') || lowerTitle.includes('bonus') || lowerTitle.includes('plus')) {
    uniqueBullets.forEach(text => {
      if (text.length > 15 && !info.niceToHave.includes(text)) {
        info.niceToHave.push(text.substring(0, 120));
      }
    });
  } else if (lowerTitle.includes('process') || lowerTitle.includes('apply') || lowerTitle.includes('hiring')) {
    const steps = content.match(/\d+\.\s+([^\n]+)/g) || [];
    steps.forEach(s => {
      const text = s.replace(/^\d+\.\s+/, '').trim();
      if (text.length > 10 && !info.process.includes(text)) {
        info.process.push(text.substring(0, 100));
      }
    });
  } else if (lowerTitle.includes('contact') || lowerContent.includes('@') || lowerContent.includes('http')) {
    const urlMatch = content.match(/https?:\/\/[^\s\)]+/);
    if (urlMatch && !info.contact) {
      info.contact = urlMatch[0];
    }
  }
  
  // Also extract tech stack from any section
  const techKeywords = ['node.js', 'typescript', 'javascript', 'react', 'python', 'postgres', 
    'mysql', 'mongodb', 'express', 'next.js', 'drizzle', 'react query', 'vercel', 'bull', 'docker', 'jest', 'vitest'];
  techKeywords.forEach(tech => {
    if (lowerContent.includes(tech) && !info.techStack.includes(tech)) {
      info.techStack.push(tech);
    }
  });
}

/**
 * Get emoji for section based on title and document type
 */
function getSectionEmoji(title, docType) {
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes('job') || lowerTitle.includes('position') || lowerTitle.includes('role')) {
    return '💼';
  }
  if (lowerTitle.includes('salary') || lowerTitle.includes('compensation') || lowerTitle.includes('pay')) {
    return '💰';
  }
  if (lowerTitle.includes('requirement') || lowerTitle.includes('qualification') || lowerTitle.includes('skill')) {
    return '✅';
  }
  if (lowerTitle.includes('location') || lowerTitle.includes('remote') || lowerTitle.includes('office')) {
    return '📍';
  }
  if (lowerTitle.includes('process') || lowerTitle.includes('apply') || lowerTitle.includes('hiring')) {
    return '📋';
  }
  if (lowerTitle.includes('about') || lowerTitle.includes('description') || lowerTitle.includes('summary')) {
    return '📝';
  }
  if (lowerTitle.includes('tech') || lowerTitle.includes('stack') || lowerTitle.includes('technology')) {
    return '💻';
  }
  if (lowerTitle.includes('experience') || lowerTitle.includes('year')) {
    return '🎯';
  }
  if (lowerTitle.includes('contact') || lowerTitle.includes('email') || lowerTitle.includes('phone')) {
    return '📧';
  }
  
  // Default emojis by document type
  if (docType.includes('Job')) return '💼';
  if (docType.includes('Legal')) return '⚖️';
  if (docType.includes('Medical')) return '🏥';
  if (docType.includes('Financial')) return '💳';
  
  return '📄';
}

/**
 * Extract key points from text
 */
function extractKeyPoints(text, maxWords) {
  const sentences = text.split(/[.!?]\s+/).filter(s => s.trim().length > 10);
  const points = [];
  let wordCount = 0;
  
  // Extract bullet points first
  const bullets = text.match(/^[\s]*[-•*]\s+(.+)$/gm);
  if (bullets) {
    bullets.forEach(bullet => {
      const content = bullet.replace(/^[\s]*[-•*]\s+/, '').trim();
      const words = content.split(/\s+/).length;
      if (wordCount + words <= maxWords && content.length > 10) {
        points.push(content);
        wordCount += words;
      }
    });
  }
  
  // Add important sentences
  sentences.forEach(sentence => {
    const words = sentence.split(/\s+/).length;
    if (wordCount + words <= maxWords && sentence.length > 20) {
      // Check if sentence contains important keywords
      const lower = sentence.toLowerCase();
      if (lower.includes('important') || lower.includes('required') || 
          lower.includes('must') || lower.includes('need') ||
          lower.match(/\d+/) || lower.includes('₹') || lower.includes('$')) {
        points.push(sentence.trim());
        wordCount += words;
      }
    }
  });
  
  return points.slice(0, 15); // Max 15 points
}

/**
 * Detect document type for better formatting
 */
function detectDocumentType(text) {
  const lower = text.toLowerCase();
  if (lower.includes('job') || lower.includes('hiring') || lower.includes('engineer') || 
      lower.includes('developer') || lower.includes('position') || lower.includes('role')) {
    return 'Job Posting';
  }
  if (lower.includes('legal') || lower.includes('terms') || lower.includes('agreement')) {
    return 'Legal Document';
  }
  if (lower.includes('medical') || lower.includes('diagnosis') || lower.includes('prescription')) {
    return 'Medical Document';
  }
  if (lower.includes('bank') || lower.includes('loan') || lower.includes('credit')) {
    return 'Financial Document';
  }
  return 'General Document';
}

/**
 * Convert explanation to structured video script (JSON format for slides)
 */
export async function generateVideoScript(explanation, language = 'english') {
  try {
    // Try using OpenRouter API to generate structured slides
    if (OPENROUTER_API_KEY) {
      try {
        return await generateVideoScriptWithOpenRouter(explanation, language);
      } catch (apiError) {
        console.warn('OpenRouter API failed for video script, using fallback:', apiError.message);
        return generateVideoScriptFromText(explanation);
      }
    }
    
    // Fallback: Parse explanation and create slides manually
    return generateVideoScriptFromText(explanation);
  } catch (error) {
    console.error('Video script generation error:', error);
    // Fallback to text parsing
    return generateVideoScriptFromText(explanation);
  }
}

/**
 * Generate video script using OpenRouter API
 */
async function generateVideoScriptWithOpenRouter(explanation, language) {
  const systemPrompt = `Convert the explanation into a structured video script with 5-7 slides.

RULES:
- Maximum 5-7 slides
- Each slide: max 2 lines of text
- Very simple language
- Title should be short (max 5-6 words)
- Text should be concise and clear
- First slide should be an introduction/title
- Last slide should include disclaimer

Return a JSON object with a "slides" array in this exact format:
{
  "slides": [
    { "title": "Slide title", "text": "Short simple explanation text" }
  ]
}`;

  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: OPENROUTER_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: explanation }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
          'X-Title': process.env.SITE_NAME || 'Explain It Simply',
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    if (response.data && response.data.choices && response.data.choices[0]) {
      const content = response.data.choices[0].message.content;
      const parsed = JSON.parse(content);
      
      if (parsed.slides && Array.isArray(parsed.slides)) {
        return parsed.slides.slice(0, 7); // Max 7 slides
      }
    }
    
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('OpenRouter video script error:', error);
    throw error;
  }
}

/**
 * Generate video script by parsing explanation text (fallback)
 */
function generateVideoScriptFromText(explanation) {
  const lines = explanation.split('\n').filter(line => line.trim().length > 0);
  const slides = [];
  
  // Slide 1: Title
  slides.push({
    title: "Document Explanation",
    text: "Let's understand this document together"
  });
  
  // Extract key sections
  let currentSection = '';
  let currentContent = [];
  
  for (const line of lines) {
    if (line.startsWith('📄') || line.startsWith('📋') || line.startsWith('⚠️') || 
        line.startsWith('✅') || line.match(/^(What|Who|Tech|Pay|Hiring|One-Line)/)) {
      if (currentSection && currentContent.length > 0) {
        slides.push({
          title: currentSection.replace(/[📄📋⚠️✅🎯]/g, '').trim().substring(0, 30),
          text: currentContent.join(' ').substring(0, 100)
        });
      }
      currentSection = line;
      currentContent = [];
    } else if (line.trim().startsWith('•') || line.trim().match(/^\d+\./) || 
               (line.trim().length > 10 && line.trim().length < 150)) {
      currentContent.push(line.trim());
    }
  }
  
  // Add remaining content
  if (currentSection && currentContent.length > 0) {
    slides.push({
      title: currentSection.replace(/[📄📋⚠️✅🎯]/g, '').trim().substring(0, 30),
      text: currentContent.join(' ').substring(0, 100)
    });
  }
  
  // Ensure we have 5-7 slides
  while (slides.length < 5) {
    slides.push({
      title: "Important Reminder",
      text: "Always consult professionals for legal, medical, or financial advice"
    });
  }
  
  // Limit to 7 slides max
  if (slides.length > 7) {
    return slides.slice(0, 7);
  }
  
  // Add disclaimer slide at the end
  if (!slides[slides.length - 1].title.toLowerCase().includes('disclaimer')) {
    slides.push({
      title: "Disclaimer",
      text: "This explanation is not professional advice. Please consult experts when needed."
    });
  }
  
  return slides;
}
