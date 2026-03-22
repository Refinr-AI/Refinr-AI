import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.action === 'process_text') {
    handleTextProcessing(request.text, request.mode)
      .then(result => sendResponse({ success: true, result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // keep channel open for async
  }
});

interface StorageData {
  apiKey?: string; 
  apiProvider?: string; 
  grammarPrompt?: string; 
  rephrasePrompt?: string; 
}

async function handleTextProcessing(text: string, mode: 'grammar' | 'rephrase') {
  const data = await chrome.storage.local.get([
    'apiKey',
    'apiProvider',
    'grammarPrompt',
    'rephrasePrompt',
  ]) as StorageData;

  const apiKey = data.apiKey;
  if (!apiKey) {
    throw new Error(
      'API key not set. Click the Refinr AI icon and add your key in Settings.'
    );
  }

  const provider = data.apiProvider || 'openai';

  const defaultGrammarPrompt =
    'Fix the grammar of the following text. Return ONLY the corrected text, nothing else. Do not add any explanation or quotes around the text.';
  const defaultRephrasePrompt =
    'Rephrase the following text to make it clearer and more professional. Return ONLY the rephrased text, nothing else. Do not add any explanation or quotes around the text.';

  const systemPrompt =
    mode === 'grammar'
      ? data.grammarPrompt || defaultGrammarPrompt
      : data.rephrasePrompt || defaultRephrasePrompt;

  const result = await generateResponse(provider, apiKey, systemPrompt, text);
  return result;
}

async function generateResponse(
  provider: string, 
  apiKey: string, 
  systemPrompt: string, 
  userText: string) {
  let model;

  switch (provider) {
    case 'gemini': {
      const google = createGoogleGenerativeAI({ apiKey });
      model = google('gemini-2.0-flash');
      break;
    }
    case 'groq': {
      const groq = createOpenAI({
        baseURL: 'https://api.groq.com/openai/v1',
        apiKey,
      });
      model = groq('llama-3.3-70b-versatile');
      break;
    }
    case 'openai': {
      const openai = createOpenAI({ apiKey });
      model = openai('gpt-4o-mini');
      break;
    }
    default:
      throw new Error(`Provider "${provider}" is not supported.`);
  }

  const { text: resultText } = await generateText({
    model,
    system: systemPrompt,
    prompt: userText,
  });

  return resultText;
}
