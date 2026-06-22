'use client'

import Main from '@/components/main'
import {
  PromptInput,
  PromptInputBody,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  PromptInputSelect,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputSelectContent,
  PromptInputSelectItem
} from '@/components/ai-elements/prompt-input'
import { useState } from 'react'
import { useChat } from '@ai-sdk/react'
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton
} from '@/components/ai-elements/conversation'
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message'
import { models } from '@/models'
import { LanguageModel } from 'ai'
import { toast } from 'sonner'
import { MessageCircleIcon } from 'lucide-react'

const Page = () => {
  const [model, setModel] = useState<LanguageModel>(models[0])
  const [text, setText] = useState<string>('')
  const { messages, status, sendMessage, stop } = useChat({
    onError: (error) => {
      toast.error(error.message)
    }
  })

  const handleSubmit = (message: PromptInputMessage) => {
    const hasText = Boolean(message.text)
    if (!hasText) {
      return
    }
    sendMessage(
      {
        text: message.text
      },
      {
        body: {
          model: model
        }
      }
    )
    setText('')
  }

  return (
    <Main className="max-w-3xl mx-auto w-full p-2">
      <div className="flex flex-col h-full">
        <Conversation className="flex-1">
          {messages.length === 0 && (
            <ConversationEmptyState
              icon={<MessageCircleIcon className="size-12" />}
              title="No messages yet"
              description="Start a conversation to see messages here"
            />
          )}
          <ConversationContent className="scrollbar-hidden">
            {messages.map((message) => (
              <Message from={message.role} key={message.id}>
                <MessageContent>
                  {message.parts.map((part, i) => {
                    switch (part.type) {
                      case 'text':
                        return (
                          <MessageResponse mode="streaming" key={`${message.id}-${i}`}>
                            {part.text}
                          </MessageResponse>
                        )
                      default:
                        return null
                    }
                  })}
                </MessageContent>
              </Message>
            ))}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
        <PromptInput onSubmit={handleSubmit}>
          <PromptInputBody>
            <PromptInputTextarea onChange={(e) => setText(e.target.value)} value={text} />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputSelect
                onValueChange={(value) => {
                  setModel(value)
                }}
                value={model as string}
              >
                <PromptInputSelectTrigger>
                  <PromptInputSelectValue />
                </PromptInputSelectTrigger>
                <PromptInputSelectContent side="top" position="popper" className="p-2">
                  {models.map((model) => (
                    <PromptInputSelectItem key={model as string} value={model as string}>
                      {model as string}
                    </PromptInputSelectItem>
                  ))}
                </PromptInputSelectContent>
              </PromptInputSelect>
            </PromptInputTools>
            <PromptInputSubmit
              disabled={!text && !status}
              status={status}
              onClick={status === 'streaming' ? stop : undefined}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </Main>
  )
}

export default Page
