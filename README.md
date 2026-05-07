# Streamline

A modern productivity platform for task management, team collaboration, and workflow organization.

## Run Locally

**Prerequisites:** Node.js (v18+)

1. Install dependencies:
   ```
   npm install
   ```

2. Copy the example env file and fill in your Firebase credentials:
   ```
   cp .env.example .env.local
   ```
   Open `.env.local` and fill in your Firebase project values. You can find these in your [Firebase Console](https://console.firebase.google.com/) under **Project Settings > Your apps**.

3. Run the app:
   ```
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Firebase Setup

- Make sure your Firebase project has **Firestore** enabled.
- Deploy the Firestore security rules:
  ```
  firebase deploy --only firestore:rules
  ```

## Build for Production

```
npm run build
```
