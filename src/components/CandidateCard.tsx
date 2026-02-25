import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, ExternalLink, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MatchScoreBadge from './MatchScoreBadge';
import type { Profile, CandidateSkill, MatchResult } from '@/lib/types';

interface Props {
  profile: Profile;
  skills: CandidateSkill[];
  match: MatchResult;
}

export default function CandidateCard({ profile, skills, match }: Props) {
  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base">{profile.full_name || 'Bez imena'}</CardTitle>
          <CardDescription>{profile.seniority} · {profile.years_experience} god. iskustva</CardDescription>
        </div>
        <MatchScoreBadge score={match.score} />
      </CardHeader>
      <CardContent className="space-y-3">
        {profile.location && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3 w-3" /> {profile.location}
            {profile.relocation && <Badge variant="outline" className="text-xs ml-2">Relokacija OK</Badge>}
          </div>
        )}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {skills.slice(0, 6).map((s) => (
              <Badge key={s.id} variant="secondary" className="text-xs">
                {s.skill} <span className="text-muted-foreground ml-1">({s.level})</span>
              </Badge>
            ))}
            {skills.length > 6 && <Badge variant="secondary" className="text-xs">+{skills.length - 6}</Badge>}
          </div>
        )}
        {match.reasons.length > 0 && (
          <div className="text-xs text-muted-foreground space-y-0.5">
            {match.reasons.map((r, i) => <p key={i}>✓ {r}</p>)}
          </div>
        )}
        <div className="flex gap-2 pt-1">
          {profile.cv_url && (
            <Button variant="outline" size="sm" asChild>
              <a href={profile.cv_url} target="_blank" rel="noopener noreferrer">
                <FileText className="h-3 w-3 mr-1" /> CV
              </a>
            </Button>
          )}
          {profile.linkedin && (
            <Button variant="outline" size="sm" asChild>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3 w-3 mr-1" /> LinkedIn
              </a>
            </Button>
          )}
          {profile.github && (
            <Button variant="outline" size="sm" asChild>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3 w-3 mr-1" /> GitHub
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
