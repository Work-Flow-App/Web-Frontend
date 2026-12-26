import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import dayjs from 'dayjs';
import DOMPurify from 'dompurify';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { Loader } from '../../../components/UI/Loader/Loader';
import { companyService } from '../../../services/api';
import { getInitials } from '../../../utils/getInitials';
import { MainButton } from '../../jobs/components/JobOverview/JobOverview.styles';
import { Certificate } from './Certificate';
import { VIEWS, linkOf, paperOf, placeOf, workOf, type View, type Work } from './pageRules';
import * as S from './PublicCompanyProfile.styles';

const NAMES: Record<View, string> = { work: 'Our work', certificates: 'Certificates', about: 'About us' };

const Face: React.FC<{ name: string; logoUrl?: string }> = ({ name, logoUrl }) => (
  <S.Logo $picture={Boolean(logoUrl)} aria-hidden="true">
    {logoUrl ? <img src={logoUrl} alt="" /> : getInitials(name)}
  </S.Logo>
);

/** A job on the right: its photos, or its words on a big green card. */
const WorkPicture: React.FC<{ work: Work }> = ({ work }) => {
  const [chosen, setChosen] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);
  const photos = work.photos.filter(({ fileUrl }) => fileUrl && !broken.includes(fileUrl));
  const photo = photos[chosen] ?? photos[0];
  if (!photo)
    return (
      <S.Picture $look="lime" aria-label={work.title}>
        <S.Big $letters={work.words.length}>
          {work.quote && <FormatQuoteRoundedIcon />}
          <b>{work.words}</b>
        </S.Big>
      </S.Picture>
    );
  return (
    <S.Picture $look="photo" aria-label={work.title}>
      <S.Photo key={photo.fileUrl} src={photo.fileUrl} alt={`${work.title}, photo ${photos.indexOf(photo) + 1}`} onError={() => setBroken((now) => [...now, photo.fileUrl!])} />
      {photos.length > 1 && (
        <S.Small role="group" aria-label="Photos of this job">
          {photos.map((one, index) => (
            <S.SmallButton key={one.id ?? index} $on={one === photo} aria-pressed={one === photo} aria-label={`Photo ${index + 1}`} onClick={() => setChosen(index)}>
              <img src={one.thumbnailUrl || one.fileUrl} alt="" loading="lazy" />
            </S.SmallButton>
          ))}
        </S.Small>
      )}
    </S.Picture>
  );
};

/** The page a company sends to new customers: names on the left, one big picture on the right. */
export const PublicCompanyProfile: React.FC = () => {
  const { publicId = '' } = useParams<{ publicId: string }>();
  const [params, setParams] = useSearchParams();
  const ask = { enabled: Boolean(publicId), refetchOnWindowFocus: false };
  const profile = useQuery({ ...ask, queryKey: ['public', publicId, 'profile'], queryFn: async () => (await companyService.getPublicProfile(publicId)).data });
  const posts = useQuery({ ...ask, queryKey: ['public', publicId, 'posts'], queryFn: async () => (await companyService.getPublicPosts(publicId)).data ?? [] });
  const documents = useQuery({ ...ask, queryKey: ['public', publicId, 'documents'], queryFn: async () => (await companyService.getPublicDocuments(publicId)).data ?? [] });

  const works = useMemo(() => (posts.data ?? []).map(workOf), [posts.data]);
  const papers = useMemo(() => (documents.data ?? []).map((one) => paperOf(one, dayjs().format('YYYY-MM-DD'))), [documents.data]);

  const name = profile.data?.name || 'Our company';
  useEffect(() => {
    if (!profile.data?.name) return;
    const before = document.title;
    document.title = profile.data.name;
    return () => {
      document.title = before;
    };
  }, [profile.data?.name]);

  if (profile.isLoading || posts.isLoading || documents.isLoading) {
    return (
      <S.Whole>
        <Loader size={36} />
      </S.Whole>
    );
  }
  if (!profile.data) {
    const status = isAxiosError(profile.error) ? profile.error.response?.status : undefined;
    const gone = !publicId || status === 404 || status === 400;
    return (
      <S.Whole>
        <h1>{gone ? 'This page isn’t open' : status === 429 ? 'A lot of people are looking right now' : 'Couldn’t open this page'}</h1>
        <p>{gone ? 'The link may be old, or the company closed its page. Ask them for a new link.' : status === 429 ? 'Please try again in a minute.' : 'Check your connection and try again.'}</p>
        {!gone && <MainButton onClick={() => void Promise.all([profile.refetch(), posts.refetch(), documents.refetch()])}>Try again</MainButton>}
      </S.Whole>
    );
  }

  const { logoUrl, tagline, description, website, address } = profile.data;
  const place = placeOf(address);
  const there: Record<View, boolean> = { work: true, certificates: papers.length > 0 || documents.isError, about: Boolean(description || place) };
  const asked = params.get('show') as View | null;
  // Without a job to show yet, the page starts with what there is
  const start: View = works.length || posts.isError ? 'work' : there.certificates ? 'certificates' : there.about ? 'about' : 'work';
  const view = asked && there[asked] ? asked : start;
  // Which one is open stays in the link, so a customer can be sent one job
  const open = Number(params.get('open'));
  const work = works.find(({ id }) => id === open) ?? works[0];
  const paper = papers.find(({ id }) => id === open) ?? papers[0];
  const go = (show: View, id?: number) => setParams(id ? { show, open: String(id) } : { show }, { replace: true, preventScrollReset: true });
  const failed = view === 'work' ? posts : documents;
  const cover = works.flatMap(({ photos }) => photos)[0];

  return (
    <S.Page>
      <S.Side>
        <S.Top>
          <S.Who>
            <Face name={name} logoUrl={logoUrl} />
            <div>
              <h1>{name}</h1>
              {tagline && <p>{tagline}</p>}
            </div>
          </S.Who>
          {website && (
            <S.WebsiteTop href={linkOf(website)} target="_blank" rel="noopener noreferrer" aria-label="Visit our website">
              <span className="long">Visit our website</span>
              <span className="short">Website</span>
              <ArrowOutwardRoundedIcon />
            </S.WebsiteTop>
          )}
        </S.Top>

        {VIEWS.filter((one) => there[one]).length > 1 && (
          <S.Views aria-label="What to see">
            {VIEWS.filter((one) => there[one]).map((one) => (
              <S.ViewButton key={one} $on={view === one} aria-current={view === one ? 'page' : undefined} onClick={() => go(one)}>
                {NAMES[one]}
              </S.ViewButton>
            ))}
          </S.Views>
        )}

        <S.Middle>
          {view === 'about' ? (
            <S.About $long={(description ?? '').length > 420 ? 2 : (description ?? '').length > 170 ? 1 : 0}>
              {description && <p>{description}</p>}
              {place && (
                <span>
                  <PlaceRoundedIcon /> {place}
                </span>
              )}
            </S.About>
          ) : failed.isError ? (
            <S.Nothing role="alert">
              <b>Couldn’t load this part</b>
              <span>Check your connection and try again.</span>
              <MainButton onClick={() => void failed.refetch()}>Try again</MainButton>
            </S.Nothing>
          ) : view === 'certificates' ? (
            <S.Names>
              {papers.map((one) => (
                <li key={one.id}>
                  <S.Name $on={one === paper} aria-pressed={one === paper} onClick={() => go('certificates', one.id)}>
                    {one.title}
                    <small>{one.until}</small>
                  </S.Name>
                </li>
              ))}
            </S.Names>
          ) : works.length ? (
            <S.Names>
              {works.map((one) => (
                <li key={one.id}>
                  <S.Name $on={one === work} aria-expanded={one === work} onClick={() => go('work', one.id)}>
                    {one.title}
                  </S.Name>
                  {one === work && (
                    <S.Story>
                      {one.when && <small>{one.when}</small>}
                      {one.body && <S.Words dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(one.body, { FORBID_TAGS: ['img', 'style', 'form', 'input'] }) }} />}
                      {one.files.map((file) => (
                        <S.FileLink key={file.id} href={file.fileUrl} target="_blank" rel="noopener noreferrer">
                          <DescriptionRoundedIcon /> {file.fileName || 'Open the paper'}
                        </S.FileLink>
                      ))}
                    </S.Story>
                  )}
                </li>
              ))}
            </S.Names>
          ) : (
            <S.Nothing>
              <b>Our work is coming soon</b>
              <span>We are choosing our best jobs to show you here.</span>
            </S.Nothing>
          )}
        </S.Middle>

        <S.Foot>
          {website ? (
            <S.WebsiteLow href={linkOf(website)} target="_blank" rel="noopener noreferrer">
              Visit our website <ArrowOutwardRoundedIcon />
            </S.WebsiteLow>
          ) : (
            <span />
          )}
          <a href="https://www.workfloow.app/" target="_blank" rel="noopener noreferrer">
            Made with WorkFloow
          </a>
        </S.Foot>
      </S.Side>

      <S.Stage>
        {view === 'certificates' && paper ? (
          <Certificate key={paper.id} paper={paper} company={name} metal={papers.filter(({ picture }) => picture).indexOf(paper) % 2 ? 'gold' : 'silver'} />
        ) : view === 'work' && work ? (
          <WorkPicture key={work.id} work={work} />
        ) : view === 'about' && cover ? (
          <S.Picture $look="photo" aria-label="Our work">
            <S.Photo src={cover.fileUrl} alt="" />
          </S.Picture>
        ) : (
          <S.Picture $look="night" aria-label={name}>
            <S.CompanyFace>
              <Face name={name} logoUrl={logoUrl} />
              <b>{name}</b>
            </S.CompanyFace>
          </S.Picture>
        )}
      </S.Stage>
    </S.Page>
  );
};
