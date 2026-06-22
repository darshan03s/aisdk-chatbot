import { GatewayInternalServerError } from '@ai-sdk/gateway'
import { streamText, UIMessage, convertToModelMessages, LanguageModel, RetryError } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages, model }: { messages: UIMessage[]; model: LanguageModel } = await req.json()

  const result = streamText({
    abortSignal: req.signal,
    model: model,
    messages: await convertToModelMessages(messages)
  })

  return result.toUIMessageStreamResponse({
    onError: (error) => {
      if (error instanceof GatewayInternalServerError) {
        switch (error.statusCode) {
          case 403:
            return 'Free tier does not support this model'
          default:
            return 'Something went wrong'
        }
      }
      if (error instanceof RetryError) {
        return 'Free tier requests on this model are rate-limited'
      }
      return 'Something went wrong'
    }
  })
}
