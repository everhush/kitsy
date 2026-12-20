import { readFile } from "node:fs/promises"
import { expect, test, type Page } from "@playwright/test"
import { strToU8, unzipSync, zipSync } from "fflate"

function zipFile(name: string, entries: Record<string, Uint8Array>) {
	return {
		name,
		mimeType: "application/zip",
		buffer: Buffer.from(zipSync(entries)),
	}
}

async function extract(page: Page, files: ReturnType<typeof zipFile>[]) {
	await page.goto("/tool/file-unzip")
	const run = page.getByTestId("run-button")
	// The server-rendered file input can appear before its change handler is ready.
	await expect(async () => {
		if (!(await run.isVisible())) {
			await page.getByTestId("file-input").setInputFiles(files)
		}
		await expect(run).toBeVisible({ timeout: 500 })
	}).toPass({ timeout: 45_000 })
	await run.click()
	return page.getByTestId("result-card")
}

test("duplicate result paths stay available individually instead of overwriting each other", async ({
	page,
}) => {
	const results = await extract(page, [
		zipFile("one.zip", { "notes.txt": strToU8("original") }),
		zipFile("two.zip", { "notes.txt": new Uint8Array() }),
	])
	await expect(results.getByText("notes.txt", { exact: true })).toHaveCount(2)
	const downloads: string[] = []
	page.on("download", (download) =>
		downloads.push(download.suggestedFilename()),
	)
	await results.getByRole("button", { name: "Download All (ZIP)" }).click()
	await expect(page.getByText(/notes\.txt.*individually/)).toBeVisible()
	const buttons = results.getByRole("button", { name: "Download", exact: true })
	for (const [index, value] of ["original", ""].entries()) {
		const downloaded = page.waitForEvent("download")
		await buttons.nth(index).click()
		const path = await (await downloaded).path()
		expect(await readFile(path, "utf8")).toBe(value)
	}
	expect(downloads).toEqual(["notes.txt", "notes.txt"])
})

test("empty images remain downloadable without a broken preview", async ({
	page,
}) => {
	const pixel = Buffer.from(
		"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC",
		"base64",
	)
	const results = await extract(page, [
		zipFile("images.zip", {
			"blank.png": new Uint8Array(),
			"pixel.png": pixel,
		}),
	])
	await expect(results.getByText("blank.png", { exact: true })).toBeVisible()
	await expect(
		results.getByRole("img", { name: "pixel.png" }),
	).toHaveJSProperty("naturalWidth", 1)
	await expect(results.getByRole("img", { name: "blank.png" })).toHaveCount(0)
	const downloaded = page.waitForEvent("download")
	await results.getByRole("button", { name: "Download All (ZIP)" }).click()
	const files = unzipSync(await readFile(await (await downloaded).path()))
	expect(Object.keys(files).sort()).toEqual(["blank.png", "pixel.png"])
	expect(files["blank.png"]).toHaveLength(0)
	expect(Buffer.from(files["pixel.png"])).toEqual(pixel)
})
