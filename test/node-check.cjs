const assert = require('node:assert/strict');
const test = require('node:test');

const { EmailVerifier } = require('../dist/nodes/EmailVerifier/EmailVerifier.node.js');
const { EmailVerifierApi } = require('../dist/credentials/EmailVerifierApi.credentials.js');
const codex = require('../dist/nodes/EmailVerifier/EmailVerifier.node.json');
const packageJson = require('../package.json');

test('codex identifies the packaged node with its fully qualified name', () => {
	assert.equal(codex.node, `${packageJson.name}.${new EmailVerifier().description.name}`);
});

function property(description, name, resource) {
	return description.properties.find(
		(candidate) =>
			candidate.name === name &&
			(!resource || candidate.displayOptions?.show?.resource?.includes(resource)),
	);
}

test('uses the production API and project API-key credential', () => {
	const node = new EmailVerifier().description;
	const credential = new EmailVerifierApi();

	assert.equal(node.requestDefaults.baseURL, 'https://emailverifier.dev');
	assert.deepEqual(node.credentials, [{ name: 'emailVerifierApi', required: true }]);
	assert.equal(credential.authenticate.properties.headers['X-API-Key'], '={{$credentials.apiKey}}');
	assert.equal(credential.test.request.url, '/api/v1/usage');
});

test('exposes the public REST resources and operations', () => {
	const description = new EmailVerifier().description;
	const resources = property(description, 'resource').options.map((option) => option.value);
	const emailOperations = property(description, 'operation', 'email').options;

	assert.deepEqual(resources, ['email', 'domain', 'usage']);
	assert.deepEqual(
		emailOperations.map((option) => option.value),
		['verify', 'enrich'],
	);
	assert.equal(emailOperations[0].routing.request.url, '/api/v1/verify');
	assert.equal(emailOperations[1].routing.request.method, 'POST');
	assert.equal(emailOperations[1].routing.request.url, '/api/v1/enrich');
	assert.match(emailOperations[1].description, /20 credits per match/i);
	assert.match(emailOperations[1].description, /none on a miss/i);
	assert.equal(
		property(description, 'operation', 'domain').options[0].routing.request.url,
		'=/api/v1/domains/{{encodeURIComponent($parameter.domain)}}',
	);
	assert.equal(property(description, 'operation', 'usage').options[0].routing.request.url, '/api/v1/usage');
});

test('sends the email as the verification and enrichment request body', () => {
	const description = new EmailVerifier().description;
	const emailFields = description.properties.filter(
		(candidate) =>
			candidate.name === 'email' && candidate.displayOptions?.show?.resource?.includes('email'),
	);

	assert.equal(emailFields.length, 2);
	for (const email of emailFields) {
		assert.equal(email.required, true);
		assert.deepEqual(email.routing.send, { type: 'body', property: 'email' });
	}

	assert.deepEqual(emailFields[0].displayOptions.show.operation, ['verify']);
	assert.deepEqual(emailFields[1].displayOptions.show.operation, ['enrich']);
});
