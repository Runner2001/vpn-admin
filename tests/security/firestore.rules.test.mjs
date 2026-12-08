import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";

const rules = await readFile(new URL("../../firestore.rules", import.meta.url), "utf8");
const adminUid = rules.match(/'([A-Za-z0-9_-]{20,})'/)?.[1];
assert.ok(adminUid, "Expected an admin UID in firestore.rules for the emulator test");

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "vpn-admin-security-test",
    firestore: { rules },
  });
});
after(async () => {
  await env?.cleanup();
});

test("unauthenticated users cannot read customer data", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, "customers", "1")));
});

test("authenticated non-admin users cannot read or write dashboard data", async () => {
  const db = env.authenticatedContext("not-an-approved-admin").firestore();
  await assertFails(getDoc(doc(db, "customers", "1")));
  await assertFails(setDoc(doc(db, "customers", "1"), { fullName: "Test" }));
  await assertFails(getDocs(collection(db, "servers")));
});

test("allowlisted admins can access the expected dashboard collections", async () => {
  const db = env.authenticatedContext(adminUid).firestore();
  await assertSucceeds(setDoc(doc(db, "customers", "security-test"), { fullName: "Test" }));
  await assertSucceeds(getDoc(doc(db, "customers", "security-test")));
  await assertSucceeds(setDoc(doc(db, "plans", "security-test"), { name: "Test plan" }));
});

test("admins cannot access collections outside the allowlist", async () => {
  const db = env.authenticatedContext(adminUid).firestore();
  await assertFails(setDoc(doc(db, "unexpectedCollection", "1"), { value: true }));
});

test("admin audit logs cannot be edited or deleted", async () => {
  const db = env.authenticatedContext(adminUid).firestore();
  const ref = doc(db, "adminLogs", "security-test");
  await assertSucceeds(setDoc(ref, { action: "test" }));
  await assertFails(updateDoc(ref, { action: "changed" }));
  await assertFails(deleteDoc(ref));
});
