import type { Profile, CandidateSkill, CandidateLanguage, JobPost, MatchResult } from './types';

export function calculateMatchScore(
  profile: Profile,
  skills: CandidateSkill[],
  languages: CandidateLanguage[],
  job: JobPost
): MatchResult {
  const reasons: string[] = [];
  let score = 0;

  const candidateSkillNames = skills.map(s => s.skill.toLowerCase());
  const requiredSkills = (job.required_skills || []).map((s: string) => s.toLowerCase());
  const matchedRequired = requiredSkills.filter((s: string) => candidateSkillNames.includes(s));

  // 1. Required skills (40 pts) - hard penal if < 50%
  if (requiredSkills.length > 0) {
    const reqRatio = matchedRequired.length / requiredSkills.length;
    if (reqRatio < 0.5) {
      reasons.push(`Nedovoljno obaveznih veština (${matchedRequired.length}/${requiredSkills.length})`);
      return { score: Math.round(reqRatio * 20), reasons };
    }
    score += Math.round(reqRatio * 40);
    reasons.push(`Poklopljeno ${matchedRequired.length}/${requiredSkills.length} obaveznih veština`);
  } else {
    score += 40;
  }

  // 2. Nice-to-have skills (10 pts)
  const niceSkills = (job.nice_skills || []).map((s: string) => s.toLowerCase());
  if (niceSkills.length > 0) {
    const matchedNice = niceSkills.filter((s: string) => candidateSkillNames.includes(s));
    score += Math.round((matchedNice.length / niceSkills.length) * 10);
    if (matchedNice.length > 0) reasons.push(`${matchedNice.length}/${niceSkills.length} poželjnih veština`);
  } else {
    score += 10;
  }

  // 3. Seniority match (15 pts)
  const seniorityMap: Record<string, number> = { junior: 1, mid: 2, senior: 3 };
  const jobSen = seniorityMap[job.seniority] || 2;
  const candSen = seniorityMap[profile.seniority] || 1;
  if (candSen === jobSen) {
    score += 15;
    reasons.push('Seniority odgovara');
  } else if (Math.abs(candSen - jobSen) === 1) {
    score += 8;
    reasons.push('Seniority blizak');
  }

  // 4. Experience years (10 pts)
  if (profile.years_experience >= job.years_exp_min) {
    score += 10;
    reasons.push(`Iskustvo: ${profile.years_experience}+ god. (min ${job.years_exp_min})`);
  } else {
    const ratio = profile.years_experience / Math.max(job.years_exp_min, 1);
    score += Math.round(ratio * 5);
  }

  // 5. Location/remote compatibility (10 pts)
  if (job.location_type === 'remote' && profile.remote_pref === 'remote') {
    score += 10;
    reasons.push('Remote kompatibilno');
  } else if (job.location_type === 'remote') {
    score += 7;
    reasons.push('Oglas je remote');
  } else if (job.location_type === 'hybrid' && (profile.remote_pref === 'hybrid' || profile.remote_pref === 'remote')) {
    score += 8;
    reasons.push('Hybrid kompatibilno');
  } else if (job.location_type === 'onsite' && profile.location && job.location_city) {
    if (profile.location.toLowerCase().includes(job.location_city.toLowerCase())) {
      score += 10;
      reasons.push('Lokacija se poklapa');
    } else if (profile.relocation) {
      score += 5;
      reasons.push('Spreman na relokaciju');
    }
  } else if (profile.relocation) {
    score += 5;
    reasons.push('Spreman na relokaciju');
  }

  // 6. Languages (10 pts)
  const jobLangs = (job.languages || []).map((l: string) => l.toLowerCase());
  if (jobLangs.length > 0) {
    const candLangs = languages.map(l => l.language.toLowerCase());
    const matchedLangs = jobLangs.filter((l: string) => candLangs.includes(l));
    score += Math.round((matchedLangs.length / jobLangs.length) * 10);
    if (matchedLangs.length > 0) reasons.push(`Jezici: ${matchedLangs.length}/${jobLangs.length}`);
  } else {
    score += 10;
  }

  // 7. Tags/desired positions (5 pts)
  const jobTags = (job.tags || []).map((t: string) => t.toLowerCase());
  const candTags = (profile.desired_tags || []).map((t: string) => t.toLowerCase());
  if (jobTags.length > 0 && candTags.length > 0) {
    const matchedTags = jobTags.filter((t: string) => candTags.includes(t));
    if (matchedTags.length > 0) {
      score += 5;
      reasons.push(`Oblast: ${matchedTags.join(', ')}`);
    }
  }

  return { score: Math.min(score, 100), reasons };
}
