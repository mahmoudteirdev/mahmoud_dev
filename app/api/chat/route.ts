import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type UIMessage,
} from 'ai';
import { z } from 'zod';
import { metric } from '@vercel/functions';
import { verifyHumanRequest } from '@/lib/security/botid';
import { apiRateLimit, isRateLimitingConfigured } from '@/lib/ratelimit';
import {
  answerPortfolioLocally,
  buildPortfolioSystemPrompt,
  getPortfolioSnapshot,
} from '@/lib/ai/portfolio-context';

export const maxDuration = 30;

function extractLastUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role === 'user' && Array.isArray(msg.parts)) {
      const text = msg.parts
        .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
        .map((p) => p.text)
        .join(' ')
        .trim();
      if (text) return text;
    }
  }
  return 'Give me an overview of Mahmoud Teir and his projects.';
}

async function writeLocalTextStream(
  writer: { write: (chunk: any) => void },
  answer: string
) {
  const textId = generateId();
  writer.write({ type: 'text-start', id: textId });
  const words = answer.split(/(\s+)/);
  for (const chunk of words) {
    if (chunk) {
      writer.write({ type: 'text-delta', id: textId, delta: chunk });
    }
  }
  writer.write({ type: 'text-end', id: textId });
}

export async function POST(req: Request) {
  const startedAt = performance.now();
  let mode: 'gateway' | 'fallback' = 'fallback';
  let outcome = 'error';

  try {
    // 1. BotID Protection
    const botCheck = await verifyHumanRequest();
    if (!botCheck.allowed) {
      outcome = 'bot_blocked';
      return Response.json({ error: 'Access denied' }, { status: 403 });
    }

    // 2. Rate Limiting
    if (isRateLimitingConfigured) {
      const ip =
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1';
      const { success } = await apiRateLimit.limit(`chat:${ip}`);
      if (!success) {
        outcome = 'rate_limited';
        return Response.json(
          { error: 'Too many requests. Please slow down.' },
          { status: 429 }
        );
      }
    }

    const body = await req.json().catch(() => null);
    const messages = Array.isArray(body?.messages)
      ? (body.messages as UIMessage[])
      : null;

    if (!messages || messages.length === 0) {
      outcome = 'validation_error';
      return Response.json({ error: 'Messages array is required.' }, { status: 400 });
    }

    const snapshot = await getPortfolioSnapshot();
    const lastUserText = extractLastUserText(messages);
    const hasGatewayAuth = Boolean(
      process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN
    );

    const tools = {
      searchProjects: tool({
        description:
          'Search Mahmoud Teir portfolio projects by keyword, technology tag, or domain.',
        inputSchema: z.object({
          query: z
            .string()
            .optional()
            .describe('Optional keyword or tag to filter projects'),
        }),
        execute: async ({ query }) => {
          const q = (query || '').trim().toLowerCase();
          const matched = q
            ? snapshot.projects.filter((p) =>
                `${p.title} ${p.description} ${p.tags.join(' ')}`
                  .toLowerCase()
                  .includes(q)
              )
            : snapshot.projects;
          return {
            count: matched.length,
            projects: matched.slice(0, 8),
          };
        },
      }),
      getSkillsByCategory: tool({
        description:
          'List verified technical skills from Mahmoud Teir Neon PostgreSQL stack, optionally filtered by category.',
        inputSchema: z.object({
          category: z
            .string()
            .optional()
            .describe('Optional category such as Frontend, Backend, Tools, DevOps, AI, Data'),
        }),
        execute: async ({ category }) => {
          const cat = (category || '').trim().toLowerCase();
          const filtered = cat
            ? snapshot.skills.filter((s) => s.category.toLowerCase().includes(cat))
            : snapshot.skills;
          return {
            total: filtered.length,
            skills: filtered,
          };
        },
      }),
      getProfileAndExperience: tool({
        description:
          'Retrieve Mahmoud Teir biography, education, work experience, CV endpoint, and verified contact links.',
        inputSchema: z.object({}),
        execute: async () => ({
          name: snapshot.ownerName,
          bio: snapshot.bio,
          email: snapshot.email,
          githubUrl: snapshot.githubUrl,
          linkedinUrl: snapshot.linkedinUrl,
          cvUrl: snapshot.cvAvailable ? '/api/download-cv' : null,
          experiences: snapshot.experiences,
        }),
      }),
    };

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        writer.write({ type: 'start', messageId: generateId() });

        if (hasGatewayAuth) {
          try {
            const modelId =
              process.env.AI_GATEWAY_MODEL || 'google/gemini-2.5-flash';
            const result = streamText({
              model: modelId,
              system: buildPortfolioSystemPrompt(snapshot),
              messages: await convertToModelMessages(messages),
              stopWhen: isStepCount(4),
              tools,
            });

            const uiStream = toUIMessageStream({
              stream: result.stream,
              tools,
              sendStart: false,
              sendFinish: false,
            });

            const reader = uiStream.getReader();
            let emittedOutput = false;
            let encounteredError = false;

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              if (value.type === 'error') {
                encounteredError = true;
                break;
              }
              if (value.type === 'text-delta' || value.type === 'tool-input-available') {
                emittedOutput = true;
              }
              writer.write(value);
            }

            if (!encounteredError && emittedOutput) {
              mode = 'gateway';
              outcome = 'success';
              writer.write({ type: 'finish', finishReason: 'stop' });
              return;
            }
          } catch (gatewayErr) {
            console.warn(
              'AI Gateway stream unavailable, using DB-grounded fallback:',
              gatewayErr
            );
          }
        }

        mode = 'fallback';
        outcome = 'success';
        const fallbackText = answerPortfolioLocally(lastUserText, snapshot);
        await writeLocalTextStream(writer, fallbackText);
        writer.write({ type: 'finish', finishReason: 'stop' });
      },
      onError: () => 'Unable to process request right now.',
    });

    return createUIMessageStreamResponse({ stream });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    metric('ai_chat.requests', 1, { mode, outcome });
    metric('ai_chat.duration_ms', Math.round(performance.now() - startedAt), {
      mode,
      outcome,
    });
  }
}
