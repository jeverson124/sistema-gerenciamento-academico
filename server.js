const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

function validateText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function asyncRoute(handler) {
  return (req, res) => handler(req, res).catch(() =>
    res.status(500).json({ error: "Erro interno do servidor." })
  );
}

function all(sql, params = []) {
  return new Promise((resolve, reject) =>
    db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows))
  );
}
function get(sql, params = []) {
  return new Promise((resolve, reject) =>
    db.get(sql, params, (err, row) => err ? reject(err) : resolve(row))
  );
}
function run(sql, params = []) {
  return new Promise((resolve, reject) =>
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    })
  );
}

// API RESTful: recurso Alunos (CRUD)
app.get("/api/alunos", asyncRoute(async (_req, res) => {
  res.json(await all("SELECT * FROM students ORDER BY id DESC"));
}));

app.get("/api/alunos/:id", asyncRoute(async (req, res) => {
  const aluno = await get("SELECT * FROM students WHERE id = ?", [req.params.id]);
  if (!aluno) return res.status(404).json({ error: "Aluno não encontrado." });
  res.json(aluno);
}));

app.post("/api/alunos", asyncRoute(async (req, res) => {
  const { name, email, course } = req.body;
  if (![name, email, course].every(validateText))
    return res.status(400).json({ error: "Informe nome, e-mail e curso." });
  try {
    const result = await run(
      "INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
      [name.trim(), email.trim(), course.trim()]
    );
    res.status(201).json(await get("SELECT * FROM students WHERE id = ?", [result.id]));
  } catch (err) {
    if (err.message.includes("UNIQUE")) return res.status(409).json({ error: "Este e-mail já está cadastrado." });
    throw err;
  }
}));

app.put("/api/alunos/:id", asyncRoute(async (req, res) => {
  const { name, email, course } = req.body;
  if (![name, email, course].every(validateText))
    return res.status(400).json({ error: "Informe nome, e-mail e curso." });
  try {
    const result = await run(
      "UPDATE students SET name = ?, email = ?, course = ? WHERE id = ?",
      [name.trim(), email.trim(), course.trim(), req.params.id]
    );
    if (!result.changes) return res.status(404).json({ error: "Aluno não encontrado." });
    res.json(await get("SELECT * FROM students WHERE id = ?", [req.params.id]));
  } catch (err) {
    if (err.message.includes("UNIQUE")) return res.status(409).json({ error: "Este e-mail já está cadastrado." });
    throw err;
  }
}));

app.delete("/api/alunos/:id", asyncRoute(async (req, res) => {
  const result = await run("DELETE FROM students WHERE id = ?", [req.params.id]);
  if (!result.changes) return res.status(404).json({ error: "Aluno não encontrado." });
  res.status(204).end();
}));

// API RESTful: recurso Disciplinas (CRUD)
app.get("/api/disciplinas", asyncRoute(async (_req, res) => {
  res.json(await all("SELECT * FROM subjects ORDER BY id DESC"));
}));

app.get("/api/disciplinas/:id", asyncRoute(async (req, res) => {
  const disciplina = await get("SELECT * FROM subjects WHERE id = ?", [req.params.id]);
  if (!disciplina) return res.status(404).json({ error: "Disciplina não encontrada." });
  res.json(disciplina);
}));

app.post("/api/disciplinas", asyncRoute(async (req, res) => {
  const { name, code, workload } = req.body;
  const hours = Number(workload);
  if (!validateText(name) || !validateText(code) || !Number.isInteger(hours) || hours <= 0)
    return res.status(400).json({ error: "Informe nome, código e carga horária inteira positiva." });
  try {
    const result = await run(
      "INSERT INTO subjects (name, code, workload) VALUES (?, ?, ?)",
      [name.trim(), code.trim().toUpperCase(), hours]
    );
    res.status(201).json(await get("SELECT * FROM subjects WHERE id = ?", [result.id]));
  } catch (err) {
    if (err.message.includes("UNIQUE")) return res.status(409).json({ error: "Este código já está cadastrado." });
    throw err;
  }
}));

app.put("/api/disciplinas/:id", asyncRoute(async (req, res) => {
  const { name, code, workload } = req.body;
  const hours = Number(workload);
  if (!validateText(name) || !validateText(code) || !Number.isInteger(hours) || hours <= 0)
    return res.status(400).json({ error: "Informe nome, código e carga horária inteira positiva." });
  try {
    const result = await run(
      "UPDATE subjects SET name = ?, code = ?, workload = ? WHERE id = ?",
      [name.trim(), code.trim().toUpperCase(), hours, req.params.id]
    );
    if (!result.changes) return res.status(404).json({ error: "Disciplina não encontrada." });
    res.json(await get("SELECT * FROM subjects WHERE id = ?", [req.params.id]));
  } catch (err) {
    if (err.message.includes("UNIQUE")) return res.status(409).json({ error: "Este código já está cadastrado." });
    throw err;
  }
}));

app.delete("/api/disciplinas/:id", asyncRoute(async (req, res) => {
  const result = await run("DELETE FROM subjects WHERE id = ?", [req.params.id]);
  if (!result.changes) return res.status(404).json({ error: "Disciplina não encontrada." });
  res.status(204).end();
}));

app.get("/api/health", (_req, res) => res.json({ status: "ok", message: "API funcionando." }));

app.listen(PORT, () => console.log(`Sistema disponível em http://localhost:${PORT}`));