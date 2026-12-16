const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
const { test } = require('node:test');
const express = require('express');
const auth = require('../routes/auth');
const requireAdmin = require('../middleware/auth');

test('configured admin login and protected routes', async () => {
    const keys = ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'JWT_SECRET'];
    const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
    const app = express();
    app.use(express.json());
    app.use('/api/auth', auth);
    app.get('/protected', requireAdmin, (req, res) => res.json(req.user));
    const server = app.listen(0, '127.0.0.1');
    try {
        await once(server, 'listening');
        const base = 'http://127.0.0.1:' + server.address().port;
        const login = credentials => fetch(base + '/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        for (const key of keys) delete process.env[key];
        const password = randomBytes(24).toString('hex');
        const credentials = { username: 'local-test-admin', password };
        assert.equal((await login(credentials)).status, 503);
        process.env.ADMIN_USERNAME = credentials.username;
        process.env.ADMIN_PASSWORD = password;
        process.env.JWT_SECRET = randomBytes(32).toString('hex');
        assert.equal((await login({ ...credentials, password: 'incorrect' })).status, 401);
        assert.equal((await login({ ...credentials, username: { invalid: true } })).status, 400);
        const response = await login(credentials);
        assert.equal(response.status, 200);
        const { data: { token, user } } = await response.json();
        assert.deepEqual(user, { id: 'catalog-admin', username: credentials.username, role: 'admin' });

        assert.equal((await fetch(base + '/protected')).status, 401);
        const headers = { Authorization: 'Bearer ' + token };
        assert.deepEqual(await (await fetch(base + '/protected', { headers })).json(), user);
        assert.deepEqual(await (await fetch(base + '/api/auth/verify', { headers })).json(), { success: true, valid: true, user });
        process.env.JWT_SECRET = randomBytes(32).toString('hex');
        assert.equal((await fetch(base + '/protected', { headers })).status, 401);
    } finally {
        for (const key of keys) {
            if (saved[key] === undefined) delete process.env[key];
            else process.env[key] = saved[key];
        }
        await new Promise(resolve => server.close(resolve));
    }
});
