const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3456;
const HOME_DIR = os.homedir();
const ZSHRC_PATH = path.join(HOME_DIR, '.zshrc');
const LOCAL_BACKUP_DIR = path.join(__dirname, 'backups');

if (!fs.existsSync(LOCAL_BACKUP_DIR)) {
  fs.mkdirSync(LOCAL_BACKUP_DIR, { recursive: true });
}

function getFormattedTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
}

/**
 * Extracts both:
 * 1) Mike's custom prompt_command colors (lines 374-432 in ~/.zshrc)
 * 2) Standard PS1 / PROMPT lines if present
 */
function parseZshrcPrompt(content) {
  const lines = content.split(/\r?\n/);

  // Check for Mike's prompt_command function with fill ------
  const hasPromptCommand = content.includes('function prompt_command') && content.includes('user_color=');
  const colorVars = {
    user_color: { value: '215', line: null },
    at_color: { value: '209', line: null },
    host_color: { value: '203', line: null },
    path_color: { value: '117', line: null },
    time_color: { value: '244', line: null },
    fill_color: { value: '240', line: null },
    git_color: { value: '220', line: null },
    status_color: { value: '196', line: null },
    arrow_color: { value: '226', line: null }
  };

  let arrowChar = '➜';
  let arrowLine = null;
  let isTwoLinePromptCommand = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const key of Object.keys(colorVars)) {
      const regex = new RegExp(`^\\s*local\\s+${key}=['"]%F\\{([^}]+)\\}`);
      const m = line.match(regex);
      if (m) {
        colorVars[key] = { value: m[1], line: i + 1, rawLine: line };
      }
    }
    if (line.includes('${arrow_color}')) {
      arrowLine = i + 1;
      const symMatch = line.match(/\$\{arrow_color\}([^$]+)\$\{reset_style\}/);
      if (symMatch && symMatch[1]) {
        arrowChar = symMatch[1].trim();
      }
    }
  }

  // Extract the whole prompt_command block
  let promptCommandBlock = '';
  let blockStartLine = null;
  let blockEndLine = null;
  if (hasPromptCommand) {
    const startIdx = lines.findIndex(l => l.includes('function prompt_command'));
    if (startIdx !== -1) {
      blockStartLine = startIdx + 1;
      for (let j = startIdx; j < lines.length; j++) {
        if (lines[j].includes('precmd_functions=(prompt_command)')) {
          blockEndLine = j + 1;
          promptCommandBlock = lines.slice(startIdx, j + 1).join('\n');
          break;
        }
      }
    }
  }

  return {
    hasPromptCommand,
    colorVars,
    arrowChar,
    arrowLine,
    isTwoLinePromptCommand,
    blockStartLine,
    blockEndLine,
    promptCommandBlock
  };
}

function listBackups() {
  const backups = [];
  if (fs.existsSync(LOCAL_BACKUP_DIR)) {
    for (const f of fs.readdirSync(LOCAL_BACKUP_DIR)) {
      if (f.includes('zshrc.backup-')) {
        const fullPath = path.join(LOCAL_BACKUP_DIR, f);
        const stat = fs.statSync(fullPath);
        backups.push({
          name: f,
          path: fullPath,
          location: 'Projekt (./backups)',
          createdAt: stat.mtime.toISOString()
        });
      }
    }
  }
  try {
    for (const f of fs.readdirSync(HOME_DIR)) {
      if (f.startsWith('.zshrc.backup-')) {
        const fullPath = path.join(HOME_DIR, f);
        const stat = fs.statSync(fullPath);
        backups.push({
          name: f,
          path: fullPath,
          location: 'Home (~/)',
          createdAt: stat.mtime.toISOString()
        });
      }
    }
  } catch (e) {}
  backups.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return backups;
}

function createDatedBackup() {
  const timestamp = getFormattedTimestamp();
  const content = fs.existsSync(ZSHRC_PATH) ? fs.readFileSync(ZSHRC_PATH, 'utf8') : '';
  const backupName = `.zshrc.backup-${timestamp}`;
  const homeBackupPath = path.join(HOME_DIR, backupName);
  const localBackupPath = path.join(LOCAL_BACKUP_DIR, backupName);

  fs.writeFileSync(localBackupPath, content, 'utf8');
  try {
    fs.writeFileSync(homeBackupPath, content, 'utf8');
  } catch (e) {}

  return { timestamp, backupName, homeBackupPath, localBackupPath };
}

/**
 * Updates Mike's color variables in function prompt_command directly in ~/.zshrc
 */
function updatePromptCommandColors(newColors, lineMode = 2) {
  const backup = createDatedBackup();
  let content = fs.readFileSync(ZSHRC_PATH, 'utf8');
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    for (const [key, val] of Object.entries(newColors)) {
      if (!val) continue;
      const regex = new RegExp(`^(\\s*local\\s+${key}=['"]%F\\{)([^}]+)(\\}(?:%B)?['"].*)$`);
      const m = lines[i].match(regex);
      if (m) {
        lines[i] = `${m[1]}${val}${m[3]}`;
      }
    }
  }

  let updatedContent = lines.join('\n');

  // Also support switching between 2-line and 1-line for prompt_command
  if (lineMode === 1) {
    updatedContent = updatedContent.replace(
      /typeset -g PS1="\$\{line1\}\r?\n\$\{arrow_color\}([^$]+)\$\{reset_style\} "/,
      'typeset -g PS1="${line1} ${arrow_color}$1${reset_style} "'
    );
  } else {
    updatedContent = updatedContent.replace(
      /typeset -g PS1="\$\{line1\} \$\{arrow_color\}([^$]+)\$\{reset_style\} "/,
      'typeset -g PS1="${line1}\n${arrow_color}$1${reset_style} "'
    );
  }

  fs.writeFileSync(ZSHRC_PATH, updatedContent, 'utf8');
  return { backup, updatedContent };
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/api/zshrc') {
    try {
      const rawContent = fs.existsSync(ZSHRC_PATH) ? fs.readFileSync(ZSHRC_PATH, 'utf8') : '';
      const parsed = parseZshrcPrompt(rawContent);
      const backups = listBackups();
      return sendJson(res, 200, { ok: true, zshrcPath: ZSHRC_PATH, parsed, backups });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/backup') {
    try {
      const backup = createDatedBackup();
      return sendJson(res, 200, {
        ok: true,
        message: `Backup erstellt: ${backup.backupName}`,
        backup,
        backups: listBackups()
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/save-colors') {
    try {
      const body = await parseBody(req);
      const result = updatePromptCommandColors(body.colors || {}, body.lineMode || 2);
      const parsed = parseZshrcPrompt(result.updatedContent);
      return sendJson(res, 200, {
        ok: true,
        message: `Backup (${result.backup.backupName}) erstellt & Farben in ~/.zshrc aktualisiert!`,
        backup: result.backup,
        parsed,
        backups: listBackups()
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/restore') {
    try {
      const body = await parseBody(req);
      if (!body.backupPath || !fs.existsSync(body.backupPath)) {
        return sendJson(res, 404, { ok: false, error: 'Backup nicht gefunden.' });
      }
      createDatedBackup();
      const restored = fs.readFileSync(body.backupPath, 'utf8');
      fs.writeFileSync(ZSHRC_PATH, restored, 'utf8');
      return sendJson(res, 200, {
        ok: true,
        message: `Backup ${path.basename(body.backupPath)} wiederhergestellt!`,
        parsed: parseZshrcPrompt(restored),
        backups: listBackups()
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  let filePath = path.join(__dirname, 'public', url.pathname === '/' ? 'index.html' : url.pathname);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('404');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 macOS Zsh PS1 Prompt Studio läuft auf http://localhost:${PORT}`);
});
