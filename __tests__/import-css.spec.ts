/*!
 * SPDX-License-Identifier: CC0-1.0
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 */

import { resolve } from 'node:path'
import { build } from 'vite'
import { expect, test } from 'vitest'
import { ImportCSSPlugin } from '../lib/plugins/ImportCSS.ts'

test.each(['es', 'cjs'] as const)('emits portable stylesheet imports in %s libraries', async (format) => {
	const bundle = await build({
		configFile: false,
		logLevel: 'silent',
		plugins: [ImportCSSPlugin()],
		build: {
			write: false,
			cssCodeSplit: true,
			lib: {
				entry: resolve(import.meta.dirname, '../__fixtures__/css-entry-points/first.js'),
				formats: [format],
				fileName: () => 'chunks/entry.js',
			},
			rollupOptions: { output: { assetFileNames: 'assets/style.css' } },
		},
	})
	const output = Array.isArray(bundle) ? bundle[0] : bundle
	if (!('output' in output)) {
		throw new Error('Expected library build output')
	}
	const outputs = output.output
	const chunk = outputs.find((file) => file.type === 'chunk')!
	expect(outputs.some((file) => file.fileName === 'assets/style.css')).toBe(true)
	expect(chunk.code).toContain(format === 'es' ? "import '../assets/style.css'" : "require('../assets/style.css')")
})
