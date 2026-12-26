import { useCallback, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { AssetAssignmentCreateRequestExplicitLocationTypeEnum, assetService } from '../../../../services/api';
import type { AddressRequest, JobResponse, WorkerResponse } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { daysOut, jobName, type Tool } from './holdings';

export interface Destination {
  worker?: WorkerResponse;
  job?: JobResponse;
  /** Only for somewhere that isn't a job or a person */
  address?: AddressRequest;
  /** How long they can keep it. No number: no date. */
  days?: number;
}

/** Handing tools out and taking them back. */
export const useMoveTool = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const [busy, setBusy] = useState(false);
  // State is a render behind, so a double click would get past it
  const running = useRef(false);

  const run = useCallback(
    async (work: () => Promise<string>, failed: string) => {
      if (running.current) return false;
      running.current = true;
      setBusy(true);
      try {
        showSuccess(await work());
        return true;
      } catch (error) {
        showError(extractErrorMessage(error, failed));
        return false;
      } finally {
        await queryClient.invalidateQueries({ queryKey: ['company', 'assets'] });
        running.current = false;
        setBusy(false);
      }
    },
    [queryClient, showError, showSuccess]
  );

  const bringBack = (tools: Tool[]) =>
    run(async () => {
      for (const tool of tools) await assetService.returnAsset({ assignmentId: tool.assignment!.assignmentId });
      return tools.length === 1 ? `${tools[0].asset.name} is back` : `${tools.length} things are back`;
    }, "That didn't save. Try again.");

  /** A tool that's still out is taken back first: the backend keeps one holder at a time. */
  const handOut = (tool: Tool, { worker, job, address, days }: Destination) =>
    run(async () => {
      if (tool.assignment) await assetService.returnAsset({ assignmentId: tool.assignment.assignmentId });
      await assetService.assignAsset({
        assetId: tool.asset.id,
        assignedWorkerId: worker?.id,
        jobId: job?.id,
        expectedDurationDays: days,
        ...(address && { customAddress: address, explicitLocationType: AssetAssignmentCreateRequestExplicitLocationTypeEnum.Custom }),
      });
      return worker ? `${tool.asset.name} given to ${worker.name}` : `${tool.asset.name} moved${job ? ` to ${jobName(job)}` : ''}`;
    }, "That didn't save. Try again.");

  /** The backend counts from the day it was handed out, so the days already gone are added. */
  const giveMoreTime = (tool: Tool, days: number) =>
    run(async () => {
      const { assignmentId, assignedWorkerId } = tool.assignment!;
      // Without the worker the backend would take the tool off them
      await assetService.updateAssignment(assignmentId!, { assignedWorkerId, expectedDurationDays: daysOut(tool.assignment!) + days });
      return `${tool.asset.name} can stay out ${days === 1 ? '1 more day' : `${days} more days`}`;
    }, "That didn't save. Try again.");

  return { busy, bringBack, handOut, giveMoreTime };
};
