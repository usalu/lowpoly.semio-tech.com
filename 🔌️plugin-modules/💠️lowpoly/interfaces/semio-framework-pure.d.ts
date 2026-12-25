/** @module Interface semio:framework/pure@1.0.0 **/
export function log(level: string, message: string): void;
export function nowMs(): bigint;
export function operationClockUs(clockBinding: bigint): bigint | undefined;
export function actorExecutionClockUs(clockBinding: bigint): bigint | undefined;
export function reportFault(fault: Uint8Array): void;
export function operationBegin(): Promise<bigint>;
export function operationProgress(completed: bigint, total: bigint, owned: bigint): Promise<number>;
export function operationAllocation(bytes: bigint, owned: bigint, next: bigint, maximum: bigint): Promise<number>;
export function operationReserveReturn(kind: OperationReturnAllocation, count: bigint): Promise<number>;
export function operationFinish(owned: bigint): Promise<number>;
/**
 * # Variants
 * 
 * ## `"bytes"`
 * 
 * ## `"string-bytes"`
 * 
 * ## `"u64-list"`
 * 
 * ## `"ui-patch-list"`
 * 
 * ## `"patch-op-list"`
 * 
 * ## `"effect-list"`
 * 
 * ## `"presence-update-list"`
 * 
 * ## `"string-pair-list"`
 */
export type OperationReturnAllocation = 'bytes' | 'string-bytes' | 'u64-list' | 'ui-patch-list' | 'patch-op-list' | 'effect-list' | 'presence-update-list' | 'string-pair-list';
