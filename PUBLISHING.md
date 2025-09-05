# How to Publish to NPM

## Prerequisites

1. **Create an NPM account** (if you don't have one):
   ```bash
   npm adduser
   ```
   Or sign up at https://www.npmjs.com/signup

2. **Login to NPM**:
   ```bash
   npm login
   ```

## Step-by-Step Publishing Guide

### 1. Update Package Information

Edit `package.json` and replace:
- `"author": "Your Name <your.email@example.com>"` with your actual name and email
- Update repository URLs with your GitHub repo (if you have one)

### 2. Check Package Name Availability

```bash
npm view whisper-nodejs-wrapper
```

If the name is taken, choose a different name in `package.json`. Some alternatives:
- `openai-whisper-node`
- `whisper-transcribe-node`
- `@yourusername/whisper-nodejs`

### 3. Build the Package

```bash
npm run build
```

### 4. Test Locally (Optional)

Test your package locally before publishing:

```bash
# In the whisper-nodejs directory
npm link

# In another project
npm link whisper-nodejs-wrapper
```

### 5. Dry Run (See What Will Be Published)

```bash
npm pack --dry-run
```

This shows you exactly what files will be included in your package.

### 6. Publish to NPM

#### First Time Publishing:
```bash
npm publish
```

#### If Using Scoped Package (@username/package):
```bash
npm publish --access public
```

### 7. Verify Publication

Check your package on NPM:
```
https://www.npmjs.com/package/whisper-nodejs-wrapper
```

## Version Management

### Updating Your Package

1. **Make changes to your code**

2. **Update version** using semantic versioning:
   ```bash
   # Patch release (bug fixes): 1.0.0 -> 1.0.1
   npm version patch
   
   # Minor release (new features): 1.0.0 -> 1.1.0
   npm version minor
   
   # Major release (breaking changes): 1.0.0 -> 2.0.0
   npm version major
   ```

3. **Publish the update**:
   ```bash
   npm publish
   ```

## Quick Publishing Commands

```bash
# Complete publishing workflow
npm run build          # Build TypeScript
npm test              # Run tests (if any)
npm version patch     # Bump version
npm publish           # Publish to NPM
```

## Publishing Checklist

- [ ] Update author information in package.json
- [ ] Choose unique package name
- [ ] Update README with installation instructions
- [ ] Add LICENSE file (already done)
- [ ] Test the package locally
- [ ] Run `npm pack --dry-run` to check included files
- [ ] Login to npm (`npm login`)
- [ ] Publish (`npm publish`)

## After Publishing

Update your main project to use the published package:

```bash
# In your main project
npm uninstall ./whisper-nodejs  # Remove local version
npm install whisper-nodejs-wrapper  # Install from NPM
```

Then update imports:
```javascript
// Before (local)
import { whisper } from './whisper-nodejs/dist';

// After (from NPM)
import { whisper } from 'whisper-nodejs-wrapper';
```

## Troubleshooting

### Error: "You must sign up for private packages"
- Add `"publishConfig": { "access": "public" }` to package.json
- Or use `npm publish --access public`

### Error: "Package name too similar to existing packages"
- Choose a more unique name
- Consider using scoped packages: `@yourusername/whisper`

### Error: "You do not have permission"
- Make sure you're logged in: `npm whoami`
- Check if the package name is already taken
- Try a different package name

## Security Notes

- Never commit `.npmrc` with auth tokens
- Use 2FA on your NPM account
- Regularly update dependencies
- Review code before publishing