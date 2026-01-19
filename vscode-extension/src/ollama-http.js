const http = require('http');
const { URL } = require('url');

/**
 * Call Ollama API via HTTP
 * @param {string} baseUrl - Ollama server URL (e.g., "http://localhost:11434")
 * @param {string} model - Model name (e.g., "qwen2.5-coder:14b")
 * @param {string} prompt - Full prompt to send
 * @returns {Promise<string>} Generated response text
 */
function callOllamaHttp(baseUrl, model, prompt) {
  return new Promise((resolve, reject) => {
    const url = new URL('/api/generate', baseUrl);

    const requestBody = JSON.stringify({
      model: model,
      prompt: prompt,
      stream: false  // Non-streaming response
    });

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestBody)
      }
    };

    const req = http.request(url, options, (res) => {
      let data = '';

      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
          return;
        }

        try {
          const json = JSON.parse(data);
          resolve(stripCodeFences(json.response));
        } catch (error) {
          reject(new Error(`Invalid JSON response: ${error.message}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`Network error: ${error.message}`));
    });

    req.setTimeout(60000, () => {
      req.destroy();
      reject(new Error('Request timeout (60s). Try with smaller code selection.'));
    });

    req.write(requestBody);
    req.end();
  });
}

/**
 * List available models from Ollama
 * @param {string} baseUrl - Ollama server URL
 * @returns {Promise<Array<{name: string, size: string, modified: string}>>} List of models
 */
function listOllamaModels(baseUrl) {
  return new Promise((resolve, reject) => {
    const url = new URL('/api/tags', baseUrl);

    const req = http.request(url, { method: 'GET' }, (res) => {
      let data = '';

      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
          return;
        }

        try {
          const json = JSON.parse(data);
          const models = (json.models || []).map(m => ({
            name: m.name,
            size: formatBytes(m.size),
            modified: m.modified_at
          }));
          resolve(models);
        } catch (error) {
          reject(new Error(`Invalid JSON response: ${error.message}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`Network error: ${error.message}`));
    });

    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout fetching models'));
    });

    req.end();
  });
}

/**
 * Strip markdown code fences from response
 * Models often wrap output in ```language ... ```
 */
function stripCodeFences(text) {
  if (!text) return text;

  // Match ```lang\n...``` or ```\n...```
  const fenceMatch = text.match(/^```[\w]*\n?([\s\S]*?)```\s*$/);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }

  // Also handle case where there's text before/after fences
  const innerMatch = text.match(/```[\w]*\n?([\s\S]*?)```/);
  if (innerMatch) {
    return innerMatch[1].trim();
  }

  return text.trim();
}

/**
 * Format bytes to human readable string
 */
function formatBytes(bytes) {
  if (!bytes) return 'unknown';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(0)} MB`;
}

module.exports = { callOllamaHttp, listOllamaModels };
