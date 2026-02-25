import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Briefcase } from 'lucide-react';
import MatchScoreBadge from './MatchScoreBadge';
import type { JobPost, Company } from '@/lib/types';

interface Props {
  job: JobPost;
  company?: Company | null;
  score?: number;
  reasons?: string[];
  linkTo?: string;
}

export default function JobCard({ job, company, score, reasons, linkTo }: Props) {
  const content = (
    <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base leading-tight">{job.title}</CardTitle>
          <CardDescription className="mt-1">{company?.name}</CardDescription>
        </div>
        {score !== undefined && <MatchScoreBadge score={score} />}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="text-xs">
            <MapPin className="h-3 w-3 mr-1" />{job.location_type}{job.location_city ? ` · ${job.location_city}` : ''}
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Clock className="h-3 w-3 mr-1" />{job.job_type}
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Briefcase className="h-3 w-3 mr-1" />{job.seniority}
          </Badge>
        </div>
        {(job.required_skills as string[])?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {(job.required_skills as string[]).slice(0, 4).map((skill, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{skill}</Badge>
            ))}
            {(job.required_skills as string[]).length > 4 && (
              <Badge variant="secondary" className="text-xs">+{(job.required_skills as string[]).length - 4}</Badge>
            )}
          </div>
        )}
        {reasons && reasons.length > 0 && (
          <p className="text-xs text-muted-foreground truncate">{reasons.slice(0, 2).join(' · ')}</p>
        )}
        {job.salary_min && (
          <p className="text-xs text-muted-foreground">
            €{job.salary_min}{job.salary_max ? `–${job.salary_max}` : '+'}/mes.
          </p>
        )}
      </CardContent>
    </Card>
  );

  if (linkTo) {
    return <Link to={linkTo} className="block">{content}</Link>;
  }
  return content;
}
