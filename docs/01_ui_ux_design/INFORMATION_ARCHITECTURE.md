# NOELW4ANG — Information Architecture

## 1. Architectural Principle: One Studio, Seven Connected Rooms

NOELW4ANG is structured as a **flat, shallow, hub-and-spoke studio** rather than a deep multi-page hierarchy. Every core module is reachable in **1 click/tap** from Home or the persistent navigation, and creations flow seamlessly across modules without forcing users to re-upload or restart.

---

## 2. Module Hierarchy & Relationships

```mermaid
flowchart TD
    HOME["Home (/)"] --> BOOTH["Photobooth (/photobooth)"]
    HOME --> STUDIO["Creative Studio (/studio)"]
    HOME --> FRAMES["Frames Gallery (/frames)"]
    HOME --> POSTCARD["Postcard Studio (/postcards)"]
    HOME --> MEMORIES["Christmas Memories (/memories)"]

    FRAMES -->|"Use Frame"| BOOTH
    FRAMES -->|"Use Frame"| STUDIO

    BOOTH -->|"Customize Strip"| STUDIO
    BOOTH -->|"Make Postcard"| POSTCARD
    BOOTH -->|"Save Locally"| MEMORIES
    BOOTH -->|"Quick Export"| EXPORT["Export & Share (Modal / /export)"]

    STUDIO -->|"Turn into Card"| POSTCARD
    STUDIO -->|"Save Locally"| MEMORIES
    STUDIO -->|"Export Creation"| EXPORT

    POSTCARD -->|"Save Locally"| MEMORIES
    POSTCARD -->|"Export Card"| EXPORT

    MEMORIES -->|"Re-open in Studio"| STUDIO
    MEMORIES -->|"Make Postcard"| POSTCARD
    MEMORIES -->|"Export Saved Item"| EXPORT
```

---

## 3. Preserving Creative Work Across Modules

A core UX requirement is that **users never lose active creative work when moving between modules or switching languages (`en` / `vi`)**:

1. **Active Session Draft State:** When a user captures a strip in **Photobooth** or uploads photos in **Creative Studio**, the working composition lives in an active session draft.
2. **Seamless Handoff:** Clicking *"Customize in Studio"* from Photobooth, *"Make Postcard"* from Creative Studio, or *"Use This Frame"* from Frames Gallery passes the active draft or selected frame context directly into the destination module.
3. **Non-Destructive Navigation Guard:** If a user attempts to leave an unsaved editing session (e.g., navigating away from Photobooth review or Creative Studio with unexported/unsaved changes) via top navigation, a gentle confirmation or automatic draft preservation ensures work is not silently discarded.
4. **In-Place Language Switching:** Toggling `EN | VI` updates labels and copy dynamically without reloading the page or clearing the active canvas/camera session.

---

## 4. Entry Points Summary

- **First-Time Visitor:** Lands on **Home**, sees *"Make Your Christmas Memories."*, chooses a featured template or taps **Start Photobooth**.
- **Frame Browser:** Enters **Frames Gallery**, previews the 6 signature themes, and launches directly into Photobooth or Creative Studio.
- **Returning Memory Keeper:** Opens **Christmas Memories** directly from navigation to view, caption, export, or remix saved local creations.
- **Camera-Blocked Fallback:** Any blocked camera state in Photobooth routes directly into **Creative Studio** or **Postcard Studio** with photo upload ready.
