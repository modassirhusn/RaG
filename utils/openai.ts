import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { SupabaseHybridSearch } from '@langchain/community/retrievers/supabase';
import { createClient } from '@supabase/supabase-js';
import { SupabaseVectorStore } from '@langchain/community/vectorstores/supabase';

export const client = createClient(
  'https://pmljpvyexexxszqqmaoe.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtbGpwdnlleGV4eHN6cXFtYW9lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzkyOTczNTUsImV4cCI6MjA1NDg3MzM1NX0.ptYF1PV-pRrRDttCbqBfgPtobASF7w0_PLNd95Bx8jY'
);

console.log('Supabase client created successfully.');

const googleEmbeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: 'AIzaSyC-A6NLKPMwAZihZy-fcJnNGKwQ1GGVcGs',
});

export function createRetriever() {
  const retriever = new SupabaseHybridSearch(googleEmbeddings, {
    client,
    similarityK: 3,
    keywordK: 2,
    tableName: 'documents',
    similarityQueryName: 'match_documents',
    keywordQueryName: 'kw_match_documents',
  });

  console.log('Supabase Hybrid Search Retriever initialized successfully.');
  return retriever;
}

export const vectorStore = new SupabaseVectorStore(googleEmbeddings, {
  client: client,
  tableName: 'documents',
  queryName: 'match_documents',
});
