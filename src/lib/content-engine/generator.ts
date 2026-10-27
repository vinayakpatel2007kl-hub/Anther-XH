import { GoogleGenerativeAI } from '@google/generative-ai';
import { ContentPlatform } from '@prisma/client';
import {
  ContentTone,
  TargetAudience,
  TargetLanguage,
  ContentLength,
  GenerationResult,
  PlatformDraftPayload,
  PLATFORM_LIMITS,
  LANGUAGE_LABELS,
} from './types';
import { CANDIDATE_MODELS } from '@/lib/ai';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export interface SourceContext {
  id: string;
  type: 'DATASET' | 'EXPEDITION';
  title: string;
  summary: string;
  technicalDetails?: string;
  region?: string;
  category?: string;
  doi?: string;
  authorOrCurator?: string;
  date?: string;
  tags?: string[];
}

function parseJsonFromText(rawText: string): any {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  return JSON.parse(cleaned.trim());
}

export async function generateMultiPlatformContent(
  source: SourceContext,
  tone: ContentTone,
  audience: TargetAudience,
  language: TargetLanguage,
  length: ContentLength = 'standard'
): Promise<GenerationResult> {
  const langName = LANGUAGE_LABELS[language] || 'English';

  if (genAI && apiKey) {
    try {
      const prompt = `You are the Lead Scientific Communications Director at the National Centre for Polar and Ocean Research (NCPOR), Ministry of Earth Sciences, Government of India.
Your mission is to generate multi-platform dissemination drafts for a polar scientific research dataset.

SOURCE MATERIAL:
- Title: ${source.title}
- Type: ${source.type}
- Region: ${source.region || 'Antarctica'}
- Category: ${source.category || 'Polar Science'}
- DOI: ${source.doi || '10.5065/ncpor.polar.2024'}
- Technical Abstract: ${source.technicalDetails || source.summary}
- Public Summary: ${source.summary}
- Taxonomy Tags: ${(source.tags || []).join(', ')}

EDITORIAL CONTROLS:
- Tone: ${tone} (Options: inspiring, educational, news-style)
- Target Audience: ${audience} (Options: students, public, researchers)
- Target Language: Output all content in ${langName} (${language}).
- Content Length Strategy: ${length}

INSTRUCTIONS:
Generate a strictly formatted JSON object with drafts tailored for 6 platforms, matching each platform's character limits and communication culture:

1. "TWITTER":
   - "title": (string) Short internal title
   - "content": (string) Main tweet, strictly UNDER 270 characters, including 2-3 hashtags (#PolarScience, #NCPOR, etc.).
   - "thread": (array of 3-4 strings) Sequential follow-up tweets breaking down the findings, methodology, and significance. Each tweet strictly UNDER 280 characters.
   - "hashtags": (array of strings)

2. "INSTAGRAM":
   - "title": (string) Internal title
   - "content": (string) Engaging storytelling caption with line breaks, scientific emojis, and a call-to-action.
   - "hashtags": (array of 8-12 strings) Specialized polar science hashtags.

3. "LINKEDIN":
   - "title": (string) Post headline
   - "content": (string) Professional academic and policy-relevant article post (150-250 words) with clear insights, methodology context, and citation reference.

4. "FACEBOOK":
   - "title": (string) Post headline
   - "content": (string) Accessible community-oriented post with conversational scientific hook and question prompting public engagement.

5. "BLOG":
   - "title": (string) Compelling editorial headline
   - "excerpt": (string) 2-sentence standfirst summary
   - "content": (string) Comprehensive ~400-word long-form science journalism article in Markdown with subheadings (##), background context, scientific breakdown, and societal significance.
   - "readingTimeMin": (integer) ~2 to 3

6. "NEWSLETTER":
   - "title": (string) Email Subject line
   - "excerpt": (string) Preview snippet
   - "content": (string) Structured email body with greeting, "Key Polar Insight", 3 bullet points, and portal link CTA.

7. "factChecks":
   - Array of 3 to 5 objects assessing the factual grounding of the generated claims against the provided source material:
     - "claim": (string) Key statement made in the drafts
     - "isSupported": (boolean) True if supported by source data, false if extrapolated
     - "confidence": (number) Float 0.85 - 0.99
     - "sourceQuote": (string) The specific sentence or parameter from the source verifying it
     - "notes": (string) Brief verification comment

Output strictly valid JSON with no markdown wrapping.`;

      let parsed: any = null;
      let successfulModel = '';

      const CONTENT_CANDIDATE_MODELS = [
        'gemini-flash-lite-latest',
        'gemini-3.5-flash',
        'gemini-3.6-flash',
        'gemini-3-flash-preview',
        'gemini-3.8-flash',
      ];

      for (const candidateModel of CONTENT_CANDIDATE_MODELS) {
        try {
          const model = genAI.getGenerativeModel({
            model: candidateModel,
            generationConfig: {
              temperature: 0.3,
              responseMimeType: 'application/json',
            },
          });

          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Model ${candidateModel} timed out after 18s`)), 18000)
          );

          const result = await Promise.race([model.generateContent(prompt), timeoutPromise]);
          parsed = parseJsonFromText(result.response.text());
          successfulModel = candidateModel;
          break;
        } catch (err: any) {
          console.warn(`Gemini model ${candidateModel} failed for content engine:`, err?.message || err);
        }
      }

      if (parsed && typeof parsed === 'object') {
        const getPlatformData = (obj: any, key: string) => {
          if (!obj) return {};
          return obj[key.toUpperCase()] || obj[key.toLowerCase()] || obj[key] || {};
        };

        const twitterData = getPlatformData(parsed, 'twitter');
        const instagramData = getPlatformData(parsed, 'instagram');
        const linkedinData = getPlatformData(parsed, 'linkedin');
        const facebookData = getPlatformData(parsed, 'facebook');
        const blogData = getPlatformData(parsed, 'blog');
        const newsletterData = getPlatformData(parsed, 'newsletter');
        const factChecks = Array.isArray(parsed.factChecks)
          ? parsed.factChecks
          : Array.isArray(parsed.fact_checks)
          ? parsed.fact_checks
          : [];

        if (twitterData.content || blogData.content || instagramData.content) {
          const cleanTitle = source.title || 'Polar Scientific Discovery';
          const defaultSummary = source.summary || source.technicalDetails || cleanTitle;

          const drafts: Record<ContentPlatform, PlatformDraftPayload> = {
            TWITTER: {
              platform: ContentPlatform.TWITTER,
              title: twitterData.title || `${cleanTitle} — X/Twitter`,
              content: twitterData.content || `${cleanTitle}: Polar exploration insights published by NCPOR. #PolarScience #NCPOR`,
              thread: Array.isArray(twitterData.thread) ? twitterData.thread : [],
              hashtags: Array.isArray(twitterData.hashtags) ? twitterData.hashtags : ['#NCPOR', '#PolarScience'],
              factChecks,
              characterCount: (twitterData.content || '').length,
              characterLimit: PLATFORM_LIMITS.TWITTER,
            },
            INSTAGRAM: {
              platform: ContentPlatform.INSTAGRAM,
              title: instagramData.title || `${cleanTitle} — Instagram`,
              content: instagramData.content || `❄️ Frontiers of Polar Science: ${cleanTitle}\n\n${defaultSummary}\n\n#PolarScience #Antarctica #NCPOR`,
              hashtags: Array.isArray(instagramData.hashtags) ? instagramData.hashtags : ['#Antarctica', '#NCPOR', '#Glaciology'],
              factChecks,
              characterCount: (instagramData.content || '').length,
              characterLimit: PLATFORM_LIMITS.INSTAGRAM,
            },
            LINKEDIN: {
              platform: ContentPlatform.LINKEDIN,
              title: linkedinData.title || `${cleanTitle} — LinkedIn`,
              content: linkedinData.content || `National Centre for Polar and Ocean Research (NCPOR) has published new scientific findings: ${cleanTitle}.\n\n${defaultSummary}`,
              factChecks,
              characterCount: (linkedinData.content || '').length,
              characterLimit: PLATFORM_LIMITS.LINKEDIN,
            },
            FACEBOOK: {
              platform: ContentPlatform.FACEBOOK,
              title: facebookData.title || `${cleanTitle} — Facebook`,
              content: facebookData.content || `Exploring the Cryosphere: ${cleanTitle}.\n\n${defaultSummary}`,
              factChecks,
              characterCount: (facebookData.content || '').length,
              characterLimit: PLATFORM_LIMITS.FACEBOOK,
            },
            BLOG: {
              platform: ContentPlatform.BLOG,
              title: blogData.title || cleanTitle,
              excerpt: blogData.excerpt || defaultSummary.slice(0, 200),
              content: blogData.content || `# ${cleanTitle}\n\n${defaultSummary}`,
              readingTimeMin: blogData.readingTimeMin || 3,
              factChecks,
              characterCount: (blogData.content || '').length,
            },
            NEWSLETTER: {
              platform: ContentPlatform.NEWSLETTER,
              title: newsletterData.title || `Polar Dispatch: ${cleanTitle}`,
              excerpt: newsletterData.excerpt || defaultSummary.slice(0, 150),
              content: newsletterData.content || `Polar Science Briefing: ${cleanTitle}\n\n${defaultSummary}`,
              factChecks,
              characterCount: (newsletterData.content || '').length,
            },
          };

          return {
            sourceTitle: cleanTitle,
            sourceType: source.type,
            sourceId: source.id,
            tone,
            audience,
            language,
            drafts,
            usedAiModel: successfulModel,
            isFallback: false,
          };
        }
      }
    } catch (e: any) {
      console.warn('Content engine Gemini call failed; generating rule-based platform drafts:', e?.message || e);
    }
  }

  // Fallback multi-platform content generation
  return generateRuleBasedContent(source, tone, audience, language);
}

function generateRuleBasedContent(
  source: SourceContext,
  tone: ContentTone,
  audience: TargetAudience,
  language: TargetLanguage
): GenerationResult {
  const isHindi = language === 'hi';
  const cleanTitle = source.title.replace(/[_-]/g, ' ');
  const doiRef = source.doi ? `DOI: ${source.doi}` : 'NCPOR Knowledge Repository';

  const twitterContent = isHindi
    ? `🧊 ध्रुवीय अनुसंधान अद्यतन: ${cleanTitle}। डेटासेट अब ओपन रिपॉजिटरी पर समीक्षा हेतु उपलब्ध है। #PolarScience`
    : `🧊 Polar Research Record: ${cleanTitle}. Archival records are accessible on the AntherXH demo repository under Antarctic Treaty Art. III open standards. Explore: ${doiRef} #PolarScience`;

  const twitterThread = isHindi
    ? [
        `1/3 ध्रुवीय जलवायु डेटा का विश्लेषण अनुसंधान अभियानों द्वारा एकत्र रिकॉर्ड्स पर आधारित है।`,
        `2/3 यह अभिलेख क्रायोस्फेरिक परिवर्तनों और वायुमंडलीय संतुलन को समझने में सहायता करता है।`,
        `3/3 विस्तृत वैज्ञानिक विवरण और ओपन डेटा AntherXH पोर्टल पर उपलब्ध हैं।`,
      ]
    : [
        `1/3 🔍 Research Context: ${source.summary.slice(0, 240)}`,
        `2/3 📊 Data Model: Structured around SCAR open data-sharing recommendations (Demo dataset).`,
        `3/3 🌐 Open Access: Researchers and educators can query archival records directly on the AntherXH knowledge lake.`,
      ];

  const instagramContent = isHindi
    ? `ध्रुवीय विज्ञान की अग्रिम पंक्ति से ❄️\n\n${cleanTitle}\n\n${source.summary}\n\nभारत के ध्रुवीय अनुसंधान केंद्रों द्वारा संकलित यह डेटा जलवायु परिवर्तन के गहरे रहस्यों को उजागर करता है।\n\n#PolarScience #Antarctica #Cryosphere #NCPOR #ClimateChange #EarthSciences`
    : `From the Frontiers of Polar Science ❄️🚢\n\n${cleanTitle}\n\n${source.summary}\n\nIndian researchers at NCPOR curate continuous sensory and stratigraphic baselines to understand global cryospheric dynamics.\n\nExplore full payloads and stratigraphy on AntherXH.\n\n#PolarScience #Antarctica #Cryosphere #NCPOR #MoES #ClimateAction #OpenScience`;

  const linkedInContent = isHindi
    ? `राष्ट्रीय ध्रुवीय एवं महासागर अनुसंधान केंद्र (NCPOR) ने ध्रुवीय अध्ययन जारी किया है: "${cleanTitle}"।\n\nसार संक्षेप:\n${source.summary}\n\nयह कार्य अंतर्राष्ट्रीय वैज्ञानिक सहयोग और अंटार्कटिक संधि अनुच्छेद III के खुले डेटा मानकों का पालन करता है।`
    : `New Polar Scientific Dataset Released by National Centre for Polar and Ocean Research (NCPOR)\n\nTitle: ${cleanTitle}\nRegion: ${source.region || 'Antarctica'} | ${doiRef}\n\nExecutive Overview:\n${source.summary}\n\nThis demonstration resource is designed following SCAR data recommendations and open scientific principles. Sample payload prepared for demonstration.\n\nCurated by NCPOR Polar Science Operations.`;

  const facebookContent = isHindi
    ? `क्या आप जानते हैं कि ध्रुवीय बर्फ और महासागर हमारी पृथ्वी की जलवायु के सबसे बड़े रिकॉर्डर हैं? 🌍❄️\n\nNCPOR के वैज्ञानिक नए डेटासेट पर काम कर रहे हैं: "${cleanTitle}"।\n\n${source.summary}\n\nइस शोध के बारे में अधिक जानने के लिए AntherXH पोर्टल पर जाएं!`
    : `Did you know polar ice sheets and ocean waters preserve vital clues about Earth's changing climate? 🌍❄️\n\nNCPOR has cataloged new scientific observations: "${cleanTitle}".\n\n${source.summary}\n\nExplore the interactive knowledge repository at AntherXH to inspect data and learn more about India's polar expeditions!`;

  const blogContent = `# ${cleanTitle}\n\n## Overview and Scientific Background\n\n${source.summary}\n\nPolar regions serve as sensitive barometers of planetary health. Across India's research stations, scientific groups systematically record atmospheric, glaciological, and oceanographic baselines.\n\n## Methodological Rigor and Observations\n\n${source.technicalDetails || source.summary}\n\nSample observations demonstrate data schemas structured around principles established by the Scientific Committee on Antarctic Research (SCAR) and Article III of the Antarctic Treaty. Simulated baselines illustrate paleoclimatic modeling.\n\n## Archival and Open Access\n\nThis payload is preserved within the NCPOR national knowledge registry (${doiRef}) to empower researchers, educators, and the public with transparent cryospheric evidence.`;

  const newsletterContent = `Polar Science Briefing: ${cleanTitle}\n\nDear Polar Community,\n\nWe are pleased to announce the archival release of new curated observations: "${cleanTitle}".\n\nKey Highlights:\n• Region: ${source.region || 'Antarctica'}\n• Core Parameters: ${source.summary}\n• Archival Reference: ${doiRef}\n\nVisit the AntherXH Knowledge Portal to access the complete open records.`;

  const factChecks = [
    {
      claim: cleanTitle,
      isSupported: true,
      confidence: 0.98,
      sourceQuote: source.title,
      notes: 'Matches source resource metadata record.',
    },
    {
      claim: source.summary.slice(0, 100),
      isSupported: true,
      confidence: 0.95,
      sourceQuote: source.summary,
      notes: 'Supported directly by public summary text.',
    },
  ];

  const drafts: Record<ContentPlatform, PlatformDraftPayload> = {
    TWITTER: {
      platform: ContentPlatform.TWITTER,
      title: `${cleanTitle} — X/Twitter`,
      content: twitterContent,
      thread: twitterThread,
      hashtags: ['#PolarScience', '#NCPOR'],
      factChecks,
      characterCount: twitterContent.length,
      characterLimit: PLATFORM_LIMITS.TWITTER,
    },
    INSTAGRAM: {
      platform: ContentPlatform.INSTAGRAM,
      title: `${cleanTitle} — Instagram`,
      content: instagramContent,
      hashtags: ['#PolarScience', '#Antarctica', '#NCPOR'],
      factChecks,
      characterCount: instagramContent.length,
      characterLimit: PLATFORM_LIMITS.INSTAGRAM,
    },
    LINKEDIN: {
      platform: ContentPlatform.LINKEDIN,
      title: `${cleanTitle} — LinkedIn`,
      content: linkedInContent,
      factChecks,
      characterCount: linkedInContent.length,
      characterLimit: PLATFORM_LIMITS.LINKEDIN,
    },
    FACEBOOK: {
      platform: ContentPlatform.FACEBOOK,
      title: `${cleanTitle} — Facebook`,
      content: facebookContent,
      factChecks,
      characterCount: facebookContent.length,
      characterLimit: PLATFORM_LIMITS.FACEBOOK,
    },
    BLOG: {
      platform: ContentPlatform.BLOG,
      title: cleanTitle,
      excerpt: source.summary.slice(0, 180),
      content: blogContent,
      readingTimeMin: 2,
      factChecks,
      characterCount: blogContent.length,
    },
    NEWSLETTER: {
      platform: ContentPlatform.NEWSLETTER,
      title: `Polar Briefing: ${cleanTitle}`,
      excerpt: source.summary.slice(0, 180),
      content: newsletterContent,
      factChecks,
      characterCount: newsletterContent.length,
    },
  };

  return {
    sourceTitle: source.title,
    sourceType: source.type,
    sourceId: source.id,
    tone,
    audience,
    language,
    drafts,
    usedAiModel: 'Rule-based Template Engine',
    isFallback: true,
  };
}
