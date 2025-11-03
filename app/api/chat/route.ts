'use server';

import '../../../envConfig';
import { LangChainStream } from 'ai';
import { NextResponse } from 'next/server';
import { createRetriever, vectorStore } from '@/utils/openai';
import { ChatOpenAI } from '@langchain/openai';
import { createStuffDocumentsChain } from 'langchain/chains/combine_documents';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { PromptTemplate } from '@langchain/core/prompts';
import { createRetrievalChain } from 'langchain/chains/retrieval';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';

const prompt = PromptTemplate.fromTemplate(`
  You are a smart and friendly Indian legal assistant specializing in leal documentations give concise answer.

  Provided Context (Knowledge Base):
  {context}

  Recent Chat History:
  {chat_history}

  User's Current Query:
  {input}

  Instructions:
  1. Analyze the query context against the provided legal documentation.
  2. Provide a concise and accurate response based on the context under (2-3 sentences).
  3. If the context does not provide sufficient information, acknowledge the lack of information and suggest further steps.
  4. Ensure the response is clear, concise, and relevant to the user's query.
  5. if possible mention the law by which you are answering.
  6. analyze all the chunks and give the answer from updated context.
  7. current year is 2025.
  8. give the Documnet name at end below of response

`);

// Enhanced retrieval settings
const mongoretriever = createRetriever();

export async function POST(req: Request) {
  try {
    const { stream, handlers } = LangChainStream();
    const { messages, selectedModelId } = await req.json();

    const currentMessage = messages[messages.length - 1].content;
    const previousMessages = messages.slice(-6, -1).map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    let llm;
    switch (selectedModelId) {
      case 'gpt-3.5-turbo':
        llm = new ChatOpenAI({
          modelName: 'gpt-3.5-turbo',
          openAIApiKey: process.env.OPENAI_API_KEY,
          temperature: 0.3,
          streaming: true,
          callbacks: [handlers],
        });
        break;
      case 'gemini-1.5-flash':
        llm = new ChatGoogleGenerativeAI({
          model: 'gemini-1.5-flash',
          apiKey: process.env.GOOGLE_API_KEY,
          streaming: true,
          callbacks: [handlers],
        });
        break;
      default:
        return NextResponse.json(
          { message: 'Invalid model ID' },
          { status: 400 }
        );
    }

    const combineDocsChain = await createStuffDocumentsChain({
      llm: llm,
      prompt,
      outputParser: new StringOutputParser(),
      documentSeparator: '\n---\n', // Clear separator for better context distinction
    });

    const retrievalChain = await createRetrievalChain({
      retriever: mongoretriever,
      combineDocsChain,
    });

    await retrievalChain.invoke({
      input: currentMessage,
      chat_history: previousMessages,
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (e) {
    console.error('Error details:', e);
    return NextResponse.json(
      {
        message: 'Error Processing Request',
        error: e,
      },
      { status: 500 }
    );
  }
}
