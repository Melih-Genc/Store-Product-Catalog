const { createHash, timingSafeEqual } = require('node:crypto');

function getAdminConfig(env = process.env) {
    const username = env.ADMIN_USERNAME?.trim();
    const password = env.ADMIN_PASSWORD;
    const secret = env.JWT_SECRET;

    if (!username || !password || password.length < 16 || !secret || Buffer.byteLength(secret) < 32 || password === secret) {
        return null;
    }
    if (!password.trim() || !secret.trim()) return null;

    return { username, password, secret };
}

function equalString(left, right) {
    const digest = value => createHash('sha256').update(value).digest();
    return timingSafeEqual(digest(left), digest(right));
}

function matchesCredentials(config, username, password) {
    const sameUsername = equalString(username, config.username);
    const samePassword = equalString(password, config.password);
    return sameUsername && samePassword;
}

const tokenOptions = {
    issuer: 'store-product-catalog',
    audience: 'catalog-admin',
};

module.exports = { getAdminConfig, matchesCredentials, tokenOptions };
