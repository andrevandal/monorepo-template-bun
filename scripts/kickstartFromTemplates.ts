// oxlint-disable prefer-template

/**
 * @file scripts/kickstartFromTemplates.ts
 *
 * This script generates a new project from a specified template using Moon.
 */

import { execa } from "execa"
import { consola } from "consola"
import { readFile, writeFile } from "fs/promises"
import destr from "destr"

const run = async () => {
  consola.info("Generating projects from templates...")

  // We will update the `.release-please-manifest.json` file after generation
  const manifestFile = await readFile(".release-please-manifest.json", "utf-8")
  const parsedManifestFile = destr<Record<string, string>>(manifestFile)

  if (!parsedManifestFile) {
    consola.warn(
      "No `.release-please-manifest.json` file found or it's empty/not valid json. Skipping generation."
    )
    return
  }

  const releaseConfigFile = await readFile(
    "release-please-config.json",
    "utf-8"
  )
  const parsedReleaseConfigFile = destr<{
    packages: Record<string, Record<string, string | boolean>>
  }>(releaseConfigFile)

  if (!parsedReleaseConfigFile) {
    consola.warn(
      "No `release-please-config.json` file found or it's empty/not valid json. Skipping generation."
    )
    return
  }

  const [template, name, workspace] = process.argv.slice(2)

  if (!template) {
    consola.warn("No argument for template name. Skipping generation.")
    consola.info(
      "Usage: bun generate <template-name> <project-name> <packages | apps>"
    )
    return
  }

  if (!name) {
    consola.warn("No argument for project name provided. Skipping generation.")
    consola.info(
      "Usage: bun generate <template-name> <project-name> <packages | apps>"
    )
    return
  }

  if (!["packages", "apps"].includes(workspace)) {
    consola.warn(
      "No or invalid argument for workspace provided. Skipping generation."
    )
    consola.info(
      "Usage: bun generate <template-name> <project-name> <packages | apps>"
    )
    return
  }

  // We expect a name in the specific format: @scope/project-name
  const nameRegex = /^@[a-zA-Z0-9-_]+\/[a-zA-Z0-9-_]+$/
  if (!nameRegex.test(name)) {
    consola.error(
      `Invalid project name "${name}". Expected format: @scope/project-name.`
    )
    process.exit(1)
  }

  const projectName = name.split("/").pop()!

  await execa(
    "moon",
    ["generate", template, "--", "--name", name, "--workspace", workspace],
    {
      stdio: "inherit",
    }
  ).catch(error => {
    consola.error("Failed to generate project from template:", error)
    process.exit(1)
  })

  parsedManifestFile[`${workspace}/${projectName}`] = "1.0.0"
  parsedReleaseConfigFile.packages[`${workspace}/${projectName}`] = {
    "changelog-path": "CHANGELOG.md",
    "release-type": "node",
    "include-component-in-tag": true,
  }

  await writeFile(
    ".release-please-manifest.json",
    JSON.stringify(parsedManifestFile, null, 2) + "\n",
    "utf-8"
  )

  await writeFile(
    "release-please-config.json",
    JSON.stringify(parsedReleaseConfigFile, null, 2) + "\n",
    "utf-8"
  )

  consola.start("Syncing project...")
  await execa("bun", ["sync"])

  consola.success("Project generated successfully from template:", template)
}

run()
