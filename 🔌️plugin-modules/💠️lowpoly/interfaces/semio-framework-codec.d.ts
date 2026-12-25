/** @module Interface semio:framework/codec@1.0.0 **/
export function sqliteSchema(): Promise<string>;
export function sqliteExport(): Promise<SnapshotFileResult>;
export function sqliteImport(): Promise<SnapshotPayloadResult>;
export function sqliteTakeFile(): Promise<SnapshotFileResult>;
export function sqliteTakePayload(): Promise<SnapshotPayloadResult>;
export function sqliteRetirement(): Promise<SnapshotRetirement>;
export function sqliteClose(): Promise<SnapshotCloseReceipt>;
export function packSchemaHash(): Promise<Uint8Array>;
export function genesis(): Promise<DocumentPair>;
export function printMirror(): Promise<[string, string]>;
export function applyOps(): Promise<DocumentPair>;
export function replayEnvelopes(): Promise<DocumentPair>;
export type PluginError = import('./semio-framework-types.js').PluginError;
export type Pack = import('./semio-framework-types.js').Pack;
export type RetainedCloneGrant = import('./semio-framework-types.js').RetainedCloneGrant;
export type RetainedCloneProgress = import('./semio-framework-types.js').RetainedCloneProgress;
/**
 * # Variants
 * 
 * ## `"binary"`
 * 
 * ## `"text"`
 */
export type SnapshotEncoding = 'binary' | 'text';
/**
 * # Variants
 * 
 * ## `"invalid-value"`
 * 
 * ## `"canceled"`
 * 
 * ## `"ownership-limit"`
 * 
 * ## `"allocation-failed"`
 * 
 * ## `"work-limit"`
 * 
 * ## `"depth-limit"`
 * 
 * ## `"unsupported-owner"`
 * 
 * ## `"invariant-violated"`
 */
export type ValueRefusalKind = 'invalid-value' | 'canceled' | 'ownership-limit' | 'allocation-failed' | 'work-limit' | 'depth-limit' | 'unsupported-owner' | 'invariant-violated';
export interface SnapshotDemands {
  items: bigint,
  copyBytes: bigint,
  capacityBytes: bigint,
  releaseBytes: bigint,
  depth: bigint,
}
export interface SnapshotRetirement {
  ticket: bigint,
  ownedBytes: bigint,
  refusal: number,
  nativePending: boolean,
  outputPending: boolean,
  terminal: boolean,
  demands: SnapshotDemands,
}
export interface SnapshotFile {
  bytes: Uint8Array,
  diagnostics: Pack,
}
export interface SnapshotPayload {
  encoding: SnapshotEncoding,
  bytes: Uint8Array,
  diagnostics: Pack,
}
export interface SnapshotRejection {
  kind: ValueRefusalKind,
  message: string,
  diagnostics: Pack,
}
export type SnapshotFileResult = SnapshotFileResultDone | SnapshotFileResultRejected | SnapshotFileResultPending;
export interface SnapshotFileResultDone {
  tag: 'done',
  val: SnapshotFile,
}
export interface SnapshotFileResultRejected {
  tag: 'rejected',
  val: SnapshotRejection,
}
export interface SnapshotFileResultPending {
  tag: 'pending',
  val: SnapshotRetirement,
}
export type SnapshotPayloadResult = SnapshotPayloadResultDone | SnapshotPayloadResultRejected | SnapshotPayloadResultPending;
export interface SnapshotPayloadResultDone {
  tag: 'done',
  val: SnapshotPayload,
}
export interface SnapshotPayloadResultRejected {
  tag: 'rejected',
  val: SnapshotRejection,
}
export interface SnapshotPayloadResultPending {
  tag: 'pending',
  val: SnapshotRetirement,
}
export interface SnapshotCloseReceipt {
  retirement: SnapshotRetirement,
  progress: RetainedCloneProgress,
  refusal: number,
}
export interface DocumentPair {
  pack: Uint8Array,
  spr: Uint8Array,
}
