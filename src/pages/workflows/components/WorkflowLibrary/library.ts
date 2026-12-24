import type { WorkflowResponse, WorkflowStepResponse } from '../../../../services/api';
import { stepsFrom, wholeTime, type Step } from '../WorkflowBuilder/steps';

export interface Workflow {
  id: number;
  name: string;
  note: string;
  steps: Step[];
}

/** Every workflow with its steps, by name. All steps come in one list, also those of workflows that were put away. */
export const workflowsWithSteps = (workflows: WorkflowResponse[], steps: WorkflowStepResponse[]): Workflow[] => {
  const byWorkflow = new Map<number | undefined, WorkflowStepResponse[]>();
  for (const step of steps) byWorkflow.set(step.workflowId, [...(byWorkflow.get(step.workflowId) ?? []), step]);
  return workflows
    .map((workflow) => ({ id: workflow.id!, name: workflow.name ?? '', note: workflow.description?.trim() ?? '', steps: stepsFrom(byWorkflow.get(workflow.id)) }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
};

export const wordsOf = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);
const hasAll = (text: string, words: string[]) => words.every((word) => text.toLowerCase().includes(word));

/** Found by name or note, or by what happens in one of the steps */
export const stepMatches = (step: Step, words: string[]) => words.length > 0 && hasAll(step.name, words);
export const findWorkflows = (workflows: Workflow[], text: string) => {
  const words = wordsOf(text);
  return workflows.filter((workflow) => hasAll(`${workflow.name} ${workflow.note}`, words) || workflow.steps.some((step) => stepMatches(step, words)));
};

export const countText = (steps: Step[]) => (steps.length === 0 ? 'No steps yet' : steps.length === 1 ? '1 step' : `${steps.length} steps`);
/** "8 steps, 14 days" */
export const aboutWorkflow = ({ steps }: Workflow) => [countText(steps), wholeTime(steps)].filter(Boolean).join(', ');
