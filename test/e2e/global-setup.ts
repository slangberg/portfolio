import { execFileSync, spawn } from 'node:child_process'
import { createServer } from 'node:net'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  export interface ProvidedContext {
    baseUrl: string
  }
}

const next = 'node_modules/next/dist/bin/next'

function freePort() {
  return new Promise<number>((resolve, reject) => {
    const server = createServer()
    server.on('error', reject)
    server.listen(0, () => {
      const { port } = server.address() as { port: number }
      server.close(() => resolve(port))
    })
  })
}

async function waitUntilUp(url: string) {
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`Server at ${url} did not start`)
}

export default async function setup(project: TestProject) {
  const external = process.env.SMOKE_BASE_URL
  if (external) {
    project.provide('baseUrl', external.replace(/\/$/, ''))
    return
  }

  // Vitest sets NODE_ENV=test, which Next rejects. An empty GITHUB_TOKEN keeps
  // the build on the committed pinned-repos snapshot.
  const env = { ...process.env, NODE_ENV: 'production' as const, GITHUB_TOKEN: '' }
  execFileSync(process.execPath, [next, 'build'], { env, stdio: 'inherit' })

  const port = await freePort()
  const server = spawn(process.execPath, [next, 'start', '-p', String(port)], {
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  const baseUrl = `http://localhost:${port}`
  try {
    await waitUntilUp(baseUrl)
  } catch (error) {
    server.kill()
    throw error
  }
  project.provide('baseUrl', baseUrl)

  return () => {
    server.kill()
  }
}
