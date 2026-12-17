#!/usr/bin/env node
'use strict';

// Starts the Inventor MCP proxy (InvMcpStdio.exe) that ships with Autodesk Inventor 2027.2 or later.
// This script only locates and starts that executable. It downloads, installs and changes nothing.
// stdout carries the MCP stream, so every message from this script goes to stderr.
//
// Lookup order:
//   1. INVENTOR_MCP_STDIO, the full path to InvMcpStdio.exe (for a non-default install).
//   2. The InventorLocation value Inventor 2027 registers at install time.
//   3. C:\Program Files\Autodesk\Inventor 2027\Bin\
// Exit codes are the proxy's own, except 10, which means the proxy was not found.

const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const NOT_FOUND_EXIT_CODE = 10;
const REGISTRY_KEY = 'HKLM\\SOFTWARE\\Autodesk\\Inventor\\RegistryVersion31.0';

function overridePath() {
  const value = (process.env.INVENTOR_MCP_STDIO || '').trim();
  // An optional setting that was left empty can reach us as an unexpanded "${...}" placeholder.
  return value && !value.includes('${') ? value : '';
}

function registeredBinFolder() {
  try {
    const output = execFileSync('reg', ['query', REGISTRY_KEY, '/v', 'InventorLocation'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
    const match = /InventorLocation\s+REG_\w+\s+(.+?)\s*$/m.exec(output);
    return match ? match[1] : '';
  } catch (error) {
    return '';
  }
}

function proxyPath() {
  const override = overridePath();
  if (override) {
    return override;
  }
  const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
  const binFolder = registeredBinFolder() || path.join(programFiles, 'Autodesk', 'Inventor 2027', 'Bin');
  return path.join(binFolder, 'AutodeskAssistant', 'InvMcpStdio.exe');
}

function main() {
  if (process.platform !== 'win32') {
    process.stderr.write('The Inventor MCP server runs on Windows only.\n');
    process.exit(NOT_FOUND_EXIT_CODE);
  }

  const exe = proxyPath();
  if (!fs.existsSync(exe)) {
    process.stderr.write(
      `Inventor MCP proxy not found at "${exe}". Install Autodesk Inventor 2027.2 or later, ` +
        'or set INVENTOR_MCP_STDIO to the full path of InvMcpStdio.exe.\n'
    );
    process.exit(NOT_FOUND_EXIT_CODE);
  }

  const child = spawn(exe, ['/Inventor'], { stdio: 'inherit', windowsHide: true });
  child.on('error', (error) => {
    process.stderr.write(`Could not start "${exe}": ${error.message}\n`);
    process.exit(NOT_FOUND_EXIT_CODE);
  });
  child.on('exit', (code, signal) => {
    process.exit(code === null ? (signal ? 1 : 0) : code);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => child.kill());
  }
}

main();
