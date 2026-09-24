#!/usr/bin/env node
/** Install this local plugin into ~/.dsh/profiles/desktop via a local tarball. */
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir, tmpdir } from 'node:os'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const profile = join(homedir(), '.dsh', 'profiles', 'desktop')
const localDir = join(profile, '.dsh-local-plugins')
const tarballName = `${pkg.name}-${pkg.version}.tgz`
const tarballPath = join(localDir, tarballName)
const desktopBundles = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']

if (!existsSync(join(profile, 'package.json'))) {
  console.error(`Desktop profile missing: ${profile}`)
  process.exit(1)
}

const running = spawnSync('pgrep', ['-f', 'DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness'], { encoding: 'utf8' })
if (running.status === 0) {
  console.error('Quit DeepSeek Harness completely (Cmd+Q) before installing into the Desktop profile.')
  process.exit(2)
}

mkdirSync(localDir, { recursive: true })
const packedInRoot = join(root, tarballName)
if (existsSync(packedInRoot)) {
  copyFileSync(packedInRoot, tarballPath)
} else {
  const cache = mkdtempSync(join(tmpdir(), 'npm-cache-'))
  const pack = spawnSync('npm', ['pack', '--cache', cache, '--pack-destination', localDir], {
    cwd: root,
    encoding: 'utf8',
  })
  rmSync(cache, { recursive: true, force: true })
  if (pack.status !== 0) {
    console.error(pack.stdout || pack.stderr)
    process.exit(pack.status ?? 1)
  }
}
if (!existsSync(tarballPath)) {
  console.error(`Expected package archive at ${tarballPath}`)
  process.exit(1)
}

function localFileSpec(name, spec) {
  const current = String(spec || '')
  if (current.startsWith('file:')) return current
  const match = current.match(/^(\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?)$/)
  const tgz = match && `${name}-${match[1]}.tgz`
  if (tgz && existsSync(join(localDir, tgz))) return `file:./.dsh-local-plugins/${tgz}`
  return current
}

function exactVersion(name, spec) {
  if (name === pkg.name) return pkg.version
  const match = String(spec || '').match(/[/]([^/]+)-(\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?)\.tgz$/)
  return match ? match[2] : spec
}

const manifestPath = join(profile, 'package.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const installDeps = {}
for (const [name, spec] of Object.entries(manifest.dependencies || {})) {
  installDeps[name] = localFileSpec(name, spec)
}
installDeps[pkg.name] = `file:./.dsh-local-plugins/${tarballName}`
manifest.dependencies = installDeps
manifest.dsh = {
  ...(manifest.dsh || {}),
  profile: { bundles: [...desktopBundles, ...Object.keys(installDeps).sort()] },
}
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

const install = spawnSync('pnpm', ['install', '--config.strict-dep-builds=false', '--no-frozen-lockfile'], {
  cwd: profile,
  encoding: 'utf8',
  env: { ...process.env, CI: '' },
})
process.stdout.write(install.stdout || '')
process.stderr.write(install.stderr || '')
if (install.status !== 0) process.exit(install.status ?? 1)

const exact = {}
for (const [name, spec] of Object.entries(installDeps)) exact[name] = exactVersion(name, spec)
manifest.dependencies = exact
manifest.dsh.profile.bundles = [...desktopBundles, ...Object.keys(exact).sort()]
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

console.log(JSON.stringify({
  package: `${pkg.name}@${pkg.version}`,
  profile,
  tarball: tarballPath,
  bundles: manifest.dsh.profile.bundles,
  ok: true,
}, null, 2))
