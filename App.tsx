
import React, { useState, useCallback, useMemo } from 'react';
import { FileUpload } from './components/FileUpload';
import { EmailList } from './components/EmailList';
import { Icons } from './components/Icons';
import type { Email } from './types';
import { EmailStatus } from './types';

// Declare XLSX to be available on the window object from the CDN script
declare const XLSX: any;

const App: React.FC = () => {
    const [emails, setEmails] = useState<Email[]>([]);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isSending, setIsSending] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileAccepted = useCallback((file: File) => {
        setFileName(file.name);
        setError(null);
        const reader = new FileReader();

        reader.onload = (event: ProgressEvent<FileReader>) => {
            try {
                const data = event.target?.result;
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
                const extractedEmails = new Set<string>();

                json.forEach(row => {
                    if (Array.isArray(row)) {
                        row.forEach(cell => {
                            const cellValue = String(cell);
                            const matches = cellValue.match(emailRegex);
                            if (matches) {
                                matches.forEach(email => extractedEmails.add(email.toLowerCase()));
                            }
                        });
                    }
                });
                
                if (extractedEmails.size === 0) {
                    setError("No valid email addresses found in the file.");
                    setFileName(null);
                    setEmails([]);
                    return;
                }

                setEmails(Array.from(extractedEmails).map((address, index) => ({
                    id: index,
                    address,
                    status: EmailStatus.PENDING
                })));
            } catch (e) {
                console.error("Error parsing file:", e);
                setError("Failed to parse the file. Please ensure it is a valid Excel or CSV file.");
                setFileName(null);
                setEmails([]);
            }
        };
        
        reader.onerror = () => {
             setError("Failed to read the file.");
             setFileName(null);
             setEmails([]);
        }

        reader.readAsArrayBuffer(file);
    }, []);

    const simulateSend = (email: Email): Promise<Email> => {
        return new Promise(resolve => {
            const delay = Math.random() * 1000 + 500; // 500ms to 1500ms delay
            setTimeout(() => {
                const success = Math.random() > 0.1; // 90% success rate
                resolve({
                    ...email,
                    status: success ? EmailStatus.SENT : EmailStatus.FAILED
                });
            }, delay);
        });
    };

    const handleSendEmails = async () => {
        if (emails.length === 0 || isSending) return;

        setIsSending(true);
        setEmails(prev => prev.map(e => ({ ...e, status: EmailStatus.SENDING })));

        const emailPromises = emails.map(email => simulateSend(email));
        
        const results = await Promise.all(emailPromises);

        setEmails(results);
        setIsSending(false);
    };
    
    const handleReset = () => {
        setEmails([]);
        setFileName(null);
        setIsSending(false);
        setError(null);
    };

    const summary = useMemo(() => {
        if (emails.length === 0 || isSending) return null;

        const sentCount = emails.filter(e => e.status === EmailStatus.SENT).length;
        const failedCount = emails.filter(e => e.status === EmailStatus.FAILED).length;
        const total = emails.length;
        
        if(sentCount + failedCount < total) return null; // Not finished yet

        return (
            <div className="mt-6 text-center p-4 bg-slate-800 rounded-lg">
                <p className="text-lg font-semibold">Process Complete</p>
                <p className="text-slate-400">
                    <span className="text-green-400">{sentCount} emails sent</span>,
                    <span className="text-red-400 ml-2">{failedCount} failed</span> out of {total}.
                </p>
            </div>
        );
    }, [emails, isSending]);

    const canSend = emails.length > 0 && !isSending && emails.some(e=> e.status === EmailStatus.PENDING);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-900">
            <div className="w-full max-w-2xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-white flex items-center justify-center gap-3">
                        <Icons.Mail className="w-10 h-10 text-indigo-400"/>
                        Bulk Email Sender
                    </h1>
                    <p className="text-slate-400 mt-2">Upload an Excel file to send emails in a batch.</p>
                </header>

                <main className="bg-slate-800/50 rounded-xl shadow-2xl p-6 border border-slate-700">
                    {!fileName ? (
                        <>
                            <FileUpload onFileAccepted={handleFileAccepted} />
                             {error && <p className="mt-4 text-center text-red-400">{error}</p>}
                        </>
                       
                    ) : (
                        <div>
                           <div className="flex justify-between items-center mb-4 p-3 bg-slate-700 rounded-md">
                                <div className="flex items-center gap-3">
                                    <Icons.File className="w-5 h-5 text-indigo-400" />
                                    <span className="font-medium text-slate-300">{fileName}</span>
                                </div>
                               <span className="text-sm font-semibold bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full">{emails.length} emails found</span>
                           </div>
                           <EmailList emails={emails} />
                           {summary}
                           <div className="flex gap-4 mt-6">
                                <button
                                    onClick={handleSendEmails}
                                    disabled={!canSend}
                                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSending ? <Icons.Spinner className="w-5 h-5 animate-spin"/> : <Icons.Send className="w-5 h-5" />}
                                    {isSending ? 'Sending...' : 'Send Emails'}
                                </button>
                                <button
                                    onClick={handleReset}
                                    disabled={isSending}
                                    className="w-1/3 bg-slate-600 hover:bg-slate-700 text-slate-300 font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Reset
                                </button>
                           </div>
                        </div>
                    )}
                </main>
                 <footer className="text-center mt-8 text-slate-500">
                    <p>Powered by React & Tailwind CSS</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
