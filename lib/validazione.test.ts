import { test } from "node:test";
import assert from "node:assert/strict";
import { emailValida, telefonoValido, provinciaValida } from "./validazione.ts";

test("telefonoValido: numeri italiani comuni", () => {
  for (const t of ["+39 352 033 1778", "352/0331778", "(081) 123 4567", "3520331778"]) assert.ok(telefonoValido(t), t);
});

test("telefonoValido: rifiuta testo, troppo corto o troppo lungo", () => {
  for (const t of ["", "12345", "chiamami", "352 abc 1778", "1".repeat(31)]) assert.equal(telefonoValido(t), false, t);
});

test("emailValida e provinciaValida", () => {
  assert.ok(emailValida("dirisoteloniitalia@dodiitalia.it"));
  assert.equal(emailValida("a@b"), false);
  assert.ok(provinciaValida("sa"));
  assert.equal(provinciaValida("XX"), false);
});
