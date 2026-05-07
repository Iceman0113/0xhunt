# 0xHunt 🐛

> HackerOne bug bounty field kit — runs in your browser, lives in your terminal.

A fully-featured hunting organizer with AI-powered payload generation, live H1 program data, CVSS 3.1 scoring, findings tracker, custom payload library, and one-click report export.

![0xHunt Screenshot](https://img.shields.io/badge/status-active-00ff64?style=flat-square&labelColor=0d1117)
![Version](https://img.shields.io/badge/version-1.0.0-6366f1?style=flat-square&labelColor=0d1117)
![License](https://img.shields.io/badge/license-MIT-f59e0b?style=flat-square&labelColor=0d1117)

---

## ⚡ Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/0xhunt.git
cd 0xhunt
npm install
npm run dev
```

Opens at **http://localhost:1337** 🚀

**Requirements:** Node.js 18+

---

## 🔧 Features

| Tab | Feature |
|-----|---------|
| 🎯 Programs | Live HackerOne program browser — bounties, scope, response times |
| 🤖 AI Payloads | Claude-powered context-aware payload generation |
| ⚡ Payloads | 80 static payloads across 10 vuln classes |
| 🔍 Recon | Step-by-step recon checklist with tool recommendations |
| 🐛 Findings | Log, track, and manage discovered vulnerabilities |
| 📊 CVSS | Full CVSS 3.1 calculator with SVG gauge + bounty estimate |
| 🔥 Library | Personal payload collection with tags, search, bulk import |
| 📤 Export | Generate reports in Markdown, HTML, JSON, or CSV |
| 📝 Notes | Auto-saved scratch pad |

---

## 🤖 AI Payloads Setup

The AI tab uses the Anthropic Claude API. To enable it:

1. Get an API key at [console.anthropic.com](https://console.anthropic.com)
2. Create a `.env` file in the project root:

```bash
VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here
```

3. The app will use it automatically.

> **Without a key:** All other features work fully offline. The AI tab will show an error on generation.

---

## 📦 Build for Production

```bash
npm run build
# Output in ./dist — serve with any static host
npm run preview  # preview the production build locally
```

---

## 🗂 Project Structure

```
0xhunt/
├── src/
│   ├── main.jsx      # React entry point
│   └── App.jsx       # Full application (single file)
├── public/
│   └── favicon.svg
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## ⚖️ Legal & Ethics

This tool is for **authorized security research only**.

- Only test programs you are authorized to test on HackerOne
- Never use payloads against systems without explicit permission
- Follow HackerOne's [disclosure guidelines](https://www.hackerone.com/disclosure-guidelines)
- The authors are not responsible for misuse

---

## 🛠 Tech Stack

- **React 18** — UI framework
- **Vite 5** — build tool and dev server
- **Anthropic Claude API** — AI payload generation
- **HackerOne Public API** — live program data
- **localStorage** — findings and notes persistence

---

## 🤝 Contributing

PRs welcome. Ideas for future features:
- [ ] Burp Suite integration (copy as request)
- [ ] Session timer / hunt tracker
- [ ] Offline AI via Ollama
- [ ] SQLite backend for persistent multi-session storage
- [ ] Nuclei template suggestions

---

## 📄 License

MIT — free to use, modify, and distribute.

---

*Built with 🐛 and Claude AI*
