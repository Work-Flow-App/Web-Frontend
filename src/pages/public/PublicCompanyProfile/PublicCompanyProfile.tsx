import { shortDate } from '../../../utils/shortDate';
import React, { useCallback, useMemo, useState } from 'react';
import { FileThumbnail } from '../../../components/UI/FileThumbnail';
import type { SyntheticEvent } from 'react';
import { useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { CircularProgress } from '@mui/material';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { Badge } from '../../../components/UI/Badge';
import { FloowLogo } from '../../../components/UI/FloowLogo';
import { TabsWrapper, StyledTabs, StyledTab, TabContent } from '../../company/CompanyProfile/CompanyProfile.styles';
import { companyService } from '../../../services/api';
import type { CompanyDocumentResponse, CompanyPostResponse, PublicCompanyProfileResponse } from '../../../services/api';
import { useFetch } from '../../../hooks/useFetch';
import { getInitials } from '../../../utils/getInitials';
import { getDocumentTypeLabel, getDocumentTypeVariant } from '../../../utils/documentTypeLabels';
import { PublicPostCard } from './components/PublicPostCard';
import {
  PageContainer,
  TopBar,
  BrandLink,
  SignInButtonLink,
  Content,
  ProfileCard,
  CoverBanner,
  ProfileHeaderRow,
  LogoCircle,
  LogoImage,
  LogoInitials,
  ProfileInfo,
  CompanyName,
  Tagline,
  MetaRow,
  MetaLink,
  Description,
  FeedSection,
  DocumentList,
  DocumentRow,
  DocumentIconWrap,
  DocumentInfo,
  DocumentTitleRow,
  DocumentTitleText,
  DocumentMetaText,
  EmptyState,
  NotFoundState,
  LoadingContainer,
} from './PublicCompanyProfile.styles';

const TABS = ['posts', 'documents'] as const;

const toAbsoluteUrl = (url: string): string => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

const formatAddress = (address?: PublicCompanyProfileResponse['address']): string | undefined => {
  if (!address) return undefined;
  const parts = [address.town, address.country].filter(Boolean);
  return parts.length ? parts.join(', ') : undefined;
};

const formatDate = (value?: string): string => (value ? shortDate(value) : '');

export const PublicCompanyProfile: React.FC = () => {
  const { publicId = '' } = useParams<{ publicId: string }>();
  const [activeTab, setActiveTab] = useState(0);

  const fetchProfile = useCallback(() => companyService.getPublicProfile(publicId), [publicId]);
  const {
    data: profile,
    loading: profileLoading,
    error: profileError,
  } = useFetch<PublicCompanyProfileResponse>(fetchProfile, [publicId], { skip: !publicId });

  const fetchPosts = useCallback(() => companyService.getPublicPosts(publicId), [publicId]);
  const { data: postsData, loading: postsLoading } = useFetch<CompanyPostResponse[]>(fetchPosts, [publicId], {
    skip: !publicId,
  });

  const fetchDocuments = useCallback(() => companyService.getPublicDocuments(publicId), [publicId]);
  const { data: documentsData, loading: documentsLoading } = useFetch<CompanyDocumentResponse[]>(
    fetchDocuments,
    [publicId],
    { skip: !publicId }
  );

  const posts = useMemo(() => postsData || [], [postsData]);
  const documents = useMemo(() => documentsData || [], [documentsData]);

  const addressLine = formatAddress(profile?.address);
  const rateLimited = isAxiosError(profileError) && profileError.response?.status === 429;

  return (
    <PageContainer>
      <TopBar>
        <BrandLink href="https://www.workfloow.app/" target="_blank" rel="noopener noreferrer">
          <FloowLogo variant="light" height="28px" />
        </BrandLink>
        <SignInButtonLink to="/login">Sign in</SignInButtonLink>
      </TopBar>

      <Content>
        {!publicId ? (
          <NotFoundState>This company page link is invalid.</NotFoundState>
        ) : profileLoading ? (
          <LoadingContainer>
            <CircularProgress size={32} />
          </LoadingContainer>
        ) : profileError || !profile ? (
          <NotFoundState>
            {rateLimited
              ? 'Too many requests right now. Please try again in a minute.'
              : "This company page isn't available."}
          </NotFoundState>
        ) : (
          <>
            <ProfileCard>
              <CoverBanner />
              <ProfileHeaderRow>
                <LogoCircle>
                  {profile.logoUrl ? (
                    <LogoImage src={profile.logoUrl} alt={profile.name || 'Company logo'} />
                  ) : (
                    <LogoInitials>{getInitials(profile.name)}</LogoInitials>
                  )}
                </LogoCircle>
                <ProfileInfo>
                  <CompanyName>{profile.name || 'Company'}</CompanyName>
                  {profile.tagline && <Tagline>{profile.tagline}</Tagline>}
                  {(profile.website || addressLine) && (
                    <MetaRow>
                      {profile.website && (
                        <MetaLink href={toAbsoluteUrl(profile.website)} target="_blank" rel="noopener noreferrer">
                          <LanguageOutlinedIcon fontSize="small" />
                          {profile.website}
                        </MetaLink>
                      )}
                      {addressLine && (
                        <span>
                          <PlaceOutlinedIcon fontSize="small" />
                          {addressLine}
                        </span>
                      )}
                    </MetaRow>
                  )}
                  {profile.description && <Description>{profile.description}</Description>}
                </ProfileInfo>
              </ProfileHeaderRow>
            </ProfileCard>

            <TabsWrapper>
              <StyledTabs value={activeTab} onChange={(_: SyntheticEvent, val: number) => setActiveTab(val)}>
                <StyledTab label="Posts" />
                <StyledTab label="Documents" />
              </StyledTabs>
            </TabsWrapper>

            {activeTab === TABS.indexOf('posts') && (
              <TabContent>
                <FeedSection>
                  {postsLoading ? (
                    <LoadingContainer>
                      <CircularProgress size={28} />
                    </LoadingContainer>
                  ) : posts.length === 0 ? (
                    <EmptyState>This company hasn&apos;t shared any public posts yet.</EmptyState>
                  ) : (
                    posts.map((post) => <PublicPostCard key={post.id} post={post} />)
                  )}
                </FeedSection>
              </TabContent>
            )}

            {activeTab === TABS.indexOf('documents') && (
              <TabContent>
                {documentsLoading ? (
                  <LoadingContainer>
                    <CircularProgress size={28} />
                  </LoadingContainer>
                ) : documents.length === 0 ? (
                  <EmptyState>This company hasn&apos;t shared any public documents yet.</EmptyState>
                ) : (
                  <DocumentList>
                    {documents.map((doc) => (
                      <DocumentRow key={doc.id} href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                        <DocumentIconWrap>
                          <FileThumbnail src={doc.thumbnailUrl} fallback={<InsertDriveFileOutlinedIcon />} />
                        </DocumentIconWrap>
                        <DocumentInfo>
                          <DocumentTitleRow>
                            <DocumentTitleText>{doc.title || doc.fileName || 'Document'}</DocumentTitleText>
                            <Badge variant={getDocumentTypeVariant(doc.type)}>{getDocumentTypeLabel(doc.type)}</Badge>
                          </DocumentTitleRow>
                          {(doc.validityStartDate || doc.validityEndDate) && (
                            <DocumentMetaText>
                              Valid {formatDate(doc.validityStartDate)}
                              {doc.validityEndDate ? ` to ${formatDate(doc.validityEndDate)}` : ''}
                            </DocumentMetaText>
                          )}
                        </DocumentInfo>
                        <DownloadOutlinedIcon fontSize="small" />
                      </DocumentRow>
                    ))}
                  </DocumentList>
                )}
              </TabContent>
            )}
          </>
        )}
      </Content>
    </PageContainer>
  );
};
