/** @module Interface semio:framework/jobs@1.0.0 **/
export function stageJobBudget(budget: JobBudget): void;
export function startJob(job: bigint): Promise<JobStartCall>;
export function stepJob(job: bigint): Promise<JobStepCall>;
export function readJobOutput(job: bigint): Promise<JobOutputCall>;
export function acknowledgeJobOutput(job: bigint): Promise<JobOutputAckCall>;
export function cancelJob(job: bigint): Promise<JobCancelCall>;
export function closeJobs(): Promise<JobCancelCall>;
export function publishActorFailure(reference: ActorFailureCallReference): Promise<ActorFailurePublishCall>;
export function readActorFailure(reference: ActorFailureCallReference): Promise<ActorFailureReadCall>;
export function acknowledgeActorFailure(reference: ActorFailureCallReference): Promise<ActorFailureAckCall>;
export function takeSegmentedDownloadChunk(instanceId: number, operationId: bigint): Promise<Uint8Array | undefined>;
export function retireSegmentedDownload(instanceId: number, operationId: bigint): Promise<void>;
export type PluginError = import('./semio-framework-types.js').PluginError;
export type RetainedTurnInput = import('./semio-framework-reactor.js').RetainedTurnInput;
export type RetainedGrant = import('./semio-framework-reactor.js').RetainedGrant;
export type RetainedProgress = import('./semio-framework-reactor.js').RetainedProgress;
export type ActorCallFailure = import('./semio-framework-reactor.js').ActorCallFailure;
export type ActorFailureCallReference = import('./semio-framework-reactor.js').ActorFailureCallReference;
export type ActorFailurePublishCall = import('./semio-framework-reactor.js').ActorFailurePublishCall;
export type ActorFailureReadCall = import('./semio-framework-reactor.js').ActorFailureReadCall;
export type ActorFailureAckCall = import('./semio-framework-reactor.js').ActorFailureAckCall;
export interface JobBudget {
  input: RetainedTurnInput,
  retainedPolicy: RetainedGrant,
  fuel: bigint,
  deadlineUs: bigint,
  cancelled: boolean,
}
export interface JobSource {
  job: bigint,
  kind: string,
  input?: Uint8Array,
  checkpoint?: Uint8Array,
}
/**
 * # Variants
 * 
 * ## `"running"`
 * 
 * ## `"done"`
 * 
 * ## `"failed"`
 */
export type JobOutputState = 'running' | 'done' | 'failed';
export interface JobOutcome {
  job: bigint,
  operation: bigint,
  generation: bigint,
  state: JobOutputState,
  byteLength: bigint,
}
export interface JobOutputChunk {
  offset: bigint,
  bytes?: Uint8Array,
  outputClosed: boolean,
}
export interface JobOutputCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  chunk?: JobOutputChunk,
  sourceClosed: boolean,
  refusal?: ActorCallFailure,
}
export interface JobOutputAckCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  acknowledged: boolean,
  sourceClosed: boolean,
  refusal?: ActorCallFailure,
}
export interface JobStartCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  admitted: boolean,
  refusal?: ActorCallFailure,
}
export interface JobStepCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  outcome?: JobOutcome,
  sourceClosed: boolean,
  refusal?: ActorCallFailure,
}
export interface JobCancelCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  admitted: boolean,
  refusal?: ActorCallFailure,
}
