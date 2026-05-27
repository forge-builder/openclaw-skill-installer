# OpenClaw Skill Installer

Install, update, and manage OpenClaw skills from ClawHub or local paths.

## Features

- Install skills from ClawHub registry
- Update existing skills to latest versions
- List available versions for a skill
- Install from local path (for custom/unpublished skills)
- List all installed skills with descriptions

## Usage

```bash
node install.js <skill-name>           # Install from ClawHub
node install.js <skill-name> --update  # Update existing skill
node install.js <skill-name> --list    # List available versions
node install.js --local <path>         # Install from local path
node install.js --list-installed       # Show all installed skills
```

## Examples

```bash
# Install a new skill
node install.js bankr

# Update an existing skill
node install.js bankr --update

# See available versions
node install.js summarize --list

# Install from local path
node install.js --local ~/my-custom-skill

# List all installed skills
node install.js --list-installed
```

## Requirements

- Node.js 18+
- npm (for ClawHub installs)
- OpenClaw workspace at `~/.openclaw/workspace`

## How it works

- ClawHub installs go to `~/.openclaw/workspace/skills/`
- Local installs are copied to the same directory
- Uses `npx clawhub` under the hood for registry operations
- Read-only listing operations don't modify anything

## For OpenClaw agents

This tool helps agents self-manage their skill inventory without manual CLI work. Run `--list-installed` to audit what's available, `--update` to keep skills current.

## License

MIT