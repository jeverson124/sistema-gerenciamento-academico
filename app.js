const API = "/api";
const $ = (id) => document.getElementById(id);

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a operação.");
  return data;
}

function showMessage(id, message, success = false) {
  const el = $(id);
  el.textContent = message;
  el.className = success ? "message success" : "message";
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

// Navegação entre as duas telas.
document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === button));
    $("alunos").classList.toggle("hidden", button.dataset.tab !== "alunos");
    $("disciplinas").classList.toggle("hidden", button.dataset.tab !== "disciplinas");
  });
});

// CRUD de alunos.
async function loadStudents() {
  const rows = await request(`${API}/alunos`);
  $("student-count").textContent = `${rows.length} registro(s)`;
  $("students-list").innerHTML = rows.length ? rows.map(s => `
    <tr><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.email)}</td><td>${escapeHtml(s.course)}</td>
    <td><button class="action edit" data-edit-student="${s.id}">Editar</button><button class="action delete" data-delete-student="${s.id}">Excluir</button></td></tr>`).join("") :
    `<tr><td colspan="4" class="empty">Nenhum aluno cadastrado.</td></tr>`;
}
function resetStudentForm() {
  $("student-form").reset(); $("student-id").value = "";
  $("student-form-title").textContent = "Cadastrar aluno";
  $("student-submit").textContent = "Salvar aluno"; $("student-cancel").classList.add("hidden");
}
$("student-form").addEventListener("submit", async e => {
  e.preventDefault();
  const id = $("student-id").value;
  const body = { name: $("student-name").value, email: $("student-email").value, course: $("student-course").value };
  try {
    await request(id ? `${API}/alunos/${id}` : `${API}/alunos`, { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
    resetStudentForm(); showMessage("student-message", "Aluno salvo com sucesso.", true); await loadStudents();
  } catch (err) { showMessage("student-message", err.message); }
});
$("student-cancel").addEventListener("click", resetStudentForm);
$("students-list").addEventListener("click", async e => {
  const editId = e.target.dataset.editStudent, deleteId = e.target.dataset.deleteStudent;
  try {
    if (editId) {
      const s = await request(`${API}/alunos/${editId}`);
      $("student-id").value = s.id; $("student-name").value = s.name;
      $("student-email").value = s.email; $("student-course").value = s.course;
      $("student-form-title").textContent = "Editar aluno"; $("student-submit").textContent = "Atualizar aluno";
      $("student-cancel").classList.remove("hidden"); $("student-name").focus();
    }
    if (deleteId && confirm("Deseja realmente excluir este aluno?")) {
      await request(`${API}/alunos/${deleteId}`, { method: "DELETE" });
      showMessage("student-message", "Aluno excluído.", true); await loadStudents();
    }
  } catch (err) { showMessage("student-message", err.message); }
});

// CRUD de disciplinas.
async function loadSubjects() {
  const rows = await request(`${API}/disciplinas`);
  $("subject-count").textContent = `${rows.length} registro(s)`;
  $("subjects-list").innerHTML = rows.length ? rows.map(s => `
    <tr><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.code)}</td><td>${s.workload} horas</td>
    <td><button class="action edit" data-edit-subject="${s.id}">Editar</button><button class="action delete" data-delete-subject="${s.id}">Excluir</button></td></tr>`).join("") :
    `<tr><td colspan="4" class="empty">Nenhuma disciplina cadastrada.</td></tr>`;
}
function resetSubjectForm() {
  $("subject-form").reset(); $("subject-id").value = "";
  $("subject-form-title").textContent = "Cadastrar disciplina";
  $("subject-submit").textContent = "Salvar disciplina"; $("subject-cancel").classList.add("hidden");
}
$("subject-form").addEventListener("submit", async e => {
  e.preventDefault();
  const id = $("subject-id").value;
  const body = { name: $("subject-name").value, code: $("subject-code").value, workload: $("subject-workload").value };
  try {
    await request(id ? `${API}/disciplinas/${id}` : `${API}/disciplinas`, { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
    resetSubjectForm(); showMessage("subject-message", "Disciplina salva com sucesso.", true); await loadSubjects();
  } catch (err) { showMessage("subject-message", err.message); }
});
$("subject-cancel").addEventListener("click", resetSubjectForm);
$("subjects-list").addEventListener("click", async e => {
  const editId = e.target.dataset.editSubject, deleteId = e.target.dataset.deleteSubject;
  try {
    if (editId) {
      const s = await request(`${API}/disciplinas/${editId}`);
      $("subject-id").value = s.id; $("subject-name").value = s.name;
      $("subject-code").value = s.code; $("subject-workload").value = s.workload;
      $("subject-form-title").textContent = "Editar disciplina"; $("subject-submit").textContent = "Atualizar disciplina";
      $("subject-cancel").classList.remove("hidden"); $("subject-name").focus();
    }
    if (deleteId && confirm("Deseja realmente excluir esta disciplina?")) {
      await request(`${API}/disciplinas/${deleteId}`, { method: "DELETE" });
      showMessage("subject-message", "Disciplina excluída.", true); await loadSubjects();
    }
  } catch (err) { showMessage("subject-message", err.message); }
});

Promise.all([loadStudents(), loadSubjects()]).catch(err => {
  showMessage("student-message", `Falha ao carregar dados: ${err.message}. Verifique se o servidor está ativo.`);
});