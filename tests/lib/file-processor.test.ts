import { describe, it, expect } from "vitest"
import {
	createZip,
	unzipFiles,
	csvToJson,
	jsonToCsv,
	formatJson,
} from "../../src/lib/file-processor"

describe("file-processor", () => {
	it("exports all file and data functions", () => {
		expect(typeof createZip).toBe("function")
		expect(typeof unzipFiles).toBe("function")
		expect(typeof csvToJson).toBe("function")
		expect(typeof jsonToCsv).toBe("function")
		expect(typeof formatJson).toBe("function")
	})

	it("csvToJson converts CSV string to JSON blob", async () => {
		const csv = "name,age\nAlice,30\nBob,25"
		const file = new File([csv], "test.csv", { type: "text/csv" })
		const result = await csvToJson(file)
		expect(result.name).toBe("test.json")
		expect(result.blob.type).toBe("application/json")

		const json = JSON.parse(await result.blob.text())
		expect(json).toHaveLength(2)
		expect(json[0].name).toBe("Alice")
	})

	it("jsonToCsv converts JSON array to CSV blob", async () => {
		const data = [
			{ name: "Alice", age: 30 },
			{ name: "Bob", age: 25 },
		]
		const file = new File([JSON.stringify(data)], "test.json", {
			type: "application/json",
		})
		const result = await jsonToCsv(file)
		expect(result.name).toBe("test.csv")
		expect(result.blob.type).toBe("text/csv")

		const csv = await result.blob.text()
		expect(csv).toContain("name,age")
		expect(csv).toContain("Alice,30")
	})

	it("jsonToCsv includes keys that first appear in later records", async () => {
		const file = new File(
			[
				JSON.stringify([
					{ name: "Alice" },
					{ age: 0, name: 'Bob "B", Jr.\nNY' },
					{ active: false, age: 32 },
				]),
			],
			"contacts.json",
		)
		const result = await jsonToCsv(file)
		expect(await result.blob.text()).toBe(
			'name,age,active\r\nAlice,,\r\n"Bob ""B"", Jr.\nNY",0,\r\n,32,false',
		)
	})

	it("jsonToCsv uses later record keys when the first record is empty", async () => {
		const file = new File(['[{},{"name":"Alice","age":30}]'], "contacts.json")
		const result = await jsonToCsv(file)
		expect(await result.blob.text()).toBe("name,age\r\n,\r\nAlice,30")
	})

	it("jsonToCsv still converts arrays of rows without adding a header", async () => {
		const file = new File(['[["Alice",30],["Bob",25]]'], "contacts.json")
		const result = await jsonToCsv(file)
		expect(await result.blob.text()).toBe("Alice,30\r\nBob,25")
	})

	it.each([
		["[]", ""],
		["[{}]", ""],
		["[{},{}]", "\r\n"],
	])("jsonToCsv preserves the result for %s", async (data, expected) => {
		const result = await jsonToCsv(new File([data], "empty.json"))
		expect(await result.blob.text()).toBe(expected)
	})

	it("formatJson prettifies JSON", async () => {
		const raw = '{"a":1,"b":2}'
		const file = new File([raw], "test.json", { type: "application/json" })
		const result = await formatJson(file)
		const text = await result.blob.text()
		expect(text).toContain("  ") // Check for indentation
	})
})
