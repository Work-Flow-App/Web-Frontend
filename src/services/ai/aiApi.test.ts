import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../api/axiosConfig', () => ({ axiosInstance: { get, post } }));

import { AiError, describeWork, formatDescription, getAiStatus, tidyText } from './aiApi';

const httpError = (status: number, message?: string) =>
  new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: message ? { message } : {},
  });

describe('aiApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAiStatus() reads the enabled flag', async () => {
    get.mockResolvedValue({ data: { enabled: true } });
    await expect(getAiStatus()).resolves.toBe(true);
    expect(get).toHaveBeenCalledWith('/api/v1/ai/status');

    get.mockResolvedValue({ data: {} });
    await expect(getAiStatus()).resolves.toBe(false);
  });

  it('tidyText() posts to the company endpoint and returns the trimmed text', async () => {
    post.mockResolvedValue({ data: { text: '  Tidied.  ' } });

    await expect(tidyText(7, 'raw', { audience: 'company' })).resolves.toBe('Tidied.');
    expect(post).toHaveBeenCalledWith(
      '/api/v1/job-workflow-steps/7/ai/tidy-text',
      { text: 'raw' },
      expect.objectContaining({ timeout: 70_000 })
    );
  });

  it('tidyText() uses the worker endpoint for workers', async () => {
    post.mockResolvedValue({ data: { text: 'ok' } });

    await tidyText(7, 'raw', { audience: 'worker' });
    expect(post.mock.calls[0][0]).toBe('/api/v1/worker/job-workflow-steps/7/ai/tidy-text');
  });

  it("tidyText() shows the backend's message, e.g. the usage limit", async () => {
    post.mockRejectedValue(httpError(429, 'The AI usage limit has been reached. Try again shortly.'));

    await expect(tidyText(7, 'raw', { audience: 'company' })).rejects.toEqual(
      new AiError('The AI usage limit has been reached. Try again shortly.')
    );
  });

  it('tidyText() reports a timeout in plain words', async () => {
    post.mockRejectedValue(new AxiosError('timeout', 'ECONNABORTED'));

    await expect(tidyText(7, 'raw', { audience: 'company' })).rejects.toThrow(
      'The AI service took too long to respond. Try again.'
    );
  });

  it('tidyText() rethrows the abort reason when cancelled', async () => {
    const controller = new AbortController();
    const reason = new DOMException('Aborted', 'AbortError');
    controller.abort(reason);
    post.mockRejectedValue(new AxiosError('canceled', 'ERR_CANCELED'));

    await expect(tidyText(7, 'raw', { audience: 'company', signal: controller.signal })).rejects.toBe(reason);
  });

  it('describeWork() sends the attachment ids and formats the reply', async () => {
    post.mockResolvedValue({ data: { summary: 'Room cleared.', completedWorks: ['Desk cleared', ' '] } });

    await expect(describeWork(3, 10, 11, { audience: 'worker' })).resolves.toBe('Room cleared.\n\n• Desk cleared');
    expect(post).toHaveBeenCalledWith(
      '/api/v1/worker/job-workflow-steps/3/ai/describe-work',
      { beforeAttachmentId: 10, afterAttachmentId: 11 },
      expect.objectContaining({ timeout: 130_000 })
    );
  });

  it('describeWork() fails with a readable message on an empty reply', async () => {
    post.mockResolvedValue({ data: { summary: '', completedWorks: [] } });

    await expect(describeWork(3, 10, 11, { audience: 'company' })).rejects.toThrow(
      "The AI couldn't summarise these photos. Try again or write it yourself."
    );
  });

  it('formatDescription() leaves out an empty summary', () => {
    expect(formatDescription({ summary: '', completedWorks: ['A', 'B'] })).toBe('• A\n• B');
  });
});
