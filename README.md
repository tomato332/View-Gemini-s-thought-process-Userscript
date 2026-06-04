# View-Gemini-s-thought-process-Userscript

---

# 🚀 Gemini Reasoning Inline Viewer

A lightweight Tampermonkey userscript that allows you to view Gemini's 'Reasoning' (Thinking) process directly within the chat interface, eliminating the need to toggle the bulky sidebar.

## 💡 Key Features

* **Inline Interface:** View the reasoning process in an accordion-style block directly within the conversation flow.
* **Performance-Optimized:** Built with `MutationObserver` and `requestAnimationFrame` to ensure zero-lag rendering.
* **Seamless User Experience:**
* **Scroll-Lock Technology:** Prevents the browser from auto-scrolling when extracting reasoning data.
* **Automatic Theme Detection:** Dynamically detects and adapts to light or dark mode.


* **Robust & Secure:** Complies with `Trusted Types` security policies and includes defensive error handling for layout changes.

## 🛠 Technical Highlights

This script goes beyond simple DOM manipulation to ensure high stability:

* **Ghost Scraping Isolation:** Uses a virtual DOM environment to extract sidebar data without interrupting the user's viewport.
* **Hybrid DOM Injection:** A custom `SafeQuery` engine designed to traverse and manipulate Gemini's complex Shadow DOM and Overlay structures reliably.
* **Resource Management:** Implements **Debounce logic** to minimize unnecessary calculations and optimize memory usage during heavy interaction.

## 📥 Installation

1. Install the [Tampermonkey](https://www.tampermonkey.net/) extension for your browser.
2. Create a new script in Tampermonkey and paste the provided code.
3. Refresh [Gemini](https://gemini.google.com/) to apply the changes.

## ⚠️ Notes & Maintenance

* **Layout Resilience:** If Google updates their frontend, the script is designed to automatically copy the current layout structure to your clipboard and provide instructions for quick fixes.
* **Open Source:** Contributions are welcome! If you encounter any bugs or layout issues, please open an Issue on GitHub.

## 📜 License

This project is licensed under the **Apache License 2.0**.

---

### 💡 Friend's Note

If you're uploading this to GitHub, make sure to include a proper `LICENSE` file (MIT is recommended) and perhaps a `CONTRIBUTING.md` if you really want to encourage others to help out. The README looks professional, so it should be fine.

