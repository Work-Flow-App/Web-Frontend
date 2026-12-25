import type {
  DashboardPreferencesResponse,
  DashboardPreferencesUpdateRequest,
  QuickActionPreference,
  WidgetPreference,
} from '../../services/api';

/** The small boxes on the first screen, then the cards someone can add below it. */
export type BoxId = 'team' | 'jobs' | 'flow' | 'map' | 'invoiced' | 'quotes' | 'days' | 'happened' | 'tools' | 'forms' | 'certificates' | 'off';
export type CardId =
  | 'money_invoiced' | 'money_quotes' | 'money_year' | 'money_week' | 'money_month' | 'money_road'
  | 'chart_days' | 'chart_jobs' | 'chart_flow' | 'chart_news'
  | 'work_customers' | 'work_kinds' | 'work_areas' | 'work_average';
export type WidgetId = `box_${BoxId}` | CardId;
export interface WidgetConfig {
  id: WidgetId;
  label: string;
  visible: boolean;
  order: number;
}

const BOXES: [BoxId, string][] = [
  ['team', 'Team today'], ['jobs', 'Jobs'], ['flow', 'Workflow'], ['map', 'Map'], ['invoiced', 'Invoiced'], ['quotes', 'Quotes'],
  ['days', 'Busy days'], ['happened', 'Updates'], ['tools', 'Equipment'], ['forms', 'Forms'], ['certificates', 'Certificates'], ['off', 'Time off'],
];
const CARDS: [CardId, string][] = [
  ['money_road', 'From new job to money'], ['money_invoiced', 'Money invoiced'], ['money_quotes', 'All your quotes'], ['money_year', 'Money through the year'],
  ['money_week', 'The next 7 days'], ['money_month', 'How this month is going'],
  ['chart_flow', 'Your workflow'], ['chart_days', 'Your busiest days'], ['chart_jobs', 'Jobs coming in'], ['chart_news', 'Company news'],
  ['work_customers', 'Best customers'], ['work_kinds', 'Best kind of work'], ['work_areas', 'Where your work is'], ['work_average', 'Average job value'],
];

/** The box a saved widget stands for */
export const boxOf = (id: WidgetId) => id.replace('box_', '') as BoxId;
export const DARK_CARDS: CardId[] = ['money_quotes'];
/** These need the whole width of the page */
export const FULL_CARDS: CardId[] = ['money_road', 'chart_flow'];

/** Every box shows until someone hides it. A card stays off the page until someone adds it. */
export const DEFAULT_WIDGETS: WidgetConfig[] = [
  ...BOXES.map(([id, label], order): WidgetConfig => ({ id: `box_${id}`, label, visible: true, order })),
  ...CARDS.map(([id, label], i): WidgetConfig => ({ id, label, visible: false, order: BOXES.length + i })),
];

export type QuickActionId =
  | 'make_quote' | 'make_invoice' | 'choose_worker' | 'write_message' | 'create_submission' | 'hand_out' | 'add_customer' | 'add_worker'
  | 'add_client' | 'add_asset' | 'create_form' | 'new_workflow' | 'create_template';
export interface QuickActionConfig {
  id: QuickActionId;
  label: string;
  visible: boolean;
}

export const DEFAULT_QUICK_ACTIONS: QuickActionConfig[] = [
  { id: 'make_quote', label: 'Make a quote', visible: true },
  { id: 'make_invoice', label: 'Make an invoice', visible: true },
  { id: 'choose_worker', label: 'Choose a worker', visible: true },
  { id: 'write_message', label: 'Write a message', visible: true },
  { id: 'create_submission', label: 'Send a form', visible: true },
  { id: 'hand_out', label: 'Hand out a tool', visible: true },
  { id: 'add_customer', label: 'Add a customer', visible: true },
  { id: 'add_worker', label: 'Invite a worker', visible: true },
  { id: 'add_client', label: 'Add a client', visible: false },
  { id: 'add_asset', label: 'Add equipment', visible: false },
  { id: 'create_form', label: 'Make a form', visible: false },
  { id: 'new_workflow', label: 'New workflow', visible: false },
  { id: 'create_template', label: 'New job template', visible: false },
];

/**
 * The frontend decides which widgets exist and what they are called; the server
 * only stores the user's choices. Unknown ids are dropped, and anything added
 * since the user last saved appears with its default.
 */
export function mergeWidgets(saved?: WidgetPreference[]): WidgetConfig[] {
  return DEFAULT_WIDGETS.map((widget) => {
    const match = saved?.find((item) => item.id === widget.id);
    return { ...widget, visible: match?.visible ?? widget.visible, order: match?.order ?? widget.order };
  }).sort((a, b) => a.order - b.order);
}

/**
 * The dashboard before this one saved every button as showing, so those choices are only used
 * for the buttons someone had hidden.
 */
export function mergeQuickActions(saved?: QuickActionPreference[]): QuickActionConfig[] {
  const fromBefore = Boolean(saved?.length) && !saved?.some((item) => item.id === 'make_quote');
  return DEFAULT_QUICK_ACTIONS.map((action) => {
    const visible = saved?.find((item) => item.id === action.id)?.visible ?? action.visible;
    return { ...action, visible: fromBefore ? visible && action.visible : visible };
  });
}

/** What someone saved for things this version doesn't have. Kept, so an older version still finds it. */
export const keepUnknown = <T extends { id?: string }>(saved: T[] | undefined, known: { id: string }[]): T[] =>
  (saved ?? []).filter((item) => !known.some(({ id }) => id === item.id));

// ─── One-time move of preferences that used to live in this browser ───────────

const LEGACY_WIDGETS_KEY = 'workfloow_dashboard_widgets_config';
const LEGACY_QUICK_ACTIONS_KEY = 'workfloow_dashboard_quick_actions_config';
const LEGACY_PRIMARY_WORKFLOW_KEY = 'workfloow_primary_workflow_id';

function parseList<T>(raw: string | null): T[] | undefined {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function readLegacyPreferences(
  storage: Pick<Storage, 'getItem'> = localStorage
): DashboardPreferencesUpdateRequest | null {
  const widgets = parseList<WidgetPreference>(storage.getItem(LEGACY_WIDGETS_KEY));
  const quickActions = parseList<QuickActionPreference>(storage.getItem(LEGACY_QUICK_ACTIONS_KEY));
  const primaryWorkflowId = Number(storage.getItem(LEGACY_PRIMARY_WORKFLOW_KEY)) || undefined;

  if (!widgets && !quickActions && !primaryWorkflowId) return null;
  return { primaryWorkflowId, widgets: mergeWidgets(widgets), quickActions: mergeQuickActions(quickActions) };
}

export function clearLegacyPreferences(storage: Pick<Storage, 'removeItem'> = localStorage): void {
  storage.removeItem(LEGACY_WIDGETS_KEY);
  storage.removeItem(LEGACY_QUICK_ACTIONS_KEY);
  storage.removeItem(LEGACY_PRIMARY_WORKFLOW_KEY);
}

/** Until the user first saves, the server reports no primary workflow and empty lists. */
export function hasNoSavedChoices(preferences?: DashboardPreferencesResponse): boolean {
  return (
    preferences?.primaryWorkflowId == null && !preferences?.widgets?.length && !preferences?.quickActions?.length
  );
}
