import test from "node:test"
import assert from "node:assert/strict"
import { getPaginationItems } from "../src/context/pagination.ts"

test("shows every page when there are at most seven", () => {
  assert.deepEqual(getPaginationItems(5, 3), [1, 2, 3, 4, 5])
  assert.deepEqual(getPaginationItems(0, 1), [])
})

test("keeps the first page visible near the beginning", () => {
  assert.deepEqual(getPaginationItems(12, 2), [1, 2, 3, 4, 5, "ellipsis", 12])
})

test("uses a unique sliding window in the middle", () => {
  assert.deepEqual(getPaginationItems(12, 7), [1, "ellipsis", 6, 7, 8, "ellipsis", 12])
})

test("keeps the last page visible near the end without duplicate keys", () => {
  assert.deepEqual(getPaginationItems(12, 10), [1, "ellipsis", 8, 9, 10, 11, 12])
  assert.equal(new Set(getPaginationItems(12, 10)).size, 7)
})

test("clamps malformed current pages and handles non-finite inputs", () => {
  assert.deepEqual(getPaginationItems(12, 99), [1, "ellipsis", 8, 9, 10, 11, 12])
  assert.deepEqual(getPaginationItems(12, -5), [1, 2, 3, 4, 5, "ellipsis", 12])
  assert.deepEqual(getPaginationItems(Number.NaN, 1), [])
})
