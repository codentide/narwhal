'use strict'

const { createHash } = require('node:crypto')
const { existsSync, readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const {
  ORCAD_MOBILE_WEB_DIR,
  ORCAD_MOBILE_WEB_MANIFEST,
  orcadMobileWebAssetFilenames,
  orcadTemplateCommonFilenames
} = require('../../../src/shared/remote-runtime/orcad-distribution/orcad-artifacts.ts')

// narwhal-sync packs the official release's orcad-template (a Mac cannot build its Linux and
// Windows targets). Since v1.4.285 the template lists the mobile web page as references into the
// app's Resources, named and hashed after the official bundle. This build's bundle includes fork
// code, so its assets have other names and hashes: the page's entries are rebuilt from the bundle
// this app actually ships, the same way upstream derives them, before upstream verifies them.
// Darwin ripgrep, also shared with the app, gets the same treatment.
const MOBILE_WEB_PREFIX = `${ORCAD_MOBILE_WEB_DIR}/`
// Where compact-packaged-orcad-template.cjs points deduplicated mobile-web files.
const packagedPathOf = (filename) => `app.asar.unpacked/${filename}`

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

function rehashReleaseOrcadTemplate(context) {
  if (context.electronPlatformName !== 'darwin') {
    return
  }
  const resourcesDir = join(
    context.appOutDir,
    `${context.packager.appInfo.productFilename}.app`,
    'Contents',
    'Resources'
  )
  const manifestPath = join(resourcesDir, 'orcad-template', 'orcad-template.json')
  const pageManifestPath = join(resourcesDir, packagedPathOf(ORCAD_MOBILE_WEB_MANIFEST))
  if (!existsSync(manifestPath) || !existsSync(pageManifestPath)) {
    return
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  if (!manifest.packagedCommonPaths) {
    return
  }
  for (const map of [manifest.commonSha256, manifest.packagedCommonPaths]) {
    for (const filename of Object.keys(map)) {
      if (filename.startsWith(MOBILE_WEB_PREFIX)) {
        delete map[filename]
      }
    }
  }
  const pageFiles = orcadTemplateCommonFilenames(
    orcadMobileWebAssetFilenames(readFileSync(pageManifestPath, 'utf8'))
  ).filter((filename) => filename.startsWith(MOBILE_WEB_PREFIX))
  for (const filename of pageFiles) {
    const packagedPath = packagedPathOf(filename)
    // A file this app does not ship stays unlisted, so upstream's inventory check still fails.
    if (existsSync(join(resourcesDir, packagedPath))) {
      manifest.commonSha256[filename] = sha256(join(resourcesDir, packagedPath))
      manifest.packagedCommonPaths[filename] = packagedPath
    }
  }
  // Same for darwin ripgrep shared with the app: the release hashed Stably's signed binary; upstream
  // verifies this build's unsigned one first, then signs it and reseals the hash itself.
  for (const [target, entry] of Object.entries(manifest.targets)) {
    const ripgrep = `ripgrep/${target}/rg`
    const packagedRipgrep = join(resourcesDir, 'ripgrep', target, 'rg')
    if (target.startsWith('darwin-') && entry.packagedRipgrep && existsSync(packagedRipgrep)) {
      entry.files[ripgrep] = sha256(packagedRipgrep)
    }
  }
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(
    `[narwhal] rebuilt ${pageFiles.length} mobile-web entries of the release orcad-template`
  )
}

module.exports = { rehashReleaseOrcadTemplate }
