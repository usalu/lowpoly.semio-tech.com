/** @module Interface semio:framework/reactor@1.0.0 **/
export function stageCommandPage(cursor: CommandPageCursor, bytes: Uint8Array): Promise<void>;
export function stageColdPairPage(page: ColdDocumentPairPage): void;
export function stageActorContextBudget(budget: ActorContextBudget): void;
export function admitActorContext(): Promise<ActorAdmissionCall>;
export function admitActorInput(wire: Uint8Array | undefined): Promise<ActorInputAdmissionCall>;
export function closeActorContext(): Promise<ActorContextCloseCall>;
export function closeActorOutput(): Promise<ActorContextCloseCall>;
export function poll(): Promise<TurnResult>;
export function channelVersion(): Promise<number>;
export type PluginError = import('./semio-framework-types.js').PluginError;
export type Pack = import('./semio-framework-types.js').Pack;
export type InstanceId = import('./semio-framework-types.js').InstanceId;
export type Effect = import('./semio-framework-effects.js').Effect;
export type Event = import('./semio-framework-events.js').Event;
export type OriginalMediaLoan = import('./semio-framework-events.js').OriginalMediaLoan;
export type NaturalSourceLoan = import('./semio-framework-events.js').NaturalSourceLoan;
export type PickerCustodyIdentity = import('./semio-framework-events.js').PickerCustodyIdentity;
export type UiPatch = import('./semio-framework-ui.js').UiPatch;
export type Lifetime = import('./semio-framework-instance-lifetime.js').Lifetime;
export type Receipt = import('./semio-framework-instance-lifetime.js').Receipt;
export type UiPatchReceipt = import('./semio-framework-instance-lifetime.js').UiPatchReceipt;
export interface RetainedGrant {
  maximumItems: bigint,
  maximumCopyBytes: bigint,
  maximumCapacityBytes: bigint,
  maximumReleaseBytes: bigint,
  maximumDepth: bigint,
}
export interface RetainedProgress {
  copiedItems: bigint,
  copiedBytes: bigint,
  retainedCapacityBytes: bigint,
  releasedBytes: bigint,
}
export interface OriginalActorTurnWork {
  clockBinding: bigint,
  absoluteDeadlineUs: bigint,
  fuel: bigint,
}
export interface RetainedTurnInput {
  operation: bigint,
  generation: bigint,
  epoch: bigint,
  work: OriginalActorTurnWork,
  grant: RetainedGrant,
}
export interface RetainedTurnReceipt {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  remaining: RetainedGrant,
  remainingFuel: bigint,
}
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
export type ActorAuthorityRefusal = 'invalid-value' | 'canceled' | 'ownership-limit' | 'allocation-failed' | 'work-limit' | 'depth-limit' | 'unsupported-owner' | 'invariant-violated';
export interface ActorAdmissionCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  ready: boolean,
  refusal?: ActorAuthorityRefusal,
}
export interface ActorContextBudget {
  input: RetainedTurnInput,
  retainedPolicy: RetainedGrant,
  fuel: bigint,
  deadlineUs: bigint,
  cancelled: boolean,
}
/**
 * # Variants
 * 
 * ## `"borrowed"`
 * 
 * ## `"retained"`
 * 
 * ## `"returned"`
 */
export type ActorInputDisposition = 'borrowed' | 'retained' | 'returned';
export interface ActorInputAdmissionCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  ready: boolean,
  disposition: ActorInputDisposition,
  returnedWire?: Uint8Array,
  refusal?: ActorAuthorityRefusal,
}
export type ActorCallFailure = ActorCallFailureAuthority | ActorCallFailureSemantic;
export interface ActorCallFailureAuthority {
  tag: 'authority',
  val: ActorAuthorityRefusal,
}
export interface ActorCallFailureSemantic {
  tag: 'semantic',
}
/**
 * # Variants
 * 
 * ## `"allocate"`
 * 
 * ## `"deallocate"`
 * 
 * ## `"channel-version"`
 * 
 * ## `"checkpoint"`
 * 
 * ## `"restore"`
 * 
 * ## `"describe"`
 * 
 * ## `"cancel-job"`
 * 
 * ## `"admit-actor-input"`
 * 
 * ## `"publish-actor-failure"`
 * 
 * ## `"read-actor-failure"`
 * 
 * ## `"borrow-actor-failure"`
 * 
 * ## `"acknowledge-actor-failure-chunk"`
 * 
 * ## `"acknowledge-actor-failure"`
 * 
 * ## `"start-job"`
 * 
 * ## `"step-job"`
 * 
 * ## `"read-job-output"`
 * 
 * ## `"acknowledge-job-output"`
 * 
 * ## `"close-jobs"`
 * 
 * ## `"borrow-job-output"`
 * 
 * ## `"acknowledge-job-output-chunk"`
 * 
 * ## `"poll"`
 * 
 * ## `"admit-actor-context"`
 * 
 * ## `"close-actor-context"`
 * 
 * ## `"close-actor-output"`
 * 
 * ## `"pack-schema-hash"`
 * 
 * ## `"genesis"`
 * 
 * ## `"print-mirror"`
 * 
 * ## `"apply-ops"`
 * 
 * ## `"replay-envelopes"`
 * 
 * ## `"sqlite-schema"`
 * 
 * ## `"sqlite-export"`
 * 
 * ## `"sqlite-import"`
 * 
 * ## `"sqlite-take-payload"`
 * 
 * ## `"sqlite-take-file"`
 * 
 * ## `"sqlite-close"`
 * 
 * ## `"sqlite-retirement"`
 */
export type ActorFailureCallKind = 'allocate' | 'deallocate' | 'channel-version' | 'checkpoint' | 'restore' | 'describe' | 'cancel-job' | 'admit-actor-input' | 'publish-actor-failure' | 'read-actor-failure' | 'borrow-actor-failure' | 'acknowledge-actor-failure-chunk' | 'acknowledge-actor-failure' | 'start-job' | 'step-job' | 'read-job-output' | 'acknowledge-job-output' | 'close-jobs' | 'borrow-job-output' | 'acknowledge-job-output-chunk' | 'poll' | 'admit-actor-context' | 'close-actor-context' | 'close-actor-output' | 'pack-schema-hash' | 'genesis' | 'print-mirror' | 'apply-ops' | 'replay-envelopes' | 'sqlite-schema' | 'sqlite-export' | 'sqlite-import' | 'sqlite-take-payload' | 'sqlite-take-file' | 'sqlite-close' | 'sqlite-retirement';
export interface ActorFailureCallReference {
  failedEpoch: bigint,
  callKind: ActorFailureCallKind,
}
export interface ActorFailureOutcome {
  reference: ActorFailureCallReference,
  byteLength: bigint,
}
export interface ActorFailureChunk {
  offset: bigint,
  bytes?: Uint8Array,
  outputClosed: boolean,
}
export interface ActorFailurePublishCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  reference: ActorFailureCallReference,
  outcome?: ActorFailureOutcome,
  refusal?: ActorCallFailure,
}
export interface ActorFailureReadCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  reference: ActorFailureCallReference,
  chunk?: ActorFailureChunk,
  refusal?: ActorCallFailure,
}
export interface ActorFailureAckCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  reference: ActorFailureCallReference,
  acknowledged: boolean,
  refusal?: ActorCallFailure,
}
export interface ActorCallRefusal {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  failure: ActorCallFailure,
}
export interface ActorContextCloseCall {
  input: RetainedTurnInput,
  spent: RetainedProgress,
  workUnitsSpent: bigint,
  complete: boolean,
  blocked: boolean,
  refusal?: ActorAuthorityRefusal,
}
export interface Budget {
  retained: RetainedTurnInput,
  retainedPolicy: RetainedGrant,
  workFuel: bigint,
  fuel: bigint,
  deadlineUs: bigint,
  maxEffects: number,
  maxPatchBytes: number,
  maxFrames: number,
}
export interface JobCheckpoint {
  state: Uint8Array,
  appliedProgress: bigint,
}
export interface CommandPageCursor {
  owner: bigint,
  generation: bigint,
  commandIndex: number,
  commandCount: number,
  instance: InstanceId,
  seq: bigint,
  kind: number,
  pageIndex: number,
  pageCount: number,
  itemCount: number,
  metadata: number,
}
/**
 * # Variants
 * 
 * ## `"begin"`
 * 
 * ## `"page"`
 * 
 * ## `"complete"`
 * 
 * ## `"cancel"`
 * 
 * ## `"custody-page"`
 * 
 * ## `"custody-ack"`
 */
export type OriginalMediaPhase = 'begin' | 'page' | 'complete' | 'cancel' | 'custody-page' | 'custody-ack';
/**
 * # Variants
 * 
 * ## `"retry"`
 * 
 * ## `"pending"`
 * 
 * ## `"accepted"`
 * 
 * ## `"stale"`
 * 
 * ## `"refused"`
 */
export type OriginalMediaResult = 'retry' | 'pending' | 'accepted' | 'stale' | 'refused';
export interface OriginalMediaCommit {
  operation: bigint,
  revision: bigint,
}
export interface OriginalMediaAck {
  loan: OriginalMediaLoan,
  owner: bigint,
  seq: bigint,
  kind: number,
  extent: number,
  phase: OriginalMediaPhase,
  pageIndex?: number,
  commit?: OriginalMediaCommit,
  custody?: PickerCustodyIdentity,
  result: OriginalMediaResult,
}
/**
 * # Variants
 * 
 * ## `"prepare"`
 * 
 * ## `"begin"`
 * 
 * ## `"page"`
 * 
 * ## `"complete"`
 * 
 * ## `"cancel"`
 */
export type NaturalSourcePhase = 'prepare' | 'begin' | 'page' | 'complete' | 'cancel';
/**
 * # Variants
 * 
 * ## `"retry"`
 * 
 * ## `"pending"`
 * 
 * ## `"accepted"`
 * 
 * ## `"stale"`
 * 
 * ## `"refused"`
 */
export type NaturalSourceResult = 'retry' | 'pending' | 'accepted' | 'stale' | 'refused';
export interface NaturalSourceAck {
  loan?: NaturalSourceLoan,
  owner: bigint,
  seq: bigint,
  kind: number,
  extent: number,
  phase: NaturalSourcePhase,
  pageIndex?: number,
  result: NaturalSourceResult,
  notice?: Uint8Array,
}
export interface MountedDownloadChunk {
  offset: string,
  bytes?: Uint8Array,
  outputClosed: boolean,
}
export interface MountedDownloadAck {
  instance: number,
  activationGeneration: bigint,
  operationId: string,
  generation: string,
  offset: string,
  action: string,
  length: number,
  chunk?: MountedDownloadChunk,
  acknowledged: boolean,
  sourceClosed: boolean,
}
export interface WindowSelectionAck {
  instance: number,
  activationGeneration: bigint,
  actionSequence: bigint,
  operation: bigint,
  operationGeneration: bigint,
  pageGeneration: bigint,
  sequence: number,
  attempt: number,
  requestId: bigint,
  phase: string,
  result: number,
}
export interface CommandIngressStatus {
  windowSelectionAck?: WindowSelectionAck,
  mountedDownloadAck?: MountedDownloadAck,
  naturalSourceAck?: NaturalSourceAck,
  originalMediaAck?: OriginalMediaAck,
  kind: number,
  cursor: CommandPageCursor,
  fault: Uint8Array,
}
export interface ColdDocumentPairFrontier {
  documentId: string,
  headEditOrdinal: bigint,
  headEditId: string,
  lastCommitSeq: bigint,
  chainSha256: Uint8Array,
}
export interface ColdDocumentPairHeader {
  lifetime: Lifetime,
  transferGeneration: bigint,
  descriptorSha256: Uint8Array,
  baselineFrontier: ColdDocumentPairFrontier,
  packSha256: Uint8Array,
  sprSha256: Uint8Array,
  aggregateSha256: Uint8Array,
  packLength: bigint,
  sprLength: bigint,
  pageCount: number,
}
export interface ColdDocumentPairPage {
  header: ColdDocumentPairHeader,
  pageIndex: number,
  bytes: Uint8Array,
}
export interface ColdDocumentPairCursor {
  lifetime: Lifetime,
  transferGeneration: bigint,
  pageIndex: number,
  pageCount: number,
}
export interface ColdDocumentPairApplied {
  lifetime: Lifetime,
  transferGeneration: bigint,
  baselineFrontier: ColdDocumentPairFrontier,
  aggregateSha256: Uint8Array,
}
export interface ColdDocumentPairFault {
  cursor: ColdDocumentPairCursor,
  fault: Uint8Array,
}
export type ColdPairIngressStatus = ColdPairIngressStatusIdle | ColdPairIngressStatusPageAccepted | ColdPairIngressStatusBackpressure | ColdPairIngressStatusLoading | ColdPairIngressStatusApplied | ColdPairIngressStatusFault;
export interface ColdPairIngressStatusIdle {
  tag: 'idle',
}
export interface ColdPairIngressStatusPageAccepted {
  tag: 'page-accepted',
  val: ColdDocumentPairCursor,
}
export interface ColdPairIngressStatusBackpressure {
  tag: 'backpressure',
  val: ColdDocumentPairCursor,
}
export interface ColdPairIngressStatusLoading {
  tag: 'loading',
  val: ColdDocumentPairCursor,
}
export interface ColdPairIngressStatusApplied {
  tag: 'applied',
  val: ColdDocumentPairApplied,
}
export interface ColdPairIngressStatusFault {
  tag: 'fault',
  val: ColdDocumentPairFault,
}
export type TurnStatus = TurnStatusIdle | TurnStatusMoreWork | TurnStatusCheckpointReady | TurnStatusFaulted;
export interface TurnStatusIdle {
  tag: 'idle',
}
export interface TurnStatusMoreWork {
  tag: 'more-work',
}
export interface TurnStatusCheckpointReady {
  tag: 'checkpoint-ready',
  val: JobCheckpoint,
}
export interface TurnStatusFaulted {
  tag: 'faulted',
  val: Uint8Array,
}
export interface PresenceUpdate {
  update: Pack,
}
export interface TurnResult {
  retainedReceipt: RetainedTurnReceipt,
  uiPatches: Array<UiPatch>,
  effects: Array<Effect>,
  presence: Array<PresenceUpdate>,
  nextWake?: bigint,
  status: TurnStatus,
  fuelUsed: bigint,
  commandIngress: CommandIngressStatus,
  coldPairIngress: ColdPairIngressStatus,
  lifecycleReceipt?: Receipt,
  uiPatchReceipt?: UiPatchReceipt,
}
