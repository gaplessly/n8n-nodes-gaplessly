// Run from integrations/n8n-node: node --test test/trigger-delete.test.cjs
//
// Deactivating the trigger after its endpoint is already gone on Gaplessly (a
// rotated API key, or the endpoint removed on the Developer page) must forget
// the stored id, or checkExists stays true and the next activation never
// re-subscribes (review 2026-12-08, R21). Runs the real node and the real
// NodeApiError, transpiled in memory, so nothing lands in dist.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const ts = require('typescript');
const { NodeApiError } = require('n8n-workflow');

require.extensions['.ts'] = (module, filename) => {
	const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
		compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
	});
	module._compile(outputText, filename);
};
const { GaplesslyTrigger } = require('../nodes/GaplesslyTrigger/GaplesslyTrigger.node.ts');

const node = { id: '1', name: 'Gaplessly Trigger', type: 'n8n-nodes-gaplessly.gaplesslyTrigger', typeVersion: 1, position: [0, 0], parameters: {} };

// What n8n's httpRequestWithAuthentication throws for a refused request: its
// own NodeApiError around the HTTP failure, as GenericFunctions.ts expects.
function hook(status, body) {
	const data = { webhookId: 'wh_1', secret: 's', seen: {} };
	const ctx = {
		getNode: () => node,
		getWorkflowStaticData: () => data,
		helpers: {
			httpRequestWithAuthentication: async () => {
				const failure = Object.assign(new Error(`Request failed with status code ${status}`), { response: { status, data: body } });
				throw new NodeApiError(node, failure);
			},
		},
	};
	return { ctx, data };
}

const remove = (ctx) => new GaplesslyTrigger().webhookMethods.default.delete.call(ctx);

test('a 404 on unsubscribe forgets the endpoint, so the next activation subscribes again', async () => {
	const { ctx, data } = hook(404, { error: 'Webhook not found' });
	assert.strictEqual(await remove(ctx), true);
	assert.strictEqual(data.webhookId, undefined);
	assert.strictEqual(data.secret, undefined);
});

test('any other failure keeps the endpoint for the next try', async () => {
	const { ctx, data } = hook(500, { error: 'Something went wrong' });
	assert.strictEqual(await remove(ctx), false);
	assert.strictEqual(data.webhookId, 'wh_1');
});
