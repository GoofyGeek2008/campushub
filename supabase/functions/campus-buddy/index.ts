import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const allowedModels = new Set([
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
]);

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Sign in to use CampusBuddy.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-4-hydrogen';
  if (!supabaseUrl || !supabaseAnonKey || !geminiApiKey) {
    return jsonResponse({ error: 'CampusBuddy is not configured on the server.' }, 500);
  }
  if (!allowedModels.has(model)) {
    return jsonResponse({ error: 'GEMINI_MODEL must be a supported Hydrogen or Flash model.' }, 500);
  }

  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
  }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > 2000) {
    return jsonResponse({ error: 'Enter a message of 1–2000 characters.' }, 400);
  }
  const history = Array.isArray(body.history)
    ? body.history.slice(-8).filter((entry): entry is { sender: string; text: string } =>
        Boolean(entry && typeof entry === 'object'
          && ['user', 'assistant'].includes((entry as { sender?: string }).sender || '')
          && typeof (entry as { text?: unknown }).text === 'string'
          && ((entry as { text: string }).text.length <= 2000))
      )
    : [];

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: authError } = await supabase.auth.getUser();
  if (authError || !userData.user) return jsonResponse({ error: 'Your session is invalid. Sign in again.' }, 401);

  const { data: allowed, error: rateError } = await supabase.rpc('consume_campusbuddy_request');
  if (rateError) return jsonResponse({ error: 'CampusBuddy could not check its usage limit.' }, 500);
  if (!allowed) return jsonResponse({ error: 'You have reached the CampusBuddy message limit. Try again in a minute.' }, 429);

  const [profileResult, opportunityResult, peopleResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('course,semester,interests,interest_tags,long_term_goal')
      .eq('id', userData.user.id)
      .single(),
    supabase
      .from('opportunities')
      .select('id,title,org,type,niche,description,required_skills,campus,deadline,ends_at,prize_pool')
      .gt('ends_at', new Date().toISOString())
      .order('deadline', { ascending: true })
      .limit(40),
    supabase.rpc('get_discoverable_profiles'),
  ]);
  if (profileResult.error) return jsonResponse({ error: 'Could not load your profile for CampusBuddy.' }, 500);
  if (opportunityResult.error) return jsonResponse({ error: 'Could not load campus opportunities.' }, 500);
  if (peopleResult.error) return jsonResponse({ error: 'Could not load discoverable students.' }, 500);

  const opportunities = (opportunityResult.data || []).map((opportunity: {
    id: string;
    title: string;
    org: string;
    description: string;
    required_skills: string[];
    niche: string[];
  }) => ({
    ...opportunity,
    title: opportunity.title.slice(0, 120),
    org: opportunity.org.slice(0, 120),
    description: opportunity.description.slice(0, 600),
    required_skills: (opportunity.required_skills || []).slice(0, 12),
    niche: (opportunity.niche || []).slice(0, 8),
  }));
  const people = (peopleResult.data || []).slice(0, 100).map((person: {
    id: string;
    course: string;
    semester: string;
    interests: string[];
  }) => ({
    id: person.id,
    course: person.course,
    semester: person.semester,
    interests: person.interests,
  }));
  const profile = profileResult.data;
  const context = JSON.stringify({
    student: {
      course: profile.course,
      semester: profile.semester,
      interests: profile.interests,
      interestTags: (profile.interest_tags || []).slice(0, 20),
      goal: (profile.long_term_goal || '').slice(0, 500),
    },
    opportunities,
    discoverableStudents: people,
  });
  const contents = [
    ...history.map((entry) => ({
      role: entry.sender === 'assistant' ? 'model' : 'user',
      parts: [{ text: entry.text }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  let geminiResponse: Response;
  try {
    geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': geminiApiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `You are CampusBuddy, a concise campus opportunity and peer-discovery assistant. Use only the supplied JSON data. Do not invent opportunities, deadlines, people, or facts. Match IDs only when relevant to the user's request. If the user asks for people, select from discoverableStudents; never expose or infer contact details in your reply. Return JSON with reply (brief plain text), opportunityIds (array of supplied IDs), and personIds (array of supplied IDs). Context: ${context}`,
            }],
          },
          contents,
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                reply: { type: 'STRING' },
                opportunityIds: { type: 'ARRAY', items: { type: 'STRING' } },
                personIds: { type: 'ARRAY', items: { type: 'STRING' } },
              },
              required: ['reply', 'opportunityIds', 'personIds'],
            },
            temperature: 0.4,
            maxOutputTokens: 700,
          },
        }),
      },
    );
  } catch {
    return jsonResponse({ error: 'Gemini could not be reached. Please try again.' }, 502);
  }

  if (!geminiResponse.ok) {
    console.error('Gemini API request failed with status:', geminiResponse.status);
    return jsonResponse({ error: 'Gemini could not answer right now. Please try again.' }, 502);
  }

  let result: { reply: string; opportunityIds: string[]; personIds: string[] };
  try {
    const responseBody = await geminiResponse.json();
    const candidateText = responseBody.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('');
    const parsed = JSON.parse(candidateText);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.reply !== 'string') {
      throw new Error('Invalid Gemini response shape.');
    }
    result = {
      reply: parsed.reply,
      opportunityIds: Array.isArray(parsed.opportunityIds)
        ? parsed.opportunityIds.filter((id: unknown): id is string => typeof id === 'string')
        : [],
      personIds: Array.isArray(parsed.personIds)
        ? parsed.personIds.filter((id: unknown): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return jsonResponse({ error: 'Gemini returned an unreadable response. Please try again.' }, 502);
  }

  const opportunityById = new Map(opportunities.map((opportunity: { id: string }) => [opportunity.id, opportunity]));
  const peopleById = new Map((peopleResult.data || []).map((person: { id: string }) => [person.id, person]));
  const selectedOpportunities = (Array.isArray(result.opportunityIds) ? result.opportunityIds : [])
    .map((id) => opportunityById.get(id))
    .filter(Boolean);
  const selectedPeople = (Array.isArray(result.personIds) ? result.personIds : [])
    .map((id) => peopleById.get(id))
    .filter(Boolean)
    .map((person: {
      id: string;
      full_name: string;
      course: string;
      semester: string;
      interests: string[];
      contact_link: string | null;
      linkedin_url: string | null;
      instagram_url: string | null;
    }) => ({
      ...person,
      groups: (person.interests || []).map((group) => group.charAt(0).toUpperCase() + group.slice(1)),
    }));

  return jsonResponse({
    text: typeof result.reply === 'string' ? result.reply.slice(0, 1200) : 'I could not find a useful answer.',
    opportunities: selectedOpportunities,
    people: selectedPeople,
  });
});
