let allNotes = [];
let currentFilter = "";

async function loadNotes() {
  const files = ["javascript.json", "garden.json"];

  for (const file of files) {
    const res = await fetch(`notes/${file}`);
    const data = await res.json();
    allNotes.push(data);
  }

  renderNotes();
  renderTags();
}

function renderNotes() {
  const container = document.getElementById("notes");
  const noteView = document.getElementById("note-view");

  container.classList.remove("hidden");
  noteView.classList.add("hidden");

  container.innerHTML = "";

  const filtered = allNotes.filter(note =>
    note.title.toLowerCase().includes(currentFilter.toLowerCase())
  );

  filtered.forEach(note => {
    const el = document.createElement("div");
    el.className = "note-card";

    el.innerHTML = `
      <h3>${note.title}</h3>
      <p>${note.preview}</p>
      ${note.tags.map(t => `<span class="tag">${t}</span>`).join("")}
    `;

    el.onclick = () => openNote(note);
    container.appendChild(el);
  });
}

function openNote(note) {
  const container = document.getElementById("notes");
  const view = document.getElementById("note-view");

  container.classList.add("hidden");
  view.classList.remove("hidden");

  let content = note.content;

  // ✅ Wiki links [[note]]
  content = content.replace(/\[\[(.*?)\]\]/g, (_, link) => {
    return `<a href="#" onclick="openByTitle('${link}')">${link}</a>`;
  });

  view.innerHTML = `
    <button onclick="back()">← Back</button>
    <h1>${note.title}</h1>
    ${marked.parse(content)}
    ${renderBacklinks(note)}
  `;
}

function renderBacklinks(note) {
  const links = allNotes.filter(n =>
    n.content.includes(`[[${note.title}]]`)
  );

  if (!links.length) return "";

  return `
    <h3>Backlinks</h3>
    <ul>
      ${links.map(l => `<li onclick="openNote(findNote('${l.title}'))">${l.title}</li>`).join("")}
    </ul>
  `;
}

function findNote(title) {
  return allNotes.find(n => n.title === title);
}

function openByTitle(title) {
  const note = findNote(title);
  if (note) openNote(note);
}

function back() {
  renderNotes();
}

function renderTags() {
  const tags = new Set();

  allNotes.forEach(n => n.tags.forEach(t => tags.add(t)));

  const container = document.getElementById("tags");

  tags.forEach(tag => {
    const el = document.createElement("div");
    el.className = "tag";
    el.textContent = tag;

    el.onclick = () => {
      currentFilter = tag;
      renderNotes();
    };

    container.appendChild(el);
  });
}

// ✅ Search
document.getElementById("search").addEventListener("input", e => {
  currentFilter = e.target.value;
  renderNotes();
});

// ✅ Dark mode
document.getElementById("toggle-dark").onclick = () => {
  document.body.classList.toggle("dark");
};

loadNotes();
