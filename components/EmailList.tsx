
import React from 'react';
import { Email, EmailStatus } from '../types';
import { Icons } from './Icons';

interface EmailListProps {
    emails: Email[];
}

const StatusIndicator: React.FC<{ status: EmailStatus }> = ({ status }) => {
    switch (status) {
        case EmailStatus.PENDING:
            return <Icons.Clock className="w-5 h-5 text-slate-500" />;
        case EmailStatus.SENDING:
            return <Icons.Spinner className="w-5 h-5 text-blue-400 animate-spin" />;
        case EmailStatus.SENT:
            return <Icons.CheckCircle className="w-5 h-5 text-green-400" />;
        case EmailStatus.FAILED:
            return <Icons.XCircle className="w-5 h-5 text-red-400" />;
        default:
            return null;
    }
};

export const EmailList: React.FC<EmailListProps> = ({ emails }) => {
    return (
        <div className="max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            <ul className="space-y-2">
                {emails.map((email) => (
                    <li
                        key={email.id}
                        className="flex items-center justify-between p-3 bg-slate-900/50 rounded-md"
                    >
                        <span className="text-slate-300 truncate">{email.address}</span>
                        <StatusIndicator status={email.status} />
                    </li>
                ))}
            </ul>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #1e293b; /* slate-800 */
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #475569; /* slate-600 */
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #64748b; /* slate-500 */
                }
            `}</style>
        </div>
    );
};
