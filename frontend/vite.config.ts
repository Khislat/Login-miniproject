import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { randomFillSync } from "crypto";

// Polyfill crypto.getRandomValues for Node environments where it is missing.
if (typeof globalThis.crypto === "undefined") {
	(globalThis as any).crypto = {};
}

if (typeof globalThis.crypto.getRandomValues !== "function") {
	(globalThis.crypto as Crypto).getRandomValues = <T extends ArrayBufferView>(
		array: T
	): T => {
		const bytes = new Uint8Array(
			array.buffer,
			array.byteOffset,
			array.byteLength
		);
		const randomBytes = randomFillSync(Buffer.alloc(bytes.length));
		bytes.set(randomBytes);
		return array;
	};
}

export default defineConfig({
	plugins: [react()],
	server: {
		port: 5173,
	},
});
