import { createUser } from '../src/server/auth.ts';
import { initializeCatalog } from '../src/server/repository.ts';
import { closeDatabase, db, previewMode } from '../src/server/db.ts';
if (previewMode() || process.env.NODE_ENV === 'production')
    throw new Error('Demo accounts may only be created in local development.');
const password = process.env.DEMO_ADMIN_PASSWORD;
if (!password || password.length < 12)
    throw new Error('Set DEMO_ADMIN_PASSWORD to at least 12 characters; it is never printed.');
initializeCatalog();
for (const [email, name, role] of [['editor@every-inch.local', 'Local editor', 'admin'], ['alice@every-inch.local', 'Local Alice', 'user'], ['bob@every-inch.local', 'Local Bob', 'user']] as const) {
    if (!db().prepare('SELECT id FROM users WHERE email=?').get(email)) {
        createUser(email, password, name, role);
        console.log(JSON.stringify({ created: email, role }));
    }
}
closeDatabase();
