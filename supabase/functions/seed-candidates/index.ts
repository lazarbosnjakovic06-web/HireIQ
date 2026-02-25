import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const CANDIDATES = [
  {
    email: 'marko.petrovic@matchwork.rs', password: 'Marko2026!',
    profile: { full_name: 'Marko Petrović', location: 'Belgrade, Serbia', seniority: 'senior', years_experience: 8, education: 'MSc Computer Science', about: 'Full-stack developer with 8 years of experience in enterprise applications.', linkedin: 'https://linkedin.com/in/markopetrovic', github: 'https://github.com/markodev', remote_pref: 'remote', relocation: false, job_type_pref: 'full-time', desired_positions: ['Senior Frontend Developer', 'Tech Lead'], desired_tags: ['frontend', 'backend', 'fullstack'], min_salary: 4000 },
    skills: [
      { skill: 'React', level: 'advanced' }, { skill: 'TypeScript', level: 'advanced' }, { skill: 'Node.js', level: 'advanced' },
      { skill: 'PostgreSQL', level: 'intermediate' }, { skill: 'Docker', level: 'intermediate' }, { skill: 'AWS', level: 'intermediate' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }],
  },
  {
    email: 'ana.jovanovic@matchwork.rs', password: 'Ana2026!',
    profile: { full_name: 'Ana Jovanović', location: 'Novi Sad, Serbia', seniority: 'mid', years_experience: 4, education: 'BSc Software Engineering', about: 'Backend developer passionate about scalable systems and data pipelines.', linkedin: 'https://linkedin.com/in/anajovanovic', remote_pref: 'hybrid', relocation: true, job_type_pref: 'full-time', desired_positions: ['Backend Developer', 'Data Engineer'], desired_tags: ['backend', 'data'], min_salary: 2500 },
    skills: [
      { skill: 'Python', level: 'advanced' }, { skill: 'Django', level: 'advanced' }, { skill: 'PostgreSQL', level: 'advanced' },
      { skill: 'Redis', level: 'intermediate' }, { skill: 'Kafka', level: 'beginner' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }, { language: 'German', proficiency: 'conversational' }],
  },
  {
    email: 'nikola.stojanovic@matchwork.rs', password: 'Nikola2026!',
    profile: { full_name: 'Nikola Stojanović', location: 'Niš, Serbia', seniority: 'junior', years_experience: 1, education: 'BSc Information Technology', about: 'Recent graduate eager to learn and grow in frontend development.', github: 'https://github.com/nikoladev', remote_pref: 'onsite', relocation: true, job_type_pref: 'full-time', desired_positions: ['Junior Frontend Developer', 'Junior Web Developer'], desired_tags: ['frontend'], min_salary: 800 },
    skills: [
      { skill: 'HTML/CSS', level: 'intermediate' }, { skill: 'JavaScript', level: 'intermediate' }, { skill: 'React', level: 'beginner' },
      { skill: 'Git', level: 'beginner' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'conversational' }],
  },
  {
    email: 'jelena.milic@matchwork.rs', password: 'Jelena2026!',
    profile: { full_name: 'Jelena Milić', location: 'Zagreb, Croatia', seniority: 'senior', years_experience: 10, education: 'MSc Data Science', about: 'Data scientist and ML engineer with experience in NLP and recommendation systems.', linkedin: 'https://linkedin.com/in/jelenamilic', portfolio: 'https://jelena-ml.dev', remote_pref: 'remote', relocation: false, job_type_pref: 'full-time', desired_positions: ['ML Engineer', 'Data Scientist', 'AI Lead'], desired_tags: ['data', 'ai', 'backend'], min_salary: 5000 },
    skills: [
      { skill: 'Python', level: 'advanced' }, { skill: 'TensorFlow', level: 'advanced' }, { skill: 'PyTorch', level: 'advanced' },
      { skill: 'SQL', level: 'advanced' }, { skill: 'Spark', level: 'intermediate' }, { skill: 'Kubernetes', level: 'intermediate' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }, { language: 'Croatian', proficiency: 'native' }],
  },
  {
    email: 'stefan.djordjevic@matchwork.rs', password: 'Stefan2026!',
    profile: { full_name: 'Stefan Đorđević', location: 'Belgrade, Serbia', seniority: 'mid', years_experience: 3, education: 'BSc Computer Science', about: 'Mobile and frontend developer with a keen eye for UI/UX design.', github: 'https://github.com/stefandev', remote_pref: 'hybrid', relocation: false, job_type_pref: 'full-time', desired_positions: ['Frontend Developer', 'Mobile Developer'], desired_tags: ['frontend', 'mobile'], min_salary: 2000 },
    skills: [
      { skill: 'React', level: 'advanced' }, { skill: 'React Native', level: 'intermediate' }, { skill: 'TypeScript', level: 'intermediate' },
      { skill: 'Figma', level: 'intermediate' }, { skill: 'Tailwind CSS', level: 'advanced' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }],
  },
  {
    email: 'milica.nikolic@matchwork.rs', password: 'Milica2026!',
    profile: { full_name: 'Milica Nikolić', location: 'Ljubljana, Slovenia', seniority: 'mid', years_experience: 5, education: 'BSc Computer Engineering', about: 'DevOps engineer focused on cloud infrastructure and CI/CD automation.', linkedin: 'https://linkedin.com/in/milicanikolic', remote_pref: 'remote', relocation: false, job_type_pref: 'full-time', desired_positions: ['DevOps Engineer', 'Cloud Engineer', 'SRE'], desired_tags: ['devops', 'backend'], min_salary: 3500 },
    skills: [
      { skill: 'AWS', level: 'advanced' }, { skill: 'Terraform', level: 'advanced' }, { skill: 'Docker', level: 'advanced' },
      { skill: 'Kubernetes', level: 'advanced' }, { skill: 'Python', level: 'intermediate' }, { skill: 'Linux', level: 'advanced' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }, { language: 'Slovenian', proficiency: 'conversational' }],
  },
  {
    email: 'lazar.pavlovic@matchwork.rs', password: 'Lazar2026!',
    profile: { full_name: 'Lazar Pavlović', location: 'Kragujevac, Serbia', seniority: 'junior', years_experience: 2, education: 'BSc Electrical Engineering', about: 'Embedded systems enthusiast transitioning to backend web development.', github: 'https://github.com/lazardev', remote_pref: 'onsite', relocation: true, job_type_pref: 'full-time', desired_positions: ['Backend Developer', 'Junior Software Engineer'], desired_tags: ['backend'], min_salary: 1000 },
    skills: [
      { skill: 'C/C++', level: 'advanced' }, { skill: 'Python', level: 'intermediate' }, { skill: 'Java', level: 'intermediate' },
      { skill: 'Git', level: 'intermediate' }, { skill: 'SQL', level: 'beginner' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'conversational' }],
  },
  {
    email: 'ivana.ilic@matchwork.rs', password: 'Ivana2026!',
    profile: { full_name: 'Ivana Ilić', location: 'Belgrade, Serbia', seniority: 'senior', years_experience: 7, education: 'MSc Software Engineering', about: 'QA lead with experience in test automation, performance testing, and team management.', linkedin: 'https://linkedin.com/in/ivanailic', remote_pref: 'hybrid', relocation: false, job_type_pref: 'full-time', desired_positions: ['QA Lead', 'Test Automation Engineer', 'SDET'], desired_tags: ['qa', 'backend'], min_salary: 3000 },
    skills: [
      { skill: 'Selenium', level: 'advanced' }, { skill: 'Cypress', level: 'advanced' }, { skill: 'Java', level: 'intermediate' },
      { skill: 'JavaScript', level: 'intermediate' }, { skill: 'Postman', level: 'advanced' }, { skill: 'JMeter', level: 'intermediate' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }],
  },
  {
    email: 'dusan.todorovic@matchwork.rs', password: 'Dusan2026!',
    profile: { full_name: 'Dušan Todorović', location: 'Subotica, Serbia', seniority: 'mid', years_experience: 4, education: 'BSc Information Systems', about: 'Full-stack Java developer with strong Spring Boot and Angular skills.', github: 'https://github.com/dusandev', remote_pref: 'remote', relocation: true, job_type_pref: 'full-time', desired_positions: ['Java Developer', 'Full-stack Developer'], desired_tags: ['backend', 'fullstack'], min_salary: 2500 },
    skills: [
      { skill: 'Java', level: 'advanced' }, { skill: 'Spring Boot', level: 'advanced' }, { skill: 'Angular', level: 'intermediate' },
      { skill: 'PostgreSQL', level: 'intermediate' }, { skill: 'Docker', level: 'intermediate' }, { skill: 'REST APIs', level: 'advanced' },
    ],
    languages: [{ language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }, { language: 'Hungarian', proficiency: 'conversational' }],
  },
  {
    email: 'maja.vukovic@matchwork.rs', password: 'Maja2026!',
    profile: { full_name: 'Maja Vuković', location: 'Podgorica, Montenegro', seniority: 'junior', years_experience: 1, education: 'BSc Computer Science', about: 'Aspiring UX designer and frontend developer with a passion for accessibility.', portfolio: 'https://majavukovic.design', remote_pref: 'remote', relocation: true, job_type_pref: 'part-time', desired_positions: ['UX Designer', 'Frontend Developer'], desired_tags: ['frontend', 'design'], min_salary: 700 },
    skills: [
      { skill: 'HTML/CSS', level: 'advanced' }, { skill: 'JavaScript', level: 'intermediate' }, { skill: 'Figma', level: 'advanced' },
      { skill: 'React', level: 'beginner' }, { skill: 'Accessibility', level: 'intermediate' },
    ],
    languages: [{ language: 'Montenegrin', proficiency: 'native' }, { language: 'Serbian', proficiency: 'native' }, { language: 'English', proficiency: 'fluent' }],
  },
]

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const results = []

  for (const c of CANDIDATES) {
    try {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: c.email,
        password: c.password,
        email_confirm: true,
      })

      if (error) {
        results.push({ name: c.profile.full_name, email: c.email, error: error.message })
        continue
      }

      const userId = data.user.id

      // Assign candidate role
      await supabaseAdmin.from('user_roles').insert({ user_id: userId, role: 'candidate' })

      // Update profile (created by trigger)
      await supabaseAdmin.from('profiles').update({
        full_name: c.profile.full_name,
        location: c.profile.location,
        seniority: c.profile.seniority,
        years_experience: c.profile.years_experience,
        education: c.profile.education,
        about: c.profile.about,
        linkedin: c.profile.linkedin || '',
        github: c.profile.github || '',
        portfolio: c.profile.portfolio || '',
        remote_pref: c.profile.remote_pref,
        relocation: c.profile.relocation,
        job_type_pref: c.profile.job_type_pref,
        desired_positions: c.profile.desired_positions,
        desired_tags: c.profile.desired_tags,
        min_salary: c.profile.min_salary,
      }).eq('id', userId)

      // Insert skills
      if (c.skills.length > 0) {
        await supabaseAdmin.from('candidate_skills').insert(
          c.skills.map(s => ({ candidate_id: userId, skill: s.skill, level: s.level }))
        )
      }

      // Insert languages
      if (c.languages.length > 0) {
        await supabaseAdmin.from('candidate_languages').insert(
          c.languages.map(l => ({ candidate_id: userId, language: l.language, proficiency: l.proficiency }))
        )
      }

      results.push({ name: c.profile.full_name, email: c.email, success: true })
    } catch (e) {
      results.push({ name: c.profile.full_name, email: c.email, error: String(e) })
    }
  }

  return new Response(JSON.stringify({
    message: 'Candidate accounts seeded',
    results,
    credentials: CANDIDATES.map(c => ({ name: c.profile.full_name, email: c.email, password: c.password })),
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
