const users = db.getCollection('users');
const legacyName = 'email_1';
const replacementName = 'users_email_unique_present';
const indexes = db.getCollectionInfos({ name: 'users' }).length ? users.getIndexes() : [];
const legacy = indexes.find(index => index.name === legacyName);

if (legacy && (
    Object.keys(legacy.key).length !== 1 || legacy.key.email !== 1 ||
    legacy.unique !== true || legacy.sparse || legacy.partialFilterExpression ||
    legacy.collation
)) {
    throw new Error('Unexpected users.email_1 definition. Review the index before migrating.');
}

const otherUniqueEmailIndex = indexes.some(index =>
    index.name !== legacyName && index.name !== replacementName &&
    index.unique && Object.keys(index.key).length === 1 && Object.hasOwn(index.key, 'email')
);
if (otherUniqueEmailIndex) {
    throw new Error('Another unique index exists on users.email. Review it before migrating.');
}

// Keep uniqueness enforced while MongoDB builds the replacement.
users.createIndex({ email: 1 }, {
    name: replacementName,
    unique: true,
    partialFilterExpression: { email: { $type: 'string', $gt: '' } }
});

if (legacy) {
    users.dropIndex(legacyName);
}

print('Optional user email index is ready.');
