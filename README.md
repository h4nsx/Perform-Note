# Perform-Note 🚀

**Perform-Note** is a local-first, service-oriented desktop application designed to act as your "Personal OS". It combines robust Project Management, Personal Daily Task Tracking, and a powerful Knowledge Graph for Notes and Resources into a single, beautifully designed interface.

## 🌟 Key Features

- **Personal Command Center:** A polished Dashboard tracking active focus, daily tasks, and quick capture inbox.
- **Project & Task Management:** Kanban boards, task dependencies, and progress tracking.
- **Advanced Rich Note-Taking:** A block-based Markdown editor (Tiptap) with CodeMirror 6 integration for perfect code highlighting and Word-like custom keyboard shortcuts.
- **Resource Vault:** Local PDF viewing, highlighting, and URL tracking.
- **Knowledge Graph:** A linking system (React Flow) that seamlessly connects Tasks, Projects, Notes, and Resources.
- **Exporting:** Export your notes directly to PDF, DOCX, or MD formats.

## 💻 Tech Stack

This project is built for native performance on Pop!_OS (and other Linux distros) using a modern web-to-native stack:

- **Frontend:** React (Vite), Tailwind CSS (v4), Lucide Icons
- **Backend & OS Integration:** Tauri (Rust) for minimal RAM usage and deep system access
- **Persistence:** Local-first SQLite database (via Tauri plugin)
- **Editor Logic:** Tiptap / Lexical + CodeMirror 6

## 🛠️ Getting Started

### Prerequisites

To run this project, you will need Node.js and Rust installed on your system.

For Pop!_OS / Ubuntu users, install the Tauri dependencies first:
```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/h4nsx/Perform-Note.git
   cd Perform-Note
   ```

2. Install frontend dependencies: 
   ```bash
   npm install
   ```

3. Start the development server (this will compile the Rust backend on the first run):
   ```bash
   npm run tauri dev
   ```

## 📝 Status

This project is currently under active development. See the `PROJECT.md` for the full technical specification and data schema.
