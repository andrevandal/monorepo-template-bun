import { execa } from "execa"
import { consola } from "consola"

/**
 * @file scripts/release.ts
 *
 * Script to handle release process.
 */

const run = async () => {
  consola.info("Starting release process...")

  const res = await execa("bun", [
    "moon",
    "run",
    ":publish",
    "--query",
    "projectSource~packages/*",
  ]).catch(error => {
    consola.error("Release process failed:", error)
    return null
  })

  consola.info(res?.stdout || "No output from publish command.")

  consola.success("Release process completed successfully.")
}

run()
