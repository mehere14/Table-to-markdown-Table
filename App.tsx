
import React, { useState, useEffect, useCallback } from 'react';
import { 
  ClipboardDocumentIcon, 
  CheckIcon, 
  SparklesIcon, 
  TrashIcon, 
  ArrowsRightLeftIcon,
  ListBulletIcon,
  TableCellsIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import { cleanTableWithAI } from './services/geminiService';
import { ConversionOptions, DataLayout } from './types';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [options, setOptions] = useState<ConversionOptions>({
    firstRowAsHeader: true,
    trimContent: true,
    removeEmptyLines: true,
    layout: 'auto',
    columns: 3,
  });

  const parseTable = useCallback((text: string) => {
    if (!text.trim()) {
      setOutput('');
      return;
    }

    let rawLines = text.split(/\r?\n/);
    
    if (options.removeEmptyLines) {
      rawLines = rawLines.filter(line => line.trim() !== '');
    }

    let finalRows: string[][] = [];

    if (options.layout === 'list') {
      // Chunk the lines based on column count
      const chunked: string[][] = [];
      for (let i = 0; i < rawLines.length; i += options.columns) {
        const chunk = rawLines.slice(i, i + options.columns);
        // Pad chunk if it's the last one and shorter than column count
        while (chunk.length < options.columns) chunk.push('');
        chunked.push(chunk.map(cell => options.trimContent ? cell.trim() : cell));
      }
      finalRows = chunked;
    } else {
      // Standard row-based split (Tabs, 2+ spaces, or CSV-ish)
      finalRows = rawLines.map(line => {
        const parts = line.split(/\t/);
        if (parts.length <= 1) {
          // Fallback to multiple spaces or comma if no tabs found
          const spaceParts = line.split(/\s{2,}/);
          if (spaceParts.length > 1) return spaceParts.map(cell => options.trimContent ? cell.trim() : cell);
          
          // Last resort: comma (simple CSV logic)
          return line.split(',').map(cell => options.trimContent ? cell.trim() : cell);
        }
        return parts.map(cell => options.trimContent ? cell.trim() : cell);
      });
    }

    if (finalRows.length === 0) return;

    let headers: string[] = [];
    let dataRows: string[][] = [];

    if (options.firstRowAsHeader) {
      headers = finalRows[0];
      dataRows = finalRows.slice(1);
    } else {
      const maxCols = Math.max(...finalRows.map(r => r.length));
      headers = Array.from({ length: maxCols }, (_, i) => `Column ${i + 1}`);
      dataRows = finalRows;
    }

    const columnCount = headers.length;
    const formattedDataRows = dataRows.map(row => {
      const newRow = [...row];
      while (newRow.length < columnCount) newRow.push('');
      return newRow.slice(0, columnCount);
    });

    // Build Markdown
    const headerRow = `| ${headers.join(' | ')} |`;
    const separatorRow = `| ${headers.map(() => '---').join(' | ')} |`;
    const bodyRows = formattedDataRows.map(row => `| ${row.join(' | ')} |`).join('\n');

    setOutput(`${headerRow}\n${separatorRow}\n${bodyRows}`);
  }, [options]);

  useEffect(() => {
    // Only auto-parse if layout is manual or if input is small
    // Large or complex inputs benefit more from explicit AI or manual selection
    parseTable(input);
  }, [input, parseTable]);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAiCleanup = async () => {
    if (!input.trim()) return;
    setIsAiLoading(true);
    try {
      const aiResult = await cleanTableWithAI(input);
      // Strip any extra markdown code block markers if returned
      const cleaned = aiResult.replace(/^```markdown\n?|```$/g, '').trim();
      setOutput(cleaned);
    } catch (error) {
      console.error("AI cleanup failed", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
              <ArrowsRightLeftIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800 leading-tight">Markdown Table Pro</h1>
              <p className="text-[10px] uppercase font-bold text-indigo-500 tracking-widest">Ultimate Data Utility</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleAiCleanup}
              disabled={isAiLoading || !input}
              className={`group flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-md ${
                isAiLoading 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:shadow-indigo-200 hover:scale-[1.02] active:scale-95'
              }`}
            >
              <SparklesIcon className={`w-4 h-4 ${isAiLoading ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}`} />
              {isAiLoading ? 'Analyzing...' : 'AI Smart Fix'}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 md:p-10 space-y-10">
        {/* Intro */}
        <section className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-4xl font-black text-slate-900 tracking-tight sm:text-5xl">
            Tame your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">messy data.</span>
          </h2>
          <p className="text-lg text-slate-500 leading-relaxed">
            Instantly convert Excel, Google Sheets, or vertical lists into beautifully formatted Markdown tables. 
            Use <span className="font-semibold text-slate-700">AI Smart Fix</span> for unstructured content.
          </p>
        </section>

        {/* Configuration Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            
            {/* Layout Mode */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Input Data Layout</span>
              <div className="flex p-1 bg-slate-100 rounded-lg w-fit">
                <button 
                  onClick={() => setOptions(o => ({...o, layout: 'auto'}))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-all ${options.layout === 'auto' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <TableCellsIcon className="w-4 h-4" />
                  Grid / Rows
                </button>
                <button 
                  onClick={() => setOptions(o => ({...o, layout: 'list'}))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-all ${options.layout === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <ListBulletIcon className="w-4 h-4" />
                  Vertical List
                </button>
              </div>
            </div>

            {/* Layout Specific Options */}
            <div className="flex flex-wrap gap-8 items-end">
              {options.layout === 'list' && (
                <div className="space-y-3 animate-in fade-in slide-in-from-left-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Items per Row</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      min="1" 
                      max="20"
                      value={options.columns}
                      onChange={(e) => setOptions(o => ({...o, columns: parseInt(e.target.value) || 1}))}
                      className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <span className="text-xs text-slate-400 font-medium">Columns</span>
                  </div>
                </div>
              )}

              <div className="flex gap-6 items-center py-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input 
                      type="checkbox" 
                      checked={options.firstRowAsHeader}
                      onChange={(e) => setOptions(prev => ({ ...prev, firstRowAsHeader: e.target.checked }))}
                      className="peer sr-only"
                    />
                    <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-indigo-600 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </div>
                  <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">First row is header</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input 
                      type="checkbox" 
                      checked={options.trimContent}
                      onChange={(e) => setOptions(prev => ({ ...prev, trimContent: e.target.checked }))}
                      className="peer sr-only"
                    />
                    <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-indigo-600 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </div>
                  <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">Auto-trim cells</span>
                </label>
              </div>
            </div>

            <button 
              onClick={handleClear}
              className="px-4 py-2 rounded-lg text-sm font-bold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2 border border-transparent hover:border-red-100"
            >
              <TrashIcon className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Editor Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-[600px]">
          {/* Input Area */}
          <div className="flex flex-col gap-3 group">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-focus-within:text-indigo-500 transition-colors flex items-center gap-2">
                <ChevronRightIcon className="w-3 h-3" /> Raw Input
              </span>
              <span className="text-[10px] font-bold text-slate-300 bg-slate-100 px-2 py-0.5 rounded">
                {input.length} characters
              </span>
            </div>
            <div className="relative flex-1">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={options.layout === 'list' 
                  ? "Paste list items, one per line...\n\nTopic\nConcept\nPrompt\nAI News\nLLMs\nCreate a..." 
                  : "Paste spreadsheet data (Tabs or Spaces)...\n\nColumn A\tColumn B\nData 1\tData 2"
                }
                className="w-full h-full p-6 rounded-2xl border-2 border-slate-200 bg-white shadow-inner focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-mono text-sm resize-none outline-none transition-all leading-relaxed"
              />
            </div>
          </div>

          {/* Output Area */}
          <div className="flex flex-col gap-3 group">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-focus-within:text-indigo-500 transition-colors flex items-center gap-2">
                <ChevronRightIcon className="w-3 h-3" /> Markdown Code
              </span>
              <button 
                onClick={handleCopy}
                disabled={!output}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm transition-all active:scale-95 ${
                  isCopied 
                  ? 'bg-green-500 text-white' 
                  : 'bg-slate-800 text-slate-100 hover:bg-slate-900 disabled:opacity-30 disabled:pointer-events-none'
                }`}
              >
                {isCopied ? <CheckIcon className="w-3.5 h-3.5" /> : <ClipboardDocumentIcon className="w-3.5 h-3.5" />}
                {isCopied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
            </div>
            <div className="relative flex-1">
              <textarea
                readOnly
                value={output}
                placeholder="Output will appear here..."
                className="w-full h-full p-6 rounded-2xl border-2 border-slate-200 bg-slate-100 font-mono text-sm resize-none outline-none text-slate-700 leading-relaxed"
              />
              {isAiLoading && (
                <div className="absolute inset-0 bg-slate-100/50 backdrop-blur-[2px] flex flex-col items-center justify-center rounded-2xl">
                  <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4 shadow-xl"></div>
                  <p className="text-sm font-bold text-indigo-600 animate-pulse">AI is rethinking your data...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Preview Section */}
        {output && !isAiLoading && (
          <section className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="border-b border-slate-100 bg-slate-50 px-8 py-5 flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Live Rendered Preview</h3>
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
              </div>
            </div>
            <div className="p-8 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200">
              <table className="min-w-full border-collapse rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                <thead className="bg-slate-800 text-white">
                  <tr>
                    {output.split('\n')[0].split('|').filter(Boolean).map((header, i) => (
                      <th key={i} className="px-6 py-4 text-left text-sm font-bold tracking-wide border-r border-slate-700 last:border-0">
                        {header.trim()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {output.split('\n').slice(2).filter(line => line.trim() && line.includes('|')).map((row, i) => (
                    <tr key={i} className="hover:bg-indigo-50/30 transition-colors group">
                      {row.split('|').filter(Boolean).map((cell, j) => (
                        <td key={j} className="px-6 py-4 text-sm text-slate-600 font-medium group-hover:text-slate-900 transition-colors border-r border-slate-100 last:border-0">
                          {cell.trim()}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-20 py-12 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8 text-sm">
          <div className="flex items-center gap-4 text-slate-400">
             <p className="font-medium">© 2024 Markdown Table Pro</p>
             <div className="w-1 h-1 rounded-full bg-slate-200"></div>
             <p>Powered by Gemini Flash 2.5</p>
          </div>
          <div className="flex gap-8 font-bold text-slate-500 uppercase tracking-widest text-[10px]">
            <a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
