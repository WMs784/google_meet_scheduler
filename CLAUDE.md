# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome extension called "Google Meet Scheduler" that extracts today's Google Meet events from Google Calendar and displays them in a popup. The extension operates across three main components:

- **Content Script**: Runs on Google Calendar pages, automatically clicks on today's events to extract Google Meet URLs
- **Background Service Worker**: Acts as a message broker between content script and popup
- **Popup**: Displays the collected events with clickable Meet links

## Build System

- **Build**: `npm run build` - Uses esbuild to bundle TypeScript files
- **Watch Mode**: `npm run watch` - Builds with file watching enabled
- **Build Tool**: esbuild with configuration in `esbuild.config.mjs`
- **Entry Points**: `src/content-script.ts`, `src/background.ts`, `src/popup.ts`
- **Output**: All JavaScript files are bundled into `dist/` directory

Note: The current esbuild config has a bug where all entry points output to the same file (`dist/content-script.js`). This should be fixed to properly output separate files.

## Architecture

### Content Script (`src/content-script.ts`)
- Automatically detects calendar events with `data-eventid` attributes
- Simulates clicks on events to open detail dialogs
- Extracts Google Meet URLs using regex pattern matching
- Sends collected events to background script via `chrome.runtime.sendMessage`
- Includes Japanese language support and comments

### Background Script (`src/background.ts`)
- Maintains in-memory storage of today's events
- Handles two message types:
  - `SET_EVENTS`: Stores events from content script
  - `GET_EVENTS`: Retrieves events for popup
- Acts as communication bridge between content script and popup

### Popup (`src/popup.ts` + `src/popup.html`)
- Requests events from background script on load
- Renders events with titles and clickable Meet links
- Styled with inline CSS for 300px width popup
- Displays "本日の予定はありません" when no events found

## Key Patterns

### Event Detection
- Events are identified by `[role="button"]` elements with `data-eventid` attributes
- Uses DOM mutation observers to wait for dialog appearance
- Implements proper cleanup with observer disconnection

### Meet URL Extraction
- Uses strict regex: `/^https:\/\/meet\.google\.com\/[a-zA-Z0-9-]+$/`
- Searches all anchor elements within event dialogs
- Returns first matching URL or null

### Error Handling
- Implements timeouts for dialog waiting (2000ms default)
- Gracefully handles missing elements with optional chaining
- Uses sleep delays to prevent overwhelming the UI

### Chrome Extension Communication
- Follows standard message passing pattern
- Uses `sendResponse` callback for synchronous-style communication
- Proper event listener cleanup and response handling

## Development Notes

- TypeScript is configured with strict mode and ES2020 target
- No external runtime dependencies beyond Chrome extension APIs
- All styling is inline in popup.html
- Content script includes both English and Japanese language support for dialog elements