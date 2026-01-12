# Environment Variables Setup

## Frontend Environment Variables

For Vite, environment variables must be prefixed with `VITE_` to be exposed to the client-side code.

### Create .env file in root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Important Notes:

1. **Vite uses `import.meta.env`** instead of `process.env`
2. **Variable prefix must be `VITE_`** (not `REACT_APP_`)
3. After creating/changing `.env`, restart the dev server

### Usage in Code:

```javascript
// Correct (Vite)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Wrong (Create React App - don't use)
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
```

## Quick Fix:

1. Create `.env` file in the root directory (same level as `package.json`)
2. Add: `VITE_API_URL=http://localhost:5000/api`
3. Restart the frontend dev server: `npm run dev`

The `.env` file is already in `.gitignore` so it won't be committed to git.
