import { streamText, UIMessage, convertToModelMessages } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: 'openai/gpt-4.1-nano',
    messages: await convertToModelMessages(messages)
  })

  return result.toUIMessageStreamResponse()
}
