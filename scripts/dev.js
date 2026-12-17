import { spawn } from 'node:child_process'

const children = [
  spawn(process.execPath, ['server/index.js'], { stdio: 'inherit', env: process.env }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'inherit', env: process.env }),
]
let stopping = false

function stop(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) if (!child.killed) child.kill('SIGINT')
  process.exitCode = code
}

for (const child of children) {
  child.on('error', error => { console.error('Could not start development service:', error.message); stop(1) })
  child.on('exit', code => {
    if (!stopping && code !== 0) console.error('A development service exited. Check its error above.')
  })
}

process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
