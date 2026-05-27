#!/usr/bin/env node
/**
 * openclaw-skill-installer
 * Installs, updates, and manages OpenClaw skills from ClawHub or local paths.
 * 
 * Usage:
 *   node install.js <skill-name>              # install from ClawHub
 *   node install.js <skill-name> --update      # update existing skill
 *   node install.js <skill-name> --list        # list available versions
 *   node install.js --local <path>             # install from local path
 *   node install.js --list-installed           # show installed skills
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SKILLS_DIR = path.join(process.env.HOME, '.openclaw', 'workspace', 'skills');
const CONFIG_PATH = path.join(process.env.HOME, '.openclaw', 'openclaw.json');

function getInstalledSkills() {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  return fs.readdirSync(SKILLS_DIR).filter(p => 
    fs.statSync(path.join(SKILLS_DIR, p)).isDirectory()
  );
}

function getOpenClawConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return null;
  }
}

function installFromClawHub(skillName, options = {}) {
  console.log(`📦 Installing "${skillName}" from ClawHub...`);
  try {
    const args = ['install', skillName, '--workdir', process.env.HOME + '/.openclaw/workspace'];
    if (options.update) args.push('--update');
    if (options.force) args.push('--force');
    
    const result = execSync(`npx clawhub ${args.join(' ')}`, {
      cwd: process.env.HOME + '/.openclaw/workspace',
      encoding: 'utf8'
    });
    console.log(`✅ ${skillName} installed successfully`);
    return true;
  } catch (e) {
    console.error(`❌ Install failed: ${e.message}`);
    return false;
  }
}

function installFromLocal(skillPath) {
  const absPath = path.resolve(skillPath);
  if (!fs.existsSync(absPath)) {
    console.error(`❌ Local path not found: ${absPath}`);
    return false;
  }
  
  const skillName = path.basename(absPath);
  const destDir = path.join(SKILLS_DIR, skillName);
  
  console.log(`📦 Installing "${skillName}" from local path...`);
  console.log(`   Source: ${absPath}`);
  console.log(`   Dest: ${destDir}`);
  
  try {
    fs.mkdirSync(SKILLS_DIR, { recursive: true });
    execSync(`cp -r "${absPath}" "${destDir}"`);
    console.log(`✅ "${skillName}" installed to ${destDir}`);
    return true;
  } catch (e) {
    console.error(`❌ Local install failed: ${e.message}`);
    return false;
  }
}

function listInstalled() {
  const skills = getInstalledSkills();
  console.log(`\n📦 Installed skills (${skills.length}):\n`);
  for (const skill of skills) {
    const skillPath = path.join(SKILLS_DIR, skill);
    const skillFile = path.join(skillPath, 'SKILL.md');
    let size = '?';
    try {
      const stats = fs.statSync(skillPath);
      size = Math.round(stats.size / 1024) + ' KB';
    } catch {}
    console.log(`  • ${skill} (${size})`);
    
    // Try to read description from SKILL.md
    try {
      const content = fs.readFileSync(skillFile, 'utf8');
      const descMatch = content.match(/description:\s*["']([^"']+)["']/);
      if (descMatch) console.log(`    "${descMatch[1]}"`);
    } catch {}
  }
  console.log('');
  return skills;
}

// CLI parser
const args = process.argv.slice(2);

if (args.includes('--list-installed')) {
  listInstalled();
  process.exit(0);
}

if (args.includes('--local') || args.includes('-l')) {
  const localIdx = args.indexOf('--local') !== -1 ? args.indexOf('--local') : args.indexOf('-l');
  const localPath = args[localIdx + 1];
  if (!localPath) {
    console.error('Usage: node install.js --local <path-to-skill>');
    process.exit(1);
  }
  installFromLocal(localPath);
  process.exit(0);
}

if (args.includes('--update') || args.includes('-u')) {
  const skillName = args.find(a => !a.startsWith('--') && !a.startsWith('-'));
  if (!skillName) {
    console.error('Usage: node install.js <skill-name> --update');
    process.exit(1);
  }
  installFromClawHub(skillName, { update: true });
  process.exit(0);
}

if (args.includes('--list') || args.includes('-l')) {
  const skillName = args.find(a => !a.startsWith('--') && !a.startsWith('-'));
  if (!skillName) {
    console.error('Usage: node install.js <skill-name> --list');
    process.exit(1);
  }
  console.log(`🔍 Available versions for "${skillName}": (run without --list to install latest)`);
  execSync(`npx clawhub search "${skillName}"`, { stdio: 'inherit' });
  process.exit(0);
}

const skillName = args[0];
if (!skillName) {
  console.log(`OpenClaw Skill Installer\n`);
  console.log(`Usage:`);
  console.log(`  node install.js <skill-name>           Install from ClawHub`);
  console.log(`  node install.js <skill-name> --update  Update existing skill`);
  console.log(`  node install.js <skill-name> --list   List available versions`);
  console.log(`  node install.js --local <path>         Install from local path`);
  console.log(`  node install.js --list-installed       Show installed skills\n`);
  console.log(`Skills directory: ${SKILLS_DIR}`);
  listInstalled();
  process.exit(0);
}

installFromClawHub(skillName);
