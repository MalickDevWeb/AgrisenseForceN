// Temporary shim to satisfy the TypeScript server when @tensorflow/tfjs types
// are not being picked up by the editor environment. The real package ships
// its own types; if you see this error, try restarting the TypeScript server
// (Command Palette → "TypeScript: Restart TS Server") or reinstalling deps.

declare module '@tensorflow/tfjs' {
  // Minimal subset used in the app — augment if you need more.
  export function tidy<T>(fn: () => T): T;
  export function ready(): Promise<void>;
  export function setBackend(backend: string): Promise<void> | void;
  export const util: any;
  export type Tensor = any;
  export default any;
}

declare module '@tensorflow-models/mobilenet' {
  export type MobileNet = any;
  export function load(opts?: { version?: number; alpha?: number }): Promise<MobileNet>;
  export default { load };
}
