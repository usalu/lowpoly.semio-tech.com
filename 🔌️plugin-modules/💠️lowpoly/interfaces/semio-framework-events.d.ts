/** @module Interface semio:framework/events@1.0.0 **/
export type InstanceId = import('./semio-framework-types.js').InstanceId;
export interface NaturalSourceDeclaration {
  formatKind: string,
  extension: string,
  mediaType: string,
  binary: boolean,
}
export interface NaturalSourceLoan {
  operationId: string,
  generation: string,
  instanceId: InstanceId,
  declaration: NaturalSourceDeclaration,
  extent: number,
}
export interface OriginalMediaLoan {
  operationId: string,
  generation: string,
  instanceId: InstanceId,
  documentId: string,
  baseRevision: string,
}
export interface PickerCustodyIdentity {
  activationGeneration: bigint,
  actionSequence: bigint,
}
export interface NaturalSourceLaunch {
  declaration: NaturalSourceDeclaration,
  extent: number,
}
export type ActorInstanceOpenPurpose = ActorInstanceOpenPurposeOrdinary | ActorInstanceOpenPurposeNaturalSource;
export interface ActorInstanceOpenPurposeOrdinary {
  tag: 'ordinary',
}
export interface ActorInstanceOpenPurposeNaturalSource {
  tag: 'natural-source',
  val: NaturalSourceLaunch,
}
export type Pack = import('./semio-framework-types.js').Pack;
export type CapabilityGrant = import('./semio-framework-capabilities.js').CapabilityGrant;
export interface InstanceOpenEvent {
  instance: InstanceId,
  purpose: ActorInstanceOpenPurpose,
  activationGeneration: bigint,
  requestSequence: bigint,
  appId: string,
  actor: string,
  config: Pack,
  assets: Array<[string, Pack]>,
  capabilities: Array<CapabilityGrant>,
  quotas: Pack,
}
export type CloseRequest = import('./semio-framework-instance-lifetime.js').CloseRequest;
export type Receipt = import('./semio-framework-instance-lifetime.js').Receipt;
export type ActivationEvent = ActivationEventOnCommand | ActivationEventOnViewVisible | ActivationEventOnFileType | ActivationEventOnArtifactKind | ActivationEventOnExtensionRequest | ActivationEventOnStartupFinished;
export interface ActivationEventOnCommand {
  tag: 'on-command',
  val: string,
}
export interface ActivationEventOnViewVisible {
  tag: 'on-view-visible',
  val: string,
}
export interface ActivationEventOnFileType {
  tag: 'on-file-type',
  val: string,
}
export interface ActivationEventOnArtifactKind {
  tag: 'on-artifact-kind',
  val: string,
}
export interface ActivationEventOnExtensionRequest {
  tag: 'on-extension-request',
  val: string,
}
export interface ActivationEventOnStartupFinished {
  tag: 'on-startup-finished',
}
export interface ActivateEvent {
  instance: InstanceId,
  reason: ActivationEvent,
}
export interface SuspendRequestEvent {
  instance: InstanceId,
}
export type CapabilityChange = import('./semio-framework-capabilities.js').CapabilityChange;
export interface CapabilityChangedEvent {
  instance: InstanceId,
  change: CapabilityChange,
}
export interface QuotaChangedEvent {
  instance: InstanceId,
  quotas: Pack,
}
export interface MountedUiActionOrigin {
  activationGeneration: bigint,
  actionSequence: bigint,
}
export interface UiIntentEvent {
  instance: InstanceId,
  intent: Pack,
  origin?: MountedUiActionOrigin,
}
export type SurfaceRef = import('./semio-framework-ui.js').SurfaceRef;
export interface SurfaceVisibleEvent {
  surface: SurfaceRef,
  bodyKey: string,
  viewState: Uint8Array,
}
export interface StagedFormRequestedEvent {
  instance: InstanceId,
  surface: string,
  bodyKey: string,
  request: Pack,
}
export interface SurfaceHiddenEvent {
  surface: SurfaceRef,
}
export interface SurfaceResizedEvent {
  surface: SurfaceRef,
  width: number,
  height: number,
}
export type UiPatchReceipt = import('./semio-framework-instance-lifetime.js').UiPatchReceipt;
export type Revision = import('./semio-framework-types.js').Revision;
export interface PatchAckEvent {
  receipt: UiPatchReceipt,
  surface: SurfaceRef,
  revision: Revision,
}
export interface PatchRejectedEvent {
  receipt: UiPatchReceipt,
  surface: SurfaceRef,
  revision: Revision,
  reason: string,
}
export type RequestId = import('./semio-framework-types.js').RequestId;
export type CompletionResult = CompletionResultOk | CompletionResultFault;
export interface CompletionResultOk {
  tag: 'ok',
  val: Pack,
}
export interface CompletionResultFault {
  tag: 'fault',
  val: Pack,
}
export interface CompletedEvent {
  req: RequestId,
  outcome: CompletionResult,
}
export interface HttpChunkParams {
  bytes: Pack,
  done: boolean,
}
export interface HttpChunkEvent {
  req: RequestId,
  params: HttpChunkParams,
}
export interface JobProgressEvent {
  job: bigint,
  progress: Pack,
}
export interface JobCompletedEvent {
  job: bigint,
  outcome: CompletionResult,
}
export interface RunJobEvent {
  job: bigint,
  kind: string,
  input: Uint8Array,
}
export type MessageEndpoint = import('./semio-framework-types.js').MessageEndpoint;
export interface MessageEvent {
  source: MessageEndpoint,
  payload: Pack,
}
export interface TimerEvent {
  id: bigint,
}
export interface RequestParams {
  origin: MessageEndpoint,
  capability: string,
  payload: Pack,
}
export interface RequestEvent {
  req: RequestId,
  params: RequestParams,
}
export interface OriginalMediaBegin {
  name: string,
  mediaType: string,
}
export type OriginalMediaControl = OriginalMediaControlBegin | OriginalMediaControlComplete | OriginalMediaControlCancel | OriginalMediaControlCustodyPage | OriginalMediaControlCustodyAck;
export interface OriginalMediaControlBegin {
  tag: 'begin',
  val: OriginalMediaBegin,
}
export interface OriginalMediaControlComplete {
  tag: 'complete',
}
export interface OriginalMediaControlCancel {
  tag: 'cancel',
}
export interface OriginalMediaControlCustodyPage {
  tag: 'custody-page',
}
export interface OriginalMediaControlCustodyAck {
  tag: 'custody-ack',
  val: PickerCustodyIdentity,
}
export interface OriginalMediaControlEvent {
  loan: OriginalMediaLoan,
  owner: bigint,
  seq: bigint,
  kind: number,
  extent: number,
  control: OriginalMediaControl,
}
export interface NaturalSourceAction {
  id: string,
  args: Uint8Array,
}
export interface NaturalSourcePrepare {
  instanceId: InstanceId,
  seq: bigint,
  declaration: NaturalSourceDeclaration,
  extent: number,
  action?: NaturalSourceAction,
}
/**
 * # Variants
 * 
 * ## `"begin"`
 * 
 * ## `"complete"`
 * 
 * ## `"cancel"`
 */
export type NaturalSourceControl = 'begin' | 'complete' | 'cancel';
export interface NaturalSourceControlEvent {
  loan: NaturalSourceLoan,
  owner: bigint,
  seq: bigint,
  kind: number,
  extent: number,
  control: NaturalSourceControl,
}
export interface FolderArchiveLoadEvent {
  instance: number,
  request: Pack,
}
export interface MountedDownloadControlEvent {
  instance: number,
  activationGeneration: bigint,
  operationId: string,
  generation: string,
  offset: string,
  action: string,
  length: number,
}
export interface WindowSelectionControlEvent {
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
}
export type Event = EventInstanceOpen | EventInstanceClose | EventInstanceLifecycleAck | EventActivate | EventSuspendRequest | EventCapabilityChanged | EventQuotaChanged | EventUiIntent | EventSurfaceVisible | EventStagedFormRequested | EventSurfaceHidden | EventSurfaceResized | EventPatchAck | EventPatchRejected | EventCompleted | EventDocumentOriginalCompleted | EventHttpChunk | EventJobProgress | EventJobCompleted | EventRunJob | EventMessage | EventTimer | EventWake | EventRequest | EventOriginalMediaControl | EventNaturalSourcePrepare | EventNaturalSourceControl | EventFolderArchiveLoad | EventMountedDownloadControl | EventWindowSelectionControl;
export interface EventInstanceOpen {
  tag: 'instance-open',
  val: InstanceOpenEvent,
}
export interface EventInstanceClose {
  tag: 'instance-close',
  val: CloseRequest,
}
export interface EventInstanceLifecycleAck {
  tag: 'instance-lifecycle-ack',
  val: Receipt,
}
export interface EventActivate {
  tag: 'activate',
  val: ActivateEvent,
}
export interface EventSuspendRequest {
  tag: 'suspend-request',
  val: SuspendRequestEvent,
}
export interface EventCapabilityChanged {
  tag: 'capability-changed',
  val: CapabilityChangedEvent,
}
export interface EventQuotaChanged {
  tag: 'quota-changed',
  val: QuotaChangedEvent,
}
export interface EventUiIntent {
  tag: 'ui-intent',
  val: UiIntentEvent,
}
export interface EventSurfaceVisible {
  tag: 'surface-visible',
  val: SurfaceVisibleEvent,
}
export interface EventStagedFormRequested {
  tag: 'staged-form-requested',
  val: StagedFormRequestedEvent,
}
export interface EventSurfaceHidden {
  tag: 'surface-hidden',
  val: SurfaceHiddenEvent,
}
export interface EventSurfaceResized {
  tag: 'surface-resized',
  val: SurfaceResizedEvent,
}
export interface EventPatchAck {
  tag: 'patch-ack',
  val: PatchAckEvent,
}
export interface EventPatchRejected {
  tag: 'patch-rejected',
  val: PatchRejectedEvent,
}
export interface EventCompleted {
  tag: 'completed',
  val: CompletedEvent,
}
export interface EventDocumentOriginalCompleted {
  tag: 'document-original-completed',
  val: CompletedEvent,
}
export interface EventHttpChunk {
  tag: 'http-chunk',
  val: HttpChunkEvent,
}
export interface EventJobProgress {
  tag: 'job-progress',
  val: JobProgressEvent,
}
export interface EventJobCompleted {
  tag: 'job-completed',
  val: JobCompletedEvent,
}
export interface EventRunJob {
  tag: 'run-job',
  val: RunJobEvent,
}
export interface EventMessage {
  tag: 'message',
  val: MessageEvent,
}
export interface EventTimer {
  tag: 'timer',
  val: TimerEvent,
}
export interface EventWake {
  tag: 'wake',
}
export interface EventRequest {
  tag: 'request',
  val: RequestEvent,
}
export interface EventOriginalMediaControl {
  tag: 'original-media-control',
  val: OriginalMediaControlEvent,
}
export interface EventNaturalSourcePrepare {
  tag: 'natural-source-prepare',
  val: NaturalSourcePrepare,
}
export interface EventNaturalSourceControl {
  tag: 'natural-source-control',
  val: NaturalSourceControlEvent,
}
export interface EventFolderArchiveLoad {
  tag: 'folder-archive-load',
  val: FolderArchiveLoadEvent,
}
export interface EventMountedDownloadControl {
  tag: 'mounted-download-control',
  val: MountedDownloadControlEvent,
}
export interface EventWindowSelectionControl {
  tag: 'window-selection-control',
  val: WindowSelectionControlEvent,
}
