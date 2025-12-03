
import React, { useState, useCallback } from 'react';
import { Icons } from './Icons';

interface FileUploadProps {
    onFileAccepted: (file: File) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileAccepted }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (files: FileList | null) => {
        if (files && files.length > 0) {
            onFileAccepted(files[0]);
        }
    };

    const onDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        handleFileChange(e.dataTransfer.files);
    };

    return (
        <div 
            className={`relative flex flex-col items-center justify-center w-full p-10 border-2 border-dashed rounded-lg transition-all duration-300 cursor-pointer ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-600 hover:border-indigo-500 hover:bg-slate-800'}`}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".xlsx, .xls, .csv"
                onChange={(e) => handleFileChange(e.target.files)}
            />
            <div className="flex flex-col items-center justify-center text-center">
                <Icons.Upload className="w-12 h-12 text-slate-500 mb-4" />
                <p className="font-semibold text-slate-300">
                    <span className="text-indigo-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500 mt-1">Excel (.xlsx, .xls) or CSV files</p>
            </div>
        </div>
    );
};
