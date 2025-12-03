
export enum EmailStatus {
    PENDING = 'PENDING',
    SENDING = 'SENDING',
    SENT = 'SENT',
    FAILED = 'FAILED',
}

export interface Email {
    id: number;
    address: string;
    status: EmailStatus;
}
