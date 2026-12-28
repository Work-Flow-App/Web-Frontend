import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FileThumbnail } from '../../../../components/UI/FileThumbnail';
import DOMPurify from 'dompurify';
import { useForm, FormProvider } from 'react-hook-form';
import { useMediaQuery } from '@mui/material';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import type { JobResponse, StepTimelineItemResponse } from '../../../../services/api';
import {
  jobWorkflowService,
  stepActivityService,
} from '../../../../services/api';
import { httpStatusOf } from '../../../../utils/httpStatus';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { RichTextEditor } from '../../../../components/UI/Forms/RichTextEditor';
import { Loader } from '../../../../components/UI/Loader/Loader';
import {
  AttachmentUploadDialog,
  UploadAttachmentTypeEnum,
  EditAttachmentDialog,
  type AttachmentUploadItem,
} from '../../../../components/UI/AttachmentUploadDialog';
import { Act, Groups, Hint, Rows } from '../JobDetailsSection/JobDetailsSection.styles';
import { Muted } from '../JobOverview/JobOverview.styles';
import { MainButton } from '../../../../components/UI/PageParts/PageParts.styles';
import * as S from './AdditionalInformationSection.styles';

interface AdditionalInformationSectionProps {
  job: JobResponse;
}

interface AdditionalInfoFormValues {
  description: string;
}

const when = (date?: string) =>
  date ? new Date(date).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

export const AdditionalInformationSection: React.FC<AdditionalInformationSectionProps> = ({
  job,
}) => {
  const { showSuccess, showError } = useSnackbar();
  const [firstStepId, setFirstStepId] = useState<number | null>(null);
  const [existingItems, setExistingItems] = useState<StepTimelineItemResponse[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  // Dragging files in only makes sense with a mouse
  const canDrop = useMediaQuery('(hover: hover)');
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [editingAttachment, setEditingAttachment] = useState<StepTimelineItemResponse | null>(null);
  const [savingAttachment, setSavingAttachment] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const methods = useForm<AdditionalInfoFormValues>({
    defaultValues: { description: '' },
  });

  const fetchWorkflowAndItems = useCallback(async () => {
    if (!job.id) return;
    try {
      setLoadingItems(true);
      setLoadFailed(false);
      const workflowResponse = await jobWorkflowService.getJobWorkflowByJobId(job.id);
      const steps = (workflowResponse.data?.steps || []).filter((step) => step.status?.toUpperCase() !== 'SKIPPED');
      if (steps.length === 0) return;

      const sorted = [...steps].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      const stepId = sorted[0].id!;
      setFirstStepId(stepId);

      const discussionResponse = await stepActivityService.getDiscussionTimeline(stepId);
      const allItems = discussionResponse.data || [];
      setExistingItems(allItems.filter((item) => item.discussionType === 'ADDITIONAL'));
    } catch (error) {
      console.error('Error fetching additional information:', error);
      // A job without a workflow answers 404 or 409, which isn't a fault
      setLoadFailed(![404, 409].includes(httpStatusOf(error) ?? 0));
    } finally {
      setLoadingItems(false);
    }
  }, [job.id]);

  useEffect(() => {
    fetchWorkflowAndItems();
  }, [fetchWorkflowAndItems]);

  const openUploadDialog = (files: File[]) => {
    if (!firstStepId) {
      showError('No workflow step found for this job');
      return;
    }
    setSelectedFiles(files);
    setIsUploadDialogOpen(true);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) openUploadDialog(Array.from(event.target.files));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files) openUploadDialog(Array.from(event.dataTransfer.files));
  };

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleConfirmUpload = async (items: AttachmentUploadItem[]) => {
    if (!firstStepId) {
      showError('No workflow step found for this job');
      return;
    }

    try {
      setUploading(true);
      const failedUploads: string[] = [];

      for (const item of items) {
        try {
          await stepActivityService.uploadAttachment(
            firstStepId,
            item.file,
            UploadAttachmentTypeEnum.Additional,
            item.description || undefined
          );
        } catch (error) {
          console.error(`Error uploading attachment ${item.file.name}:`, error);
          failedUploads.push(item.file.name);
        }
      }

      if (failedUploads.length === 0) {
        if (items.length === 1) {
          showSuccess('File added');
        } else {
          showSuccess('Files added');
        }
      } else if (failedUploads.length < items.length) {
        showError(`Failed to upload: ${failedUploads.join(', ')}. Other attachments uploaded successfully.`);
      } else {
        showError('Failed to upload attachments');
      }

      setIsUploadDialogOpen(false);
      setSelectedFiles([]);
      fetchWorkflowAndItems();
    } catch (error) {
      console.error('Error during attachments upload:', error);
      showError('Failed to upload attachments');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (data: AdditionalInfoFormValues) => {
    if (!firstStepId) {
      showError('Add a step to this job first');
      return;
    }
    if (!data.description.trim()) {
      showError('Write a note first');
      return;
    }

    try {
      setSaving(true);
      await stepActivityService.addComment(firstStepId, {
        content: data.description.trim(),
        type: 'ADDITIONAL',
      });

      showSuccess('Note saved');
      methods.reset();
      fetchWorkflowAndItems();
    } catch (error) {
      console.error('Error saving additional information:', error);
      showError("Couldn't save the note. Try again.");
    } finally {
      setSaving(false);
    }
  };
  const handleDownload = (item: StepTimelineItemResponse) => {
    if (item.fileUrl) window.open(item.fileUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSaveAttachmentEdit = async (newDescription: string) => {
    if (!editingAttachment?.id) return;
    try {
      setSavingAttachment(true);
      await stepActivityService.updateAttachment(editingAttachment.id, {
        description: newDescription || undefined,
      });
      showSuccess('Attachment updated successfully');
      setEditingAttachment(null);
      fetchWorkflowAndItems();
    } catch (error) {
      console.error('Error updating attachment:', error);
      showError('Failed to update attachment');
    } finally {
      setSavingAttachment(false);
    }
  };

  const noSteps = !loadingItems && !firstStepId;

  return (
    <Groups>
      {(loadingItems || existingItems.length > 0) && (
        <Rows as="div">
          {loadingItems && existingItems.length === 0 ? (
            <Loader size={20} centered minHeight="60px" />
          ) : (
            existingItems.map((item) =>
              item.itemType === 'COMMENT' ? (
                <S.Note key={`note-${item.id}`}>
                  <S.NoteText dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item.content || '') }} />
                  <Muted>{when(item.createdAt)}</Muted>
                </S.Note>
              ) : (
                <S.FileRow key={`file-${item.id}`}>
                  <FileThumbnail src={item.thumbnailUrl} size={44} fallback={<InsertDriveFileOutlinedIcon />} />
                  <div>
                    <S.FileName>{item.content || 'Unnamed file'}</S.FileName>
                    {item.description && <Muted style={{ margin: 0 }}>{item.description}</Muted>}
                    <Muted style={{ margin: 0 }}>{when(item.createdAt)}</Muted>
                  </div>
                  <S.FileTools>
                    {item.fileUrl && (
                      <Act onClick={() => handleDownload(item)} aria-label={`Open ${item.content || 'file'}`}>
                        Open
                      </Act>
                    )}
                    <Act onClick={() => setEditingAttachment(item)} aria-label={`Change the description of ${item.content || 'file'}`}>
                      {item.description ? 'Edit' : 'Describe'}
                    </Act>
                  </S.FileTools>
                </S.FileRow>
              )
            )
          )}
        </Rows>
      )}

      {loadFailed ? (
        <Hint $error role="alert">
          Couldn&apos;t load the notes. Close this and open it again.
        </Hint>
      ) : noSteps ? (
        <Hint>This job has no steps yet. Add a step first, then you can save notes and files here.</Hint>
      ) : (
        <>
          <FormProvider {...methods}>
            <S.NoteForm onSubmit={methods.handleSubmit(handleSave)}>
              <RichTextEditor name="description" label="New note" placeholder="Anything worth remembering about this job" />
              <MainButton type="submit" disabled={saving || !firstStepId}>
                {saving ? 'Saving' : 'Save note'}
              </MainButton>
            </S.NoteForm>
          </FormProvider>

          <div>
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple hidden />
            <S.DropArea
              type="button"
              $over={isDragging}
              onClick={handleUploadClick}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <AttachFileRoundedIcon />
              <span>
                Add files<small>{canDrop ? 'Choose them, or drop them here' : 'Photos, PDFs or any other file'}</small>
              </span>
            </S.DropArea>
          </div>
        </>
      )}

      <AttachmentUploadDialog
        open={isUploadDialogOpen}
        files={selectedFiles}
        defaultType={UploadAttachmentTypeEnum.Additional}
        allowTypeChange={false}
        isUploading={uploading}
        onConfirm={handleConfirmUpload}
        onClose={() => {
          if (!uploading) {
            setIsUploadDialogOpen(false);
            setSelectedFiles([]);
          }
        }}
      />

      <EditAttachmentDialog
        open={Boolean(editingAttachment)}
        fileName={editingAttachment?.content || 'Attachment'}
        initialDescription={editingAttachment?.description || ''}
        allowTypeChange={false}
        isSaving={savingAttachment}
        onSave={(newDesc) => handleSaveAttachmentEdit(newDesc)}
        onClose={() => setEditingAttachment(null)}
      />
    </Groups>
  );
};
