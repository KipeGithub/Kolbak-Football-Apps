import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendMatches = async () => {
        try {
          const liveMatches = await prisma.match.findMany({
            where: {
              status: { in: ['LIVE', 'SCHEDULED', 'FINISHED'] },
            },
            include: {
              homeTeam: true,
              awayTeam: true,
              venue: true,
              gameweek: true,
              goals: {
                include: {
                  scorer: true,
                  assist: true,
                  scoringTeam: true,
                },
                orderBy: { minute: 'asc' },
              },
            },
            orderBy: { scheduledAt: 'asc' },
          });

          const data = `data: ${JSON.stringify(liveMatches)}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch (e) {
          console.error('SSE Live Stream error:', e);
        }
      };

      // Initial send
      await sendMatches();

      // Interval pulse every 3 seconds for live monitoring
      const interval = setInterval(sendMatches, 3000);

      req.signal.addEventListener('abort', () => {
        clearInterval(interval);
        try {
          controller.close();
        } catch (err) {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
