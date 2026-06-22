import { streamText, UIMessage, convertToModelMessages, LanguageModel } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages, model }: { messages: UIMessage[]; model: LanguageModel } = await req.json()

  const result = streamText({
    model: model,
    messages: await convertToModelMessages(messages)
  })

  return result.toUIMessageStreamResponse()
}
