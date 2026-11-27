# 🖥️ macOS Zsh PS1 Prompt Studio (`PS1-Mac`)

**[🇬🇧 English](#-english) | [🇩🇪 Deutsch](#-deutsch)**

---

## 🇬🇧 English

A lightweight, zero-dependency web application for **macOS Zsh** that reads your `~/.zshrc` prompt configuration (`PS1`, `PROMPT`, or custom `prompt_command` with dynamic `──────` fill lines), displays a **real-time macOS Terminal color preview**, generates ready-to-use `sed` / `export PS1` commands, and **automatically creates a dated backup** (`~/.zshrc.backup-YYYY-MM-DD_HH-MM-SS`) before saving any changes.

### ✨ Features
- **Live macOS Terminal Preview**: Instantly preview 1-line and 2-line prompts with accurate Zsh 256-color rendering (`%F{39}`, `%F{215}`, etc.), Git branch `(main)`, dynamic `──────` fill line, exit status `[127]`, and timestamp.
- **Individual Color Pickers**: Click-to-change colors for `user_color` (`%n`), `at_color` (`@`), `host_color` (`%m`), `path_color` (`%~`), `git_color`, `fill_color` (`──────`), `time_color`, and `arrow_color` (`➜`).
- **Automatic Dated Backups**: Every save operation first creates a timestamped backup in `~/.zshrc.backup-YYYY-MM-DD_HH-MM-SS` (and `./backups/`), with one-click restore in the UI.
- **Direct Line Numbers & `sed` Generator**: Shows exact line numbers in your `~/.zshrc` and generates a one-line `sed` command (including backup and `source ~/.zshrc`).
- **Preset Themes & Cheat Sheet**: Includes ready-made 1-line and 2-line prompt themes plus a full macOS Zsh prompt escape code reference.

### 🚀 Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/henosch/PS1-Mac.git
   cd PS1-Mac
   ```
2. **Start the local server (requires Node.js, no `npm install` needed):**
   ```bash
   npm start
   # or: node server.js
   ```
3. **Open in your browser:**
   ```text
   http://localhost:3456
   ```

---

## 🇩🇪 Deutsch

Eine schlanke Web-Anwendung (ohne externe Abhängigkeiten) für **macOS Zsh**, die deine `~/.zshrc` ausliest (`PS1`, `PROMPT` sowie eigene `prompt_command`-Funktionen mit durchgehender `──────` Fill-Linie), eine **echte farbige macOS-Terminal-Live-Vorschau** anzeigt und deinen Prompt direkt per Klick ändert. Vor jeder Änderung wird **automatisch ein Backup mit Datum und Uhrzeit** (`~/.zshrc.backup-YYYY-MM-DD_HH-MM-SS`) angelegt.

### ✨ Funktionen
- **Echte macOS Terminal Live-Vorschau**: Sofortige Farb-Vorschau für **1-Zeilen- und 2-Zeilen-Prompts** inkl. `──────` Fill-Linie, Git-Branch `(main)`, Fehlercode `[127]` und Datum/Uhrzeit rechts.
- **Einzelne Farb-Wähler per Klick**: Separate Farbauswahl (256-Farben ANSI/Zsh) für Benutzername (`user_color`), `@`-Zeichen (`at_color`), Mac-Name (`host_color`), Ordnerpfad (`path_color`), Git-Branch (`git_color`), Fülllinie (`fill_color`), Uhrzeit (`time_color`) und Eingabepfeil (`arrow_color`).
- **Automatisches Datums-Backup**: Vor jedem Speichern wird automatisch `~/.zshrc.backup-YYYY-MM-DD_HH-MM-SS` erstellt und kann jederzeit mit einem Klick in der Oberfläche wiederhergestellt werden.
- **Zeilenangabe & `sed`-Befehl**: Zeigt die genauen Zeilen in deiner `~/.zshrc` sowie den passenden `sed`-Einzeiler zum Kopieren.
- **Fertige Vorlagen & Zsh-Erklärung**: Enthält fertige Farb-Designs sowie eine übersichtliche Referenztabelle aller wichtigen Zsh-Codes (`%n`, `%m`, `%~`, `%1~`, `%F{...}`, `%B`, `%(?...)`) und Tipps.

### 🚀 Schnellstart

1. **Repository klonen:**
   ```bash
   git clone https://github.com/henosch/PS1-Mac.git
   cd PS1-Mac
   ```
2. **Server starten (nur Node.js nötig, kein `npm install` erforderlich):**
   ```bash
   npm start
   # oder: node server.js
   ```
3. **Im Browser öffnen:**
   ```text
   http://localhost:3456
   ```

### 📖 Zsh Prompt Kurz-Referenz (macOS)

| Code | Bedeutung | Beispiel |
| :--- | :--- | :--- |
| `%n` / `$USER` | Aktueller Benutzername | `mike` |
| `%m` / `$HOST` | Mac-Hostname | `MacBook-Pro` |
| `%~` | Aktueller Pfad mit `~` | `~/Desktop/myAPP/PS1-Mac` |
| `%1~` / `%2~` | Nur letzter Ordner / letzte 2 Ordner | `PS1-Mac` |
| `%T` / `%*` | Uhrzeit (`HH:MM` / `HH:MM:SS`) | `10:45` |
| `%F{39}...%f` | Textfarbe starten (Name oder 0–255) & zurücksetzen | Blau |
| `%B...%b` | **Fettdruck (Bold)** starten & beenden | **Fett** |
| `%(?.%F{green}❯.%F{red}❯)%f` | Grüner Pfeil bei Erfolg (Exit 0), Rot bei Fehler | `❯` |
