# Test Your API

## 1. Restart Dev Server
```bash
npm run dev
```

## 2. Test in Browser Console
Open http://localhost:5173 and paste this in browser console:

```javascript
fetch('/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    instructions: 'Create a simple hello world page with a blue button',
    framework: 'vanilla'
  })
})
.then(r => r.json())
.then(d => console.log('SUCCESS:', d))
.catch(e => console.error('ERROR:', e));
```

## 3. Expected Response
```json
{
  "files": {
    "index.html": "<!DOCTYPE html>...",
    "styles.css": "...",
    "script.js": "..."
  }
}
```

## Common Issues

### Issue: 400 Bad Request
- Check backend console for actual error
- Verify GEMINI_API_KEY in .dev.vars

### Issue: "AI returned invalid JSON"
- Backend will log first 500 chars of response
- Check backend console logs

### Issue: API Key Error
- Revoke old key: https://aistudio.google.com/app/apikey
- Generate new key
- Update .dev.vars file
